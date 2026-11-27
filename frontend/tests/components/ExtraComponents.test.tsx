import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EvidenceUploader } from '../../src/components/collaboration/EvidenceUploader';
import { MilestoneBar } from '../../src/components/collaboration/MilestoneBar';
import { KPICard } from '../../src/components/mediakit/KPICard';
import { CreatorCard } from '../../src/components/marketplace/CreatorCard';
import { CampaignCard } from '../../src/components/marketplace/CampaignCard';
import { BottomNav } from '../../src/components/common/BottomNav';
import { BottomSheetFilters } from '../../src/components/marketplace/BottomSheetFilters';
import { api } from '../../src/services/api';

describe('Extended UI Components (EvidenceUploader, KPICard, Marketplace & Mobile)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('EvidenceUploader rejects files > 10MB and computes SHA-256 for valid uploads', async () => {
    const user = userEvent.setup();
    const onUploaded = vi.fn();

    const { container } = render(
      <EvidenceUploader applicationId="app-123" onEvidenceUploaded={onUploaded} />
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeTruthy();

    // Oversized file guard (> 10 MB)
    const bigFile = new File([new Uint8Array(10)], 'huge.mp4', { type: 'video/mp4' });
    Object.defineProperty(bigFile, 'size', { value: 11 * 1024 * 1024 });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });
    expect(screen.getByText(/supera el límite de 10 MB/i)).toBeInTheDocument();

    // Valid file upload flow: presign -> PUT -> confirm SHA-256
    const requestSpy = vi
      .spyOn(api, 'request')
      .mockResolvedValueOnce({
        data: {
          upload_url: '/api/v1/storage/upload?file_key=deliverables/ev.png&sig=abc',
          file_key: 'deliverables/ev.png',
          public_url: '/api/v1/storage/objects/deliverables/ev.png',
          content_type: 'image/png',
        },
      })
      .mockResolvedValueOnce({ data: { id: 'ev-1', status: 'En_Revision' } });

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true }), { status: 200 }));

    const validFile = new File(['nexora-bytes'], 'evidencia.png', { type: 'image/png' });
    if (!validFile.arrayBuffer) {
      validFile.arrayBuffer = async () => new TextEncoder().encode('nexora-bytes').buffer;
    }

    fireEvent.change(fileInput, { target: { files: [validFile] } });
    await user.click(screen.getByRole('button', { name: /Subir Evidencia Verificada/i }));

    await waitFor(() =>
      expect(screen.getByText(/integridad SHA-256 verificada/i)).toBeInTheDocument()
    );
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/storage/upload'),
      expect.objectContaining({ method: 'PUT' })
    );
    expect(requestSpy).toHaveBeenLastCalledWith(
      '/applications/app-123/evidences',
      expect.objectContaining({
        method: 'POST',
        body: expect.objectContaining({
          file_key: 'deliverables/ev.png',
          file_hash_sha256: expect.stringMatching(/^[a-f0-9]{64}$/),
        }),
      })
    );
    expect(onUploaded).toHaveBeenCalledTimes(1);
  });

  it('KPICard renders RN-03 source badges and engagement formula breakdown', () => {
    const { rerender } = render(
      <KPICard
        label="Engagement"
        value="6.8%"
        sourceType="DEMO_SIMULADO"
        formulaDetails={{
          interactions: 680,
          reach: 10000,
          formula: '((likes + comments) / reach) * 100',
        }}
      />
    );
    expect(screen.getByText('Simulado (DEMO)')).toBeInTheDocument();
    expect(screen.getByText(/Fórmula Transparente \(RN-03\)/i)).toBeInTheDocument();
    expect(screen.getByText('Interacciones: 680')).toBeInTheDocument();

    rerender(<KPICard label="Seguidores" value="8,600" sourceType="API_CONECTADA" />);
    expect(screen.getByText('API Oficial Verificada')).toBeInTheDocument();

    rerender(<KPICard label="Audiencia" value="5,000" sourceType="DECLARADO" />);
    expect(screen.getByText('Dato Declarado (RN-03)')).toBeInTheDocument();
  });

  it('MilestoneBar, CreatorCard and CampaignCard render expected statuses and actions', async () => {
    const user = userEvent.setup();
    const onSelectCreator = vi.fn();
    const onSelectCampaign = vi.fn();

    render(
      <div>
        <MilestoneBar status="En_Revision" />
        <CreatorCard
          creator={{
            creator_id: 'cr-1',
            display_name: 'Sofía Castro',
            niche: 'Gastronomía',
            location_declared: 'Cúcuta, Colombia',
            average_rating: 4.9,
            total_score: 92,
            matching_criteria: [{ criterion: 'nicho', detail: 'Coincide por: Nicho Gastronomía', weight_score: 35 }],
            rule_version: '1.0',
          }}
          onSelect={onSelectCreator}
        />
        <CampaignCard
          campaign={{
            id: 'cmp-1',
            brand_id: 'br-1',
            title: 'Festival Café Local',
            objective: 'Promoción café artesanal',
            niche: 'Gastronomía',
            status: 'Publicada',
            version_id: 1,
            compensation_type: 'pago_fijo',
            budget: 500000,
            deliverables: [{ format: 'Reel', qty: 1, specs: '30s' }],
            created_at: '2026-11-27T00:00:00Z',
            updated_at: '2026-11-27T00:00:00Z',
          }}
          onSelect={onSelectCampaign}
        />
      </div>
    );

    expect(screen.getByText('3. En Revisión')).toBeInTheDocument();
    expect(screen.getByText('92% Fit')).toBeInTheDocument();
    expect(screen.getByText('Festival Café Local')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ver Media Kit Dinámico/i }));
    await user.click(screen.getByRole('button', { name: /Ver Campaña & Postular/i }));
    expect(onSelectCreator).toHaveBeenCalledWith('cr-1');
    expect(onSelectCampaign).toHaveBeenCalledWith('cmp-1');
  });

  it('BottomNav & BottomSheetFilters handle mobile navigation and filter application', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onChange = vi.fn();
    const onApply = vi.fn();
    const onClose = vi.fn();

    render(
      <div>
        <BottomNav currentView="marketplace" onNavigate={onNavigate} />
        <BottomSheetFilters
          isOpen={true}
          onClose={onClose}
          filters={{ niche: '', location: '', platform: '', minFollowers: 1000 }}
          onChange={onChange}
          onApply={onApply}
          totalResultsCount={4}
        />
      </div>
    );

    await user.click(screen.getByRole('button', { name: /Crear o gestionar Campañas/i }));
    expect(onNavigate).toHaveBeenCalledWith('create_campaign');

    await user.click(screen.getByRole('button', { name: 'Tecnología' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ niche: 'Tecnología' }));

    await user.click(screen.getByRole('button', { name: /Ver 4 Resultados/i }));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
