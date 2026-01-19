import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '../services/authService';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('AuthService', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('forgotPassword', () => {
    it('should send forgot password request successfully', async () => {
      const mockResponse = {
        status: 'success',
        message: 'Password reset email sent successfully'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await AuthService.forgotPassword({ email: 'test@example.com' });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/forgot-password'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ email: 'test@example.com' }),
        })
      );

      expect(result).toEqual(mockResponse);
    });

    it('should handle forgot password request errors', async () => {
      const mockErrorResponse = {
        message: 'User not found'
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: async () => mockErrorResponse,
      });

      await expect(AuthService.forgotPassword({ email: 'nonexistent@example.com' }))
        .rejects.toThrow('User not found');
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      const mockResponse = {
        status: 'success',
        message: 'Password reset successful'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await AuthService.resetPassword('valid-token', {
        password: 'newpassword123',
        passwordConfirm: 'newpassword123'
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/reset-password/valid-token'),
        expect.objectContaining({
          method: 'PATCH',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            password: 'newpassword123',
            passwordConfirm: 'newpassword123'
          }),
        })
      );

      expect(result).toEqual(mockResponse);
    });

    it('should handle reset password errors', async () => {
      const mockErrorResponse = {
        message: 'Token is invalid or has expired'
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: async () => mockErrorResponse,
      });

      await expect(AuthService.resetPassword('invalid-token', {
        password: 'newpassword123',
        passwordConfirm: 'newpassword123'
      })).rejects.toThrow('Token is invalid or has expired');
    });
  });
});
