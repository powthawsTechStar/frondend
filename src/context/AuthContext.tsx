import { createContext, useState, useEffect, useContext, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import { API_CONFIG, getApiUrl, apiClient } from '../config/api';

// API Response types - matches server response format
interface AuthResponse {
  status: string;
  token: string;
  data: {
    user: User;
  };
}

interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
  status?: number;
}

// User types
export type UserRole = 'student' | 'admin' | 'teacher' | 'hod' | 'principal' | 'headmaster';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  rollNumber?: string;
  year?: number;
  phone?: string;
  institutionName?: string;
  institutionType?: 'school' | 'college';
  hodPermissions?: {
    canApproveLeaves: boolean;
    canManageTeachers: boolean;
    canViewDepartmentAnalytics: boolean;
    canManageStudents: boolean;
    canCreateAnnouncements: boolean;
  };
}

// Auth error types
export interface AuthError {
  message: string;
  code?: string;
  field?: string;
}

// Auth state type
export interface AuthState {
  user: User | null;
  loading: boolean;
  error: AuthError | null;
  isAuthenticated: boolean;
  sessionExpiry: number | null;
}

// Auth context type
interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ user: User; token: string }>;
  register: (userData: Partial<User> & { password: string }) => Promise<{ user: User; token: string }>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;
  updateUser: (userData: Partial<User>) => void;
}

// Constants
const TOKEN_KEY = 'auth_token';
const USER_ROLE_KEY = 'user_role';
const SESSION_EXPIRY_KEY = 'session_expiry';
const TOKEN_REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes before expiry

// Helper functions
const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.warn('Failed to access localStorage:', error);
    return null;
  }
};

const setStoredToken = (token: string, expiryTime?: number): void => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    if (expiryTime) {
      localStorage.setItem(SESSION_EXPIRY_KEY, expiryTime.toString());
    }
  } catch (error) {
    console.warn('Failed to store token:', error);
  }
};

const clearStoredAuth = (): void => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_ROLE_KEY);
    localStorage.removeItem(SESSION_EXPIRY_KEY);
  } catch (error) {
    console.warn('Failed to clear stored auth:', error);
  }
};

const isTokenExpired = (expiryTime: number | null): boolean => {
  if (!expiryTime) return true;
  return Date.now() >= expiryTime - TOKEN_REFRESH_THRESHOLD;
};

// Create context
const AuthContext = createContext<AuthContextType | null>(null);

