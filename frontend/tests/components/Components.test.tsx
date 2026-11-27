import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '../../src/context/AuthContext';
import { OfflineSyncProvider, useOfflineSync } from '../../src/context/OfflineSyncContext';
import { ROICalculatorCard } from '../../src/components/collaboration/ROICalculatorCard';
import { ConflictResolutionModal } from '../../src/components/common/ConflictResolutionModal';
import { CampaignWizard } from '../../src/components/campaign-wizard/CampaignWizard';
import { Navbar } from '../../src/components/common/Navbar';
import { OfflineBanner } from '../../src/components/common/OfflineBanner';
import { api } from '../../src/services/api';
import { indexDB } from '../../src/db/indexdb';

describe('Core UI Components Integration', () => {
  beforeEach(async () => {
    await indexDB.purgeAllLocalData();
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      value: true,
    });
  });

  it('ROICalculatorCard enforces RN-04 (cost > 0) and renders Estimación result', async () => {
    const user = userEvent.setup();
    const requestSpy = vi.spyOn(api, 'request').mockResolvedValueOnce({
      data: {
        roi_percentage: 200,
        total_cost: 450000,
        attributable_benefit: 1350000,
        net_profit: 900000,
        currency: 'COP',
        cost_source: 'Presupuesto acordado en Nexora',
        benefit_source: 'Ventas atribuidas',
        calculated_at_utc: '2026-11-27T12:00:00Z',
        disclaimer: 'Estimación basada exclusivamente en datos declarados por la marca (RN-04).',
      },
    });

    render(<ROICalculatorCard initialCost={0} initialBenefit={500000} />);

    // Cost <= 0 blocked on client side without API call
    await user.click(screen.getByRole('button', { name: /Calcular ROI Estimado/i }));
    expect(screen.getByText(/RN-04: El costo total declarado debe ser estrictamente mayor a cero/i)).toBeInTheDocument();
    expect(requestSpy).not.toHaveBeenCalled();

    // Valid cost triggers API and shows Estimación disclaimer
    const costInput = screen.getAllByRole('spinbutton')[0];
    await user.clear(costInput);
    await user.type(costInput, '450000');
    await user.click(screen.getByRole('button', { name: /Calcular ROI Estimado/i }));

    await waitFor(() => expect(screen.getByText('+200%')).toBeInTheDocument());
    expect(screen.getByText(/Estimación basada exclusivamente/i)).toBeInTheDocument();
  });

  it('ConflictResolutionModal compares server vs local versions and keeps server choice', async () => {
    const user = userEvent.setup();

    const ConflictTrigger: React.FC = () => {
      const { setConflict, conflict } = useOfflineSync();
      return (
        <div>
          <button
            onClick={() =>
              setConflict({
                localDraft: {
                  local_id: 'draft_local_1',
                  server_id: 'srv-1',
                  title: 'Campaña Local Editada',
                  objective: 'Objetivo local modificado offline',
                  niche: 'Moda',
                  budget: 500000,
                  compensation_type: 'pago_fijo',
                  deliverables: [],
                  selection_criteria: { min_followers: 1000, platforms: ['Instagram'] },
                  version_id: 1,
                  sync_status: 'Conflicto',
                  last_modified: new Date().toISOString(),
                },
                serverVersion: 2,
                serverData: {
                  id: 'srv-1',
                  title: 'Campaña Servidor v2',
                  objective: 'Objetivo servidor actualizado',
                  budget: 750000,
                },
              })
            }
          >
            Simular Conflicto
          </button>
          <span data-testid="conflict-active">{conflict ? 'YES' : 'NO'}</span>
        </div>
      );
    };

    render(
      <OfflineSyncProvider>
        <ConflictTrigger />
        <ConflictResolutionModal />
      </OfflineSyncProvider>
    );

    await user.click(screen.getByRole('button', { name: /Simular Conflicto/i }));
    expect(screen.getByText(/Conflicto de Versión Detectado \(HTTP 409\)/i)).toBeInTheDocument();
    expect(screen.getByText('Campaña Servidor v2')).toBeInTheDocument();
    expect(screen.getByText('Campaña Local Editada')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Conservar Versión Servidor/i }));
    await waitFor(() => expect(screen.getByTestId('conflict-active')).toHaveTextContent('NO'));

    const savedDrafts = await indexDB.getLocalDrafts();
    expect(savedDrafts[0].title).toBe('Campaña Servidor v2');
    expect(savedDrafts[0].version_id).toBe(2);
    expect(savedDrafts[0].sync_status).toBe('Sincronizado');
  });

  it('CampaignWizard validates RN-01 on publish and queues offline drafts into IndexedDB + Outbox', async () => {
    const user = userEvent.setup();
    const onDraftSaved = vi.fn();
    const onCampaignCreated = vi.fn();

    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      value: false,
    });

    render(
      <OfflineSyncProvider>
        <OfflineBanner />
        <CampaignWizard onDraftSaved={onDraftSaved} onCampaignCreated={onCampaignCreated} />
      </OfflineSyncProvider>
    );

    // OfflineBanner should render immediately when navigator.onLine is false
    expect(screen.getByRole('alert')).toHaveTextContent(/Sin conexión/i);

    await user.type(
      screen.getByPlaceholderText(/Ruta Gastronómica Tradicional/i),
      'Campaña Offline Prueba'
    );
    await user.type(
      screen.getByPlaceholderText(/Describe claramente la meta/i),
      'Promocionar el nuevo producto local con creadores'
    );

    // Save draft while offline -> persisted to IndexedDB + Outbox
    await user.click(screen.getByRole('button', { name: /Guardar Borrador/i }));

    await waitFor(() =>
      expect(screen.getByText(/guardado localmente y encolado en Outbox/i)).toBeInTheDocument()
    );
    expect(onDraftSaved).toHaveBeenCalledTimes(1);
    expect(await indexDB.getLocalDrafts()).toHaveLength(1);
    expect(await indexDB.getOutboxActions()).toHaveLength(1);

    // Progress to step 3 and confirm Publish is disabled offline (RN-02)
    await user.click(screen.getByRole('button', { name: /Siguiente/i }));
    await user.click(screen.getByRole('button', { name: /Siguiente/i }));
    expect(screen.getByRole('button', { name: /Publicar Campaña \(RN-01\)/i })).toBeDisabled();
  });

  it('Navbar renders navigation buttons and auth action for anonymous users', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();

    render(
      <AuthProvider>
        <OfflineSyncProvider>
          <Navbar currentView="marketplace" onNavigate={onNavigate} />
        </OfflineSyncProvider>
      </AuthProvider>
    );

    expect(screen.getByText('NEXORA')).toBeInTheDocument();
    expect(screen.getByText('Sincronizado')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Iniciar Sesión/i }));
    expect(onNavigate).toHaveBeenCalledWith('auth');
  });

  it('Navbar triggers onLogout and immediate landing redirection when logging out', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onLogout = vi.fn();

    // Mock authenticated user session with valid unexpired JWT
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ sub: 'usr-demo-1', exp: futureExp }));
    const validJwt = `${header}.${payload}.signature`;

    localStorage.setItem('nexora_token', validJwt);
    localStorage.setItem('nexora_user_cache', JSON.stringify({
      id: 'usr-demo-1',
      email: 'sofia@cucutafoodie.com',
      role: 'creador',
      profile: { display_name: 'Sofía Castro' }
    }));

    render(
      <AuthProvider>
        <OfflineSyncProvider>
          <Navbar currentView="mediakit" onNavigate={onNavigate} onLogout={onLogout} />
        </OfflineSyncProvider>
      </AuthProvider>
    );

    const logoutBtn = await screen.findByRole('button', { name: /Cerrar sesión/i });
    expect(logoutBtn).toBeInTheDocument();

    await user.click(logoutBtn);
    expect(onNavigate).toHaveBeenCalledWith('landing');
    expect(onLogout).toHaveBeenCalledTimes(1);

    localStorage.clear();
  });
});
