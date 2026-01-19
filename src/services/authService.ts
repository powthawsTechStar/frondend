import { getAuthEndpoint } from '../config/api';

// Types for API responses
interface ApiResponse<T = any> {
  status: 'success' | 'error';
  message: string;
  data?: T;
}

interface ForgotPasswordRequest {
  email: string;
}

interface ResetPasswordRequest {
  password: string;
  passwordConfirm: string;
}

// Auth service class
export class AuthService {
  private static async makeRequest<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch {
          // If response is not JSON, use default message
          errorMessage = `Server error: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('An unexpected error occurred');
    }
  }

  static async forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse> {
    return this.makeRequest(getAuthEndpoint('FORGOT_PASSWORD'), {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async resetPassword(token: string, data: ResetPasswordRequest): Promise<ApiResponse> {
    return this.makeRequest(`${getAuthEndpoint('RESET_PASSWORD')}/${token}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  static async login(email: string, password: string): Promise<ApiResponse> {
    return this.makeRequest(getAuthEndpoint('LOGIN'), {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  static async register(userData: any): Promise<ApiResponse> {
    return this.makeRequest(getAuthEndpoint('REGISTER'), {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  static async logout(): Promise<ApiResponse> {
    return this.makeRequest(getAuthEndpoint('LOGOUT'), {
      method: 'POST',
    });
  }

  static async getMe(): Promise<ApiResponse> {
    return this.makeRequest(getAuthEndpoint('ME'), {
      method: 'GET',
    });
  }
}

export default AuthService;
