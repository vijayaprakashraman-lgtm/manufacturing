let rawUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === 'production'
    ? 'https://manufacturing-backend-ogoh.onrender.com/api/v1'
    : 'http://localhost:5000/api/v1');

if (rawUrl && !rawUrl.includes('/api/v1')) {
  rawUrl = rawUrl.replace(/\/+$/, '') + '/api/v1';
}

export const API_BASE_URL = rawUrl;

let refreshPromise: Promise<string | null> | null = null;

/**
 * Refreshes the access token exactly once for all concurrent 401s.
 * Every caller (including the request that triggered the refresh) awaits the
 * same promise, so no request can miss the retry.
 */
function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const refreshToken =
          typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

        const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });

        const data = await response.json().catch(() => null);
        const newToken: string | undefined = data?.data?.accessToken;

        if (response.ok && newToken) {
          if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', newToken);
          }
          return newToken;
        }
        return null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function redirectToLogin(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {},
  isRetry = false
): Promise<any> {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const storedToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  if (storedToken) {
    defaultHeaders['Authorization'] = `Bearer ${storedToken}`;
  }

  const mergedHeaders = {
    ...defaultHeaders,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: mergedHeaders,
  });

  // Handle 401 Unauthorized with a single silent token refresh + one retry.
  if (
    response.status === 401 &&
    endpoint !== '/auth/login' &&
    endpoint !== '/auth/refresh-token'
  ) {
    if (!isRetry) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        return apiRequest(endpoint, options, true);
      }
    }

    redirectToLogin();
    throw new Error('Your session has expired. Please log in again.');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error?.message || 'An error occurred during API request.');
  }

  return data;
}
