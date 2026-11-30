
export interface AdminUser {
  id: string;
  email: string;
  sessionId: string;
}

interface ApiError {
  error?: {
    code?: string;
    message?: string;
  };
}

interface LoginResponse {
  message: string;
  data: {
    admin: {
      id: string;
      email: string;
    };
    session: {
      id: string;
      expiresAt: string;
    };
  };
}

export class AdminApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'AdminApiError';
  }
}

function getApiBaseUrl(): string {
  const configuredBaseUrl =
    import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');

  return configuredBaseUrl
    ?? (import.meta.env.DEV ? 'http://localhost:3000' : '');
}

export async function adminApiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(
    `${getApiBaseUrl()}${endpoint}`,
    {
      ...options,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...options.headers,
      },
    },
  );

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorPayload = payload as ApiError | null;

    throw new AdminApiError(
      errorPayload?.error?.message
        ?? `Request failed with status ${response.status}.`,
      response.status,
      errorPayload?.error?.code,
    );
  }

  return payload as T;
}

export async function adminLogin(
  email: string,
  password: string,
): Promise<void> {
  await adminApiRequest<LoginResponse>('/api/admin/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
}

export async function getCurrentAdmin(): Promise<AdminUser> {
  const response = await adminApiRequest<{
    data: AdminUser;
  }>('/api/admin/auth/me');

  return response.data;
}

export async function adminLogout(): Promise<void> {
  await adminApiRequest<{ message: string }>(
    '/api/admin/auth/logout',
    { method: 'POST' },
  );
}
