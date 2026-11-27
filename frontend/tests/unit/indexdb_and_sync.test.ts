import { beforeEach, describe, expect, it, vi } from 'vitest';
import { indexDB, OfflineCampaign, OfflineDraft } from '../../src/db/indexdb';
import { api } from '../../src/services/api';
import { syncManager } from '../../src/services/syncManager';

function makeDraft(idx: number, overrides: Partial<OfflineDraft> = {}): OfflineDraft {
  return {
    local_id: `draft_${idx}`,
    title: `Borrador ${idx}`,
    objective: 'Objetivo de prueba lo suficientemente largo',
    niche: 'Gastronomía',
    budget: 350000,
    compensation_type: 'pago_fijo',
    deliverables: [{ format: 'Reel', qty: 1, specs: '30s' }],
    selection_criteria: { min_followers: 1000, platforms: ['Instagram'] },
    version_id: 1,
    sync_status: 'Pendiente',
    last_modified: new Date().toISOString(),
    ...overrides,
  };
}

describe('IndexedDBController & SyncManager (RNF-02, RNF-19, RNF-21)', () => {
  beforeEach(async () => {
    await indexDB.purgeAllLocalData();
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      value: true,
    });
  });

  it('enforces maximum of 5 local drafts (RNF-02) while allowing updates to existing drafts', async () => {
    for (let i = 1; i <= 5; i++) {
      await indexDB.saveLocalDraft(makeDraft(i));
    }

    const saved = await indexDB.getLocalDrafts();
    expect(saved).toHaveLength(5);

    // Updating an existing draft succeeds
    await expect(
      indexDB.saveLocalDraft(makeDraft(3, { title: 'Borrador 3 Actualizado' }))
    ).resolves.toBeUndefined();

    // Creating a 6th distinct draft fails per RNF-02
    await expect(indexDB.saveLocalDraft(makeDraft(6))).rejects.toThrow(/5 borradores/i);
  });

  it('caps recent cached campaigns at 50 and purges all stores on logout (RNF-21)', async () => {
    for (let i = 1; i <= 53; i++) {
      const camp: OfflineCampaign = {
        id: `camp_${i}`,
        title: `Campaña ${i}`,
        objective: 'Objetivo',
        niche: 'Moda',
        budget: 100000,
        compensation_type: 'pago_fijo',
        status: 'Publicada',
        version_id: 1,
        cached_at: new Date(2026, 0, 1, 0, 0, i).toISOString(),
      };
      await indexDB.saveRecentCampaign(camp);
    }

    const cached = await indexDB.getRecentCampaigns();
    expect(cached.length).toBeLessThanOrEqual(50);

    await indexDB.saveSessionUser({ id: 'u-1', email: 'test@nexora.co', role: 'creador' });
    expect(await indexDB.getSessionUser()).toMatchObject({ id: 'u-1' });

    await indexDB.purgeAllLocalData();
    expect(await indexDB.getRecentCampaigns()).toHaveLength(0);
    expect(await indexDB.getLocalDrafts()).toHaveLength(0);
    expect(await indexDB.getOutboxActions()).toHaveLength(0);
    expect(await indexDB.getSessionUser()).toBeNull();
  });

  it('syncs outbox actions with Idempotency-Key and marks draft Sincronizado', async () => {
    const draft = makeDraft(1);
    await indexDB.saveLocalDraft(draft);
    await indexDB.addToOutbox({
      id: 'outbox_draft_1',
      action_type: 'SAVE_DRAFT',
      method: 'POST',
      endpoint: '/campaigns',
      payload: { title: draft.title, objective: draft.objective },
      idempotency_key: 'idem_draft_1_v1',
      local_draft_id: 'draft_1',
      created_at: new Date().toISOString(),
      retry_count: 0,
    });

    const requestSpy = vi.spyOn(api, 'request').mockResolvedValueOnce({
      data: { id: 'server-camp-1', version_id: 1 },
      correlationId: 'corr-1',
    });

    const statuses: string[] = [];
    const unsub = syncManager.onStatusChange((s) => statuses.push(s));

    await syncManager.processOutbox();
    unsub();

    expect(requestSpy).toHaveBeenCalledWith('/campaigns', {
      method: 'POST',
      body: { title: draft.title, objective: draft.objective },
      idempotencyKey: 'idem_draft_1_v1',
    });
    expect(await indexDB.getOutboxActions()).toHaveLength(0);

    const updatedDrafts = await indexDB.getLocalDrafts();
    expect(updatedDrafts[0].sync_status).toBe('Sincronizado');
    expect(updatedDrafts[0].server_id).toBe('server-camp-1');
    expect(statuses).toContain('Sincronizando');
    expect(statuses[statuses.length - 1]).toBe('Sincronizado');
  });

  it('emits conflict event and updates draft to Conflicto on HTTP 409', async () => {
    const draft = makeDraft(9, { server_id: 'camp-srv-9', version_id: 1 });
    await indexDB.saveLocalDraft(draft);
    await indexDB.addToOutbox({
      id: 'outbox_draft_9',
      action_type: 'SAVE_DRAFT',
      method: 'PUT',
      endpoint: '/campaigns/camp-srv-9',
      payload: { title: draft.title, version_id: 1 },
      idempotency_key: 'idem_draft_9_v1',
      local_draft_id: 'draft_9',
      created_at: new Date().toISOString(),
      retry_count: 0,
    });

    const err409: any = new Error('Conflicto de versión');
    err409.status = 409;
    err409.conflictData = {
      error: 'VERSION_CONFLICT',
      server_version: 2,
      server_data: { id: 'camp-srv-9', title: 'Versión Remota v2', budget: 900000 },
    };
    vi.spyOn(api, 'request').mockRejectedValueOnce(err409);

    const onConflict = vi.fn();
    const unsubConflict = syncManager.onConflict(onConflict);

    await syncManager.processOutbox();
    unsubConflict();

    expect(onConflict).toHaveBeenCalledTimes(1);
    expect(onConflict.mock.calls[0][0]).toMatchObject({
      campaignId: 'camp-srv-9',
      serverVersion: 2,
      outboxActionId: 'outbox_draft_9',
    });

    const drafts = await indexDB.getLocalDrafts();
    expect(drafts[0].sync_status).toBe('Conflicto');
  });
});
