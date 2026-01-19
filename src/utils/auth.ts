/**
 * Authentication utility functions
 * Provides helper functions for managing authentication tokens and user sessions
 */

// Constants
const TOKEN_KEY = 'auth_token';
const USER_ROLE_KEY = 'user_role';
const SESSION_EXPIRY_KEY = 'session_expiry';

/**
 * Get the stored authentication token
 * @returns {string | null} The authentication token or null if not found
 */
export const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.warn('Failed to access localStorage for auth token:', error);
    return null;
  }
};

/**
 * Set the authentication token in localStorage
 * @param {string} token - The authentication token to store
 * @param {number} [expiryTime] - Optional expiry time in milliseconds
 */
export const setAuthToken = (token: string, expiryTime?: number): void => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    if (expiryTime) {
      localStorage.setItem(SESSION_EXPIRY_KEY, expiryTime.toString());
    }
  } catch (error) {
    console.warn('Failed to store auth token:', error);
  }
};

/**
 * Remove the authentication token from localStorage
 */
export const removeAuthToken = (): void => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_EXPIRY_KEY);
    localStorage.removeItem(USER_ROLE_KEY);
  } catch (error) {
    console.warn('Failed to remove auth token:', error);
  }
};

/**
 * Get the stored user role
 * @returns {string | null} The user role or null if not found
 */
export const getUserRole = (): string | null => {
  try {
    return localStorage.getItem(USER_ROLE_KEY);
  } catch (error) {
    console.warn('Failed to access localStorage for user role:', error);
    return null;
  }
};

/**
 * Set the user role in localStorage
 * @param {string} role - The user role to store
 */
export const setUserRole = (role: string): void => {
  try {
    localStorage.setItem(USER_ROLE_KEY, role);
  } catch (error) {
    console.warn('Failed to store user role:', error);
  }
};

/**
 * Get the session expiry time
 * @returns {number | null} The expiry time in milliseconds or null if not found
 */
export const getSessionExpiry = (): number | null => {
  try {
    const expiry = localStorage.getItem(SESSION_EXPIRY_KEY);
    return expiry ? parseInt(expiry, 10) : null;
  } catch (error) {
    console.warn('Failed to access localStorage for session expiry:', error);
    return null;
  }
};

/**
 * Check if the current session is expired
 * @returns {boolean} True if the session is expired, false otherwise
 */
export const isSessionExpired = (): boolean => {
  const expiryTime = getSessionExpiry();
  if (!expiryTime) {
    return true; // No expiry time means no valid session
  }
  return Date.now() > expiryTime;
};

/**
 * Check if the user is authenticated
 * @returns {boolean} True if the user has a valid token and session, false otherwise
 */
export const isAuthenticated = (): boolean => {
  const token = getAuthToken();
  return !!(token && !isSessionExpired());
};

/**
 * Get authorization headers for API requests
 * @returns {Record<string, string>} Headers object with Authorization header if token exists
 */
export const getAuthHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

/**
 * Clear all authentication data
 */
export const clearAuth = (): void => {
  removeAuthToken();
};

// Default export with all functions
export default {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  getUserRole,
  setUserRole,
  getSessionExpiry,
  isSessionExpired,
  isAuthenticated,
  getAuthHeaders,
  clearAuth,
};
