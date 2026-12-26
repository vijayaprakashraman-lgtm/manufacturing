export interface StoredUser {
  id?: string;
  role?: string;
  canManageStaff?: boolean;
  fullName?: string;
  email?: string;
  username?: string;
  locationId?: string;
  location?: { name?: string } | null;
  [key: string]: unknown;
}

export const USER_UPDATED_EVENT = 'villzone:user-updated';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as StoredUser) : null;
  } catch {
    return null;
  }
}

export function notifyUserUpdated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(USER_UPDATED_EVENT));
}

export function setStoredUser(user: StoredUser | null): void {
  if (typeof window === 'undefined') return;
  if (user) localStorage.setItem('user', JSON.stringify(user));
  else localStorage.removeItem('user');
  notifyUserUpdated();
}

export function setStoredSession(data: {
  accessToken?: string;
  refreshToken?: string;
  user?: StoredUser;
}): void {
  if (typeof window === 'undefined') return;
  if (data.accessToken) localStorage.setItem('accessToken', data.accessToken);
  if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
  if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
  notifyUserUpdated();
}

export function clearStoredSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  notifyUserUpdated();
}
