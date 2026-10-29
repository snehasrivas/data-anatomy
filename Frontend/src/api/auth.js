import { apiFetch, setAccessToken } from './client.js';

/**
 * Register a new user account.
 */
export async function register({ name, email, password }) {
  const data = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  setAccessToken(data.accessToken);
  return data;
}

/**
 * Log in with email and password.
 */
export async function login({ email, password }) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAccessToken(data.accessToken);
  return data;
}

/**
 * Log out — clears refresh cookie on backend.
 */
export async function logout() {
  await apiFetch('/auth/logout', { method: 'POST' });
}

/**
 * Get the currently authenticated user.
 */
export async function getMe() {
  return await apiFetch('/auth/me');
}

/**
 * Request a password reset email.
 */
export async function forgotPassword({ email }) {
  return await apiFetch('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}
