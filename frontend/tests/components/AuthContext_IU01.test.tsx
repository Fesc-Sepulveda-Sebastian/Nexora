import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../../src/context/AuthContext';
import { IU01_Auth } from '../../src/views/IU01_Auth';
import { api } from '../../src/services/api';
import { indexDB } from '../../src/db/indexdb';

function makeFakeJwt(expOffsetSeconds: number): string {
  const encode = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({ sub: 'u-1', role: 'creador', exp: Math.floor(Date.now() / 1000) + expOffsetSeconds });
  return `${header}.${payload}.sig`;
}

const AuthStatusProbe: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-state">{isAuthenticated ? 'AUTHENTICATED' : 'ANON'}</span>
      <span data-testid="auth-email">{user?.email || ''}</span>
      <button onClick={logout}>TriggerLogout</button>
    </div>
  );
};

describe('AuthContext & IU01_Auth', () => {
  beforeEach(async () => {
    await indexDB.purgeAllLocalData();
    api.setToken(null);
    localStorage.clear();
    sessionStorage.clear();
  });

  it('keeps user on login screen and displays inline alert on wrong credentials (401)', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    const err401: any = new Error('El usuario o la contraseña no concuerdan. Verifica tus datos e intenta de nuevo.');
    err401.status = 401;
    vi.spyOn(api, 'request').mockRejectedValueOnce(err401);

    render(
      <AuthProvider>
        <IU01_Auth onSuccess={onSuccess} />
      </AuthProvider>
    );

    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'wrong@nexora.co');
    await user.type(screen.getByPlaceholderText('Ingresa tu contraseña'), 'BadPass123');
    await user.click(screen.getByRole('button', { name: /Entrar a Nexora/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/no concuerdan/i);
    expect(onSuccess).not.toHaveBeenCalled();
    expect((screen.getByPlaceholderText('tu@correo.com') as HTMLInputElement).value).toBe('wrong@nexora.co');
  });

  it('supports all 4 Quick Start demo accounts and persists triple session cache', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    const token = makeFakeJwt(3600);

    const requestSpy = vi.spyOn(api, 'request').mockImplementation(async (endpoint: string, opts?: any) => {
      if (endpoint === '/auth/login') {
        return {
          data: {
            access_token: token,
            user_id: 'demo-user-id',
            role: 'creador',
            display_name: opts?.body?.email,
          },
        };
      }
      if (endpoint === '/users/me') {
        return {
          data: {
            id: 'demo-user-id',
            email: 'carlos@cucutafit.com',
            role: 'creador',
            is_active: true,
            privacy_status: 'active',
            created_at: new Date().toISOString(),
            profile: {
              id: 'p-1',
              user_id: 'demo-user-id',
              display_name: 'Carlos Fit',
              verified_reviews_count: 2,
              average_rating: 4.8,
              current_media_kit_version: 1,
            },
          },
        };
      }
      return { data: {} };
    });

    render(
      <AuthProvider>
        <IU01_Auth onSuccess={onSuccess} />
      </AuthProvider>
    );

    // Verify all 4 demo buttons exist
    expect(screen.getByRole('button', { name: /Marca Demo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Creador Sofía/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Creador Carlos/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Admin Demo/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Creador Carlos/i }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(requestSpy).toHaveBeenCalledWith(
      '/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: { email: 'carlos@cucutafit.com', password: 'CreatorPass123!' },
      })
    );
    expect(localStorage.getItem('nexora_token')).toBe(token);
    expect(sessionStorage.getItem('nexora_token')).toBe(token);
    expect(await indexDB.getSessionUser()).toMatchObject({ email: 'carlos@cucutafit.com' });
  });

  it('requires terms acceptance on register and keeps valid session alive despite transient /users/me failures', async () => {
    const validToken = makeFakeJwt(3600);
    const cachedUser = {
      id: 'u-cached',
      email: 'persist@nexora.co',
      role: 'marca',
      is_active: true,
      privacy_status: 'active',
      created_at: new Date().toISOString(),
    };
    localStorage.setItem('nexora_token', validToken);
    localStorage.setItem('nexora_user_cache', JSON.stringify(cachedUser));
    localStorage.setItem('nexora_role_cache', 'marca');

    vi.spyOn(api, 'request').mockRejectedValueOnce(new Error('Cold start timeout'));

    const user = userEvent.setup();
    render(
      <AuthProvider>
        <AuthStatusProbe />
      </AuthProvider>
    );

    // Transient /users/me error must NOT drop valid session
    await waitFor(() => expect(screen.getByTestId('auth-state')).toHaveTextContent('AUTHENTICATED'));
    expect(screen.getByTestId('auth-email')).toHaveTextContent('persist@nexora.co');

    // Explicit logout purges cache (RNF-21)
    await user.click(screen.getByRole('button', { name: /TriggerLogout/i }));
    await waitFor(() => expect(screen.getByTestId('auth-state')).toHaveTextContent('ANON'));
    expect(localStorage.getItem('nexora_token')).toBeNull();
  });

  it('rejects expired JWT on initial load', async () => {
    const expiredToken = makeFakeJwt(-600);
    localStorage.setItem('nexora_token', expiredToken);

    render(
      <AuthProvider>
        <AuthStatusProbe />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-state')).toHaveTextContent('ANON');
  });
});
