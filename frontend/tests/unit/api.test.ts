import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../src/services/api';

describe('ApiClient (services/api.ts)', () => {
  beforeEach(() => {
    api.setToken(null);
    localStorage.clear();
    sessionStorage.clear();
  });

  it('persists token in both localStorage and sessionStorage', () => {
    api.setToken('jwt-token-abc');
    expect(api.getToken()).toBe('jwt-token-abc');
    expect(localStorage.getItem('nexora_token')).toBe('jwt-token-abc');
    expect(sessionStorage.getItem('nexora_token')).toBe('jwt-token-abc');

    api.setToken(null);
    expect(api.getToken()).toBeNull();
    expect(localStorage.getItem('nexora_token')).toBeNull();
    expect(sessionStorage.getItem('nexora_token')).toBeNull();
  });

  it('converts window origin to matching WebSocket base URL', () => {
    const origin = api.getApiOrigin();
    expect(origin).toBe(window.location.origin);
    const wsBase = api.getWsBaseUrl();
    expect(wsBase.startsWith('ws://') || wsBase.startsWith('wss://')).toBe(true);
  });

  it('attaches Authorization, X-Correlation-ID and Idempotency-Key headers and unwraps data', async () => {
    api.setToken('my-jwt-123');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, data: { id: 'camp-1', title: 'Test' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'X-Correlation-ID': 'corr-server-99' },
      })
    );

    const res = await api.request<{ id: string; title: string }>('/campaigns', {
      method: 'POST',
      body: { title: 'Test' },
      idempotencyKey: 'idem-001',
    });

    expect(res.data).toEqual({ id: 'camp-1', title: 'Test' });
    expect(res.correlationId).toBe('corr-server-99');

    const [, reqInit] = fetchSpy.mock.calls[0];
    const headers = reqInit?.headers as Record<string, string>;
    expect(headers['Authorization']).toBe('Bearer my-jwt-123');
    expect(headers['Idempotency-Key']).toBe('idem-001');
    expect(headers['X-Correlation-ID']).toMatch(/^corr-/);
    expect(reqInit?.credentials).toBe('same-origin');
  });

  it('throws structured conflict error with conflictData on HTTP 409', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          detail: {
            error: 'VERSION_CONFLICT',
            server_version: 3,
            server_data: { id: 'c1', title: 'Server Title' },
          },
        }),
        { status: 409, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await expect(api.request('/campaigns/c1', { method: 'PUT', body: {} })).rejects.toMatchObject({
      status: 409,
      conflictData: {
        error: 'VERSION_CONFLICT',
        server_version: 3,
        server_data: { id: 'c1', title: 'Server Title' },
      },
    });
  });

  it('parses both string and array validation detail errors', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: 'Credenciales inválidas' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ detail: [{ msg: 'Field required' }, { msg: 'Invalid role' }] }),
          { status: 422, headers: { 'Content-Type': 'application/json' } }
        )
      );

    await expect(api.request('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 401,
      message: 'Credenciales inválidas',
    });

    await expect(api.request('/auth/register', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 422,
      message: 'Field required, Invalid role',
    });
  });
});
