const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

let accessToken = null;
let onAuthFailure = null;

/**
 * Set the access token (stored in memory only — not localStorage).
 */
export function setAccessToken(token) {
  accessToken = token;
}

/**
 * Get the current access token.
 */
export function getAccessToken() {
  return accessToken;
}

/**
 * Clear the access token.
 */
export function clearAccessToken() {
  accessToken = null;
}

/**
 * Register a callback to invoke when auth fails (e.g., token refresh fails).
 */
export function setOnAuthFailure(callback) {
  onAuthFailure = callback;
}

/**
 * Attempt to refresh the access token using the httpOnly refresh cookie.
 */
async function refreshAccessToken() {
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!res.ok) {
      throw new Error('Refresh failed');
    }

    const data = await res.json();
    setAccessToken(data.accessToken);
    return data.accessToken;
  } catch {
    clearAccessToken();
    if (onAuthFailure) onAuthFailure();
    throw new Error('Session expired');
  }
}

/**
 * Central API fetch wrapper.
 * - Automatically attaches Authorization header
 * - Handles 401 by attempting token refresh and retrying once
 * - Parses JSON response
 */
export async function apiFetch(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  let res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  // If unauthorized and we have a refresh cookie, try refresh
  if (res.status === 401 && !options._retried) {
    try {
      const newToken = await refreshAccessToken();
      headers['Authorization'] = `Bearer ${newToken}`;
      res = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
        _retried: true,
      });
    } catch {
      // Refresh failed — propagate 401
      const errorData = await res.json().catch(() => ({ error: 'Authentication required' }));
      const error = new Error(errorData.error || 'Authentication required');
      error.status = 401;
      throw error;
    }
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}
