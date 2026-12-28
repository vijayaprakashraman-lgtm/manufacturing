export function getApiBaseUrl(): string {
  // 1. If explicit environment variable is set (e.g. set in Render dashboard)
  if (process.env.NEXT_PUBLIC_API_URL) {
    let url = process.env.NEXT_PUBLIC_API_URL;
    if (!url.includes('/api/v1')) {
      url = url.replace(/\/+$/, '') + '/api/v1';
    }
    return url;
  }

  // 2. Browser runtime detection: if opened on localhost/127.0.0.1 -> connect to localhost:5000 backend
  if (typeof window !== 'undefined') {
    const isLocalhost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    if (isLocalhost) {
      return 'http://localhost:5000/api/v1';
    } else {
      return 'https://manufacturing-backend-ogoh.onrender.com/api/v1';
    }
  }

  // 3. Build-time / SSR fallback
  return process.env.NODE_ENV === 'production'
    ? 'https://manufacturing-backend-ogoh.onrender.com/api/v1'
    : 'http://localhost:5000/api/v1';
}

export const API_BASE_URL = getApiBaseUrl();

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

        const baseUrl = getApiBaseUrl();
        const response = await fetch(`${baseUrl}/auth/refresh-token`, {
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
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint}`;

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
