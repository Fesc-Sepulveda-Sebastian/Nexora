const API_BASE_URL =
  import.meta.env.VITE_API_URL || '/api/v1';

class ApiClient {
  private token: string | null =
    typeof window !== 'undefined'
      ? localStorage.getItem('nexora_token') || sessionStorage.getItem('nexora_token')
      : null;

  getApiOrigin(): string {
    if (API_BASE_URL.startsWith('http://') || API_BASE_URL.startsWith('https://')) {
      return API_BASE_URL.replace(/\/api\/v1\/?$/, '');
    }
    if (typeof window !== 'undefined' && window.location?.origin) {
      return window.location.origin;
    }
    return '';
  }

  getWsBaseUrl(): string {
    const origin = this.getApiOrigin();
    if (origin.startsWith('https://')) {
      return origin.replace(/^https:\/\//, 'wss://');
    }
    if (origin.startsWith('http://')) {
      return origin.replace(/^http:\/\//, 'ws://');
    }
    return origin;
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('nexora_token', token);
        sessionStorage.setItem('nexora_token', token);
      } else {
        localStorage.removeItem('nexora_token');
        sessionStorage.removeItem('nexora_token');
      }
    }
  }

  getToken(): string | null {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem('nexora_token') || sessionStorage.getItem('nexora_token');
    }
    return this.token;
  }

  async request<T>(
    endpoint: string,
    options: {
      method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      body?: any;
      headers?: Record<string, string>;
      idempotencyKey?: string;
    } = {}
  ): Promise<{ data: T; correlationId?: string }> {
    const { method = 'GET', body, headers = {}, idempotencyKey } = options;

    const correlationId = 'corr-' + Math.random().toString(36).substring(2, 10);
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Correlation-ID': correlationId,
      ...headers,
    };

    const activeToken = this.getToken();
    if (activeToken && !requestHeaders['Authorization']) {
      requestHeaders['Authorization'] = `Bearer ${activeToken}`;
    }

    if (idempotencyKey) {
      requestHeaders['Idempotency-Key'] = idempotencyKey;
    }

    const config: RequestInit = {
      method,
      headers: requestHeaders,
      credentials: 'same-origin',
    };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // Handle HTTP 409 Conflict (Optimistic Concurrency / Offline draft conflict)
    if (response.status === 409) {
      const errorJson = await response.json();
      const conflictError: any = new Error('Conflicto de versión detectado');
      conflictError.status = 409;
      conflictError.conflictData = errorJson.detail;
      throw conflictError;
    }

    if (!response.ok) {
      let errorMsg = `Error ${response.status}: ${response.statusText}`;
      try {
        const errJson = await response.json();
        if (errJson.detail) {
          if (typeof errJson.detail === 'string') {
            errorMsg = errJson.detail;
          } else if (errJson.detail.message) {
            errorMsg = errJson.detail.message;
          } else if (Array.isArray(errJson.detail)) {
            errorMsg = errJson.detail.map((e: any) => e.msg || e).join(', ');
          }
        }
      } catch (_) { }
      const apiError: any = new Error(errorMsg);
      apiError.status = response.status;
      throw apiError;
    }

    const json = await response.json();
    return {
      data: json.data !== undefined ? json.data : json,
      correlationId: response.headers.get('X-Correlation-ID') || correlationId,
    };
  }
}

export const api = new ApiClient();