// Auth provider props
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AuthError | null>(null);
  const [sessionExpiry, setSessionExpiry] = useState<number | null>(null);

  // Helper functions
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const updateUser = useCallback((userData: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...userData } : null);
  }, []);

  const handleAuthError = useCallback((error: any): AuthError => {
    // Extract error message from different possible error structures
    let message = 'An unexpected error occurred';
    let code = error.errorCode || error.code;
    let field = error.field;

    // 1. Check for professional error structure (top level message/errorCode)
    if (typeof error.message === 'string' && !error.message.startsWith('{')) {
      message = error.message;
    }
    // 2. Check for details/errorCode (from apiClient)
    else if (error.details?.message) {
      message = error.details.message;
      if (!code && error.details.errorCode) code = error.details.errorCode;
    }
    // 3. Check for nested error structures
    else if (error.response?.data?.message) {
      message = error.response.data.message;
      if (!code && error.response.data.errorCode) code = error.response.data.errorCode;
    }
    // 4. Fallback for generic objects
    else if (error.data?.message) {
      message = error.data.message;
    }

    const authError: AuthError = {
      message,
      code: code ? String(code) : undefined,
      field,
    };
    setError(authError);
    return authError;
  }, []);

  // Check for existing user session on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = getStoredToken();
        const storedExpiry = localStorage.getItem(SESSION_EXPIRY_KEY);
        const expiryTime = storedExpiry ? parseInt(storedExpiry, 10) : null;

        if (!token) {
          setUser(null);
          setSessionExpiry(null);
          return;
        }

        // Check if token is expired
        if (isTokenExpired(expiryTime)) {
          clearStoredAuth();
          setUser(null);
          setSessionExpiry(null);
          setError({ message: 'Session expired. Please log in again.' });
          return;
        }

        // Verify token with backend
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.AUTH.ME), {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          // Server returns { status: 'success', data: { user: {...} } }
          setUser(data.data.user);
          setSessionExpiry(expiryTime);
          // Store user role for redirect purposes
          localStorage.setItem(USER_ROLE_KEY, data.data.user.role);
        } else {
          // Token invalid or expired
          clearStoredAuth();
          setUser(null);
          setSessionExpiry(null);
          if (response.status === 401) {
            setError({ message: 'Session expired. Please log in again.' });
          }
        }
      } catch (error) {
        console.error('Auth status check error:', error);
        handleAuthError(error);
        clearStoredAuth();
        setUser(null);
        setSessionExpiry(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [handleAuthError]);

  // Login function
  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      // Input validation
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const response = await apiClient.post<AuthResponse>(API_CONFIG.ENDPOINTS.AUTH.LOGIN, {
        email: email.toLowerCase().trim(),
        password,
      });

      // Check if the response has the expected structure
      // The server returns { status: 'success', token: '...', data: { user: {...} } }
      // The apiClient returns the raw JSON cast to ApiResponse<T>
      let responseUserData, token;

      const authData = response as any as AuthResponse;

      if (authData.status === 'success' && authData.data?.user && authData.token) {
        responseUserData = authData.data.user;
        token = authData.token;
      } else if (response.data?.status === 'success' && response.data?.data?.user && response.data?.token) {
        responseUserData = response.data.data.user;
        token = response.data.token;
      } else {
        console.error('Unexpected response format:', response);
        throw new Error('Invalid response format from server');
      }

      if (!responseUserData || !token) {
        throw new Error('Login failed - missing user data or token');
      }

      // Calculate session expiry (assuming token expires in 24 hours)
      const expiryTime = Date.now() + (24 * 60 * 60 * 1000);

      // Set user data and session
      setUser(responseUserData);
      setSessionExpiry(expiryTime);

      // Store token and user data securely
      setStoredToken(token, expiryTime);
      localStorage.setItem(USER_ROLE_KEY, responseUserData.role);

      return { user: responseUserData, token };
    } catch (error: any) {
      const authError = handleAuthError(error);
      throw authError;
    } finally {
      setLoading(false);
    }
  }, [handleAuthError]);

  // Register function
  const register = useCallback(async (userData: Partial<User> & { password: string }) => {
    setLoading(true);
    setError(null);

    try {
      // Input validation
      if (!userData.email || !userData.password || !userData.name) {
        throw new Error('Name, email, and password are required');
      }

      // Sanitize input data
      const sanitizedData = {
        ...userData,
        email: userData.email.toLowerCase().trim(),
        name: userData.name.trim(),
      };

      const response = await apiClient.post<AuthResponse>(API_CONFIG.ENDPOINTS.AUTH.REGISTER, sanitizedData);

      let responseUserData, token;

      const authData = response as any as AuthResponse;

      if (authData.status === 'success' && authData.data?.user && authData.token) {
        responseUserData = authData.data.user;
        token = authData.token;
      } else if (response.data?.status === 'success' && response.data?.data?.user && response.data?.token) {
        responseUserData = response.data.data.user;
        token = response.data.token;
      } else {
        console.error('Unexpected response format:', response);
        throw new Error('Invalid response format from server');
      }

      if (!responseUserData || !token) {
        throw new Error('Registration failed - missing user data or token');
      }

      const newUser = responseUserData;

      // Calculate session expiry
      const expiryTime = Date.now() + (24 * 60 * 60 * 1000);

      // Set user data and session
      setUser(newUser);
      setSessionExpiry(expiryTime);

      // Store token and user data securely
      setStoredToken(token, expiryTime);
      localStorage.setItem(USER_ROLE_KEY, newUser.role);

      return { user: newUser, token };
    } catch (error: unknown) {
      const authError = handleAuthError(error);
      throw authError;
    } finally {
      setLoading(false);
    }
  }, [handleAuthError]);

  // Logout function (defined first to avoid dependency issues)
  const logout = useCallback(async () => {
    setLoading(true);

    try {
      // Call logout endpoint (optional)
      const token = getStoredToken();
      if (token) {
        await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT, {}, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with logout even if API call fails
    } finally {
      // Clear user data regardless of API call success
      setUser(null);
      setSessionExpiry(null);
      setError(null);
      clearStoredAuth();
      setLoading(false);
    }
  }, []);

  // Refresh token function
  const refreshToken = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      throw new Error('No token available for refresh');
    }

    try {
      // Use a fallback endpoint if REFRESH is not defined
      const refreshEndpoint = '/v1/auth/refresh';
      const response = await apiClient.post<ApiResponse<{ token: string }>>(refreshEndpoint, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data?.data?.token) {
        const expiryTime = Date.now() + (24 * 60 * 60 * 1000);
        setStoredToken(response.data.data.token, expiryTime);
        setSessionExpiry(expiryTime);
      }
    } catch (error) {
      // If refresh fails, logout user
      await logout();
      throw error;
    }
  }, [logout]);

  // Auto-refresh token when it's about to expire
  useEffect(() => {
    if (!user || !sessionExpiry) return;

    const timeUntilExpiry = sessionExpiry - Date.now();
    const refreshTime = timeUntilExpiry - TOKEN_REFRESH_THRESHOLD;

    if (refreshTime <= 0) {
      // Token is already expired or about to expire
      refreshToken().catch(() => {
        // If refresh fails, user will be logged out by refreshToken function
      });
      return;
    }

    const refreshTimer = setTimeout(() => {
      refreshToken().catch(() => {
        // If refresh fails, user will be logged out by refreshToken function
      });
    }, refreshTime);

    return () => clearTimeout(refreshTimer);
  }, [user, sessionExpiry, refreshToken]);

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    user,
    loading,
    error,
    sessionExpiry,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshToken,
    clearError,
    updateUser,
  }), [
    user,
    loading,
    error,
    sessionExpiry,
    login,
    register,
    logout,
    refreshToken,
    clearError,
    updateUser,
  ]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
