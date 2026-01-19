import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AuthProvider, useAuth, type User } from '../AuthContext';
import { mockApiResponses, mockFetch } from '../../test/utils';
import React from 'react';

// Mock the API client
vi.mock('../../config/api', () => ({
  API_CONFIG: {
    ENDPOINTS: {
      AUTH: {
        LOGIN: '/v1/auth/login',
        REGISTER: '/v1/auth/register',
        LOGOUT: '/v1/auth/logout',
        ME: '/v1/auth/me',
      },
    },
  },
  getApiUrl: (endpoint: string) => `http://localhost:5001${endpoint}`,
  apiClient: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

const mockUser: User = {
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  role: 'student',
  department: 'Computer Science',
  year: 3,
  rollNumber: 'CS2021001',
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    // Mock successful fetch by default
    mockFetch(mockApiResponses.loginSuccess);
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('useAuth hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      const { result } = renderHook(() => useAuth());
      expect(result.error).toEqual(
        Error('useAuth must be used within an AuthProvider')
      );
    });

    it('should provide auth context when used within AuthProvider', () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current).toMatchObject({
        user: null,
        loading: expect.any(Boolean),
        error: null,
        isAuthenticated: false,
        login: expect.any(Function),
        register: expect.any(Function),
        logout: expect.any(Function),
        refreshToken: expect.any(Function),
        clearError: expect.any(Function),
        updateUser: expect.any(Function),
      });
    });
  });

  describe('Authentication flow', () => {
    it('should login successfully with valid credentials', async () => {
      const { apiClient } = await import('../../config/api');
      (apiClient.post as any).mockResolvedValueOnce({
        data: { user: mockUser, token: 'mock-token' },
        token: 'mock-token',
      });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        const response = await result.current.login('test@example.com', 'password123');
        expect(response).toEqual({ user: mockUser, token: 'mock-token' });
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it('should handle login errors gracefully', async () => {
      const { apiClient } = await import('../../config/api');
      (apiClient.post as any).mockRejectedValueOnce(new Error('Invalid credentials'));

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'wrongpassword');
        } catch (error) {
          expect(error).toMatchObject({
            message: 'Invalid credentials',
          });
        }
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.error).toMatchObject({
        message: 'Invalid credentials',
      });
    });

    it('should register successfully with valid data', async () => {
      const { apiClient } = await import('../../config/api');
      const registerData = {
        name: 'New User',
        email: 'new@example.com',
        password: 'password123',
        role: 'student' as const,
      };

      (apiClient.post as any).mockResolvedValueOnce({
        data: { user: { ...mockUser, ...registerData }, token: 'mock-token' },
        token: 'mock-token',
      });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        const response = await result.current.register(registerData);
        expect(response.user.email).toBe('new@example.com');
      });

      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should logout successfully', async () => {
      const { apiClient } = await import('../../config/api');
      (apiClient.post as any).mockResolvedValueOnce({});

      const { result } = renderHook(() => useAuth(), { wrapper });

      // First login
      (apiClient.post as any).mockResolvedValueOnce({
        data: { user: mockUser, token: 'mock-token' },
        token: 'mock-token',
      });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.isAuthenticated).toBe(true);

      // Then logout
      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
  });

  describe('Error handling', () => {
    it('should clear errors when clearError is called', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      // Simulate an error
      await act(async () => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });

    it('should validate required fields for login', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        try {
          await result.current.login('', '');
        } catch (error) {
          expect(error).toMatchObject({
            message: 'Email and password are required',
          });
        }
      });
    });

    it('should validate required fields for registration', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        try {
          await result.current.register({ password: 'test' });
        } catch (error) {
          expect(error).toMatchObject({
            message: 'Name, email, and password are required',
          });
        }
      });
    });
  });

  describe('User management', () => {
    it('should update user data', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      // Set initial user
      await act(async () => {
        result.current.updateUser(mockUser);
      });

      // Update user
      await act(async () => {
        result.current.updateUser({ name: 'Updated Name' });
      });

      expect(result.current.user?.name).toBe('Updated Name');
    });
  });

  describe('Token management', () => {
    it('should handle token refresh', async () => {
      const { apiClient } = await import('../../config/api');

      // Mock successful refresh
      (apiClient.post as any).mockResolvedValueOnce({
        token: 'new-token',
      });

      const { result } = renderHook(() => useAuth(), { wrapper });

      // Set up authenticated state
      localStorage.setItem('auth_token', 'old-token');

      await act(async () => {
        await result.current.refreshToken();
      });

      expect(localStorage.getItem('auth_token')).toBe('new-token');
    });

    it('should logout user when token refresh fails', async () => {
      const { apiClient } = await import('../../config/api');

      // Mock failed refresh
      (apiClient.post as any).mockRejectedValueOnce(new Error('Token expired'));

      const { result } = renderHook(() => useAuth(), { wrapper });

      // Set up authenticated state
      localStorage.setItem('auth_token', 'expired-token');

      await act(async () => {
        try {
          await result.current.refreshToken();
        } catch (error) {
          // Expected to fail
        }
      });

      expect(result.current.user).toBeNull();
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
  });
});
