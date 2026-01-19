/// <reference types="vite/client" />
export const API_CONFIG = {
  BASE_URL: import.meta.env.DEV ? '/api/v1' : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1'),
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      REGISTER: '/auth/register',
      LOGOUT: '/auth/logout',
      ME: '/auth/me',
      FORGOT_PASSWORD: '/auth/forgot-password',
      RESET_PASSWORD: '/auth/reset-password',
    },
    USERS: {
      PROFILE: '/users/profile',
      UPDATE: '/users/update',
    },
    LEAVES: {
      CREATE: '/leaves',
      LIST: '/leaves',
      UPDATE: '/leaves',
      DELETE: '/leaves',
      APPROVE: '/leaves/:id/approve',
      REJECT: '/leaves/:id/reject',
      PENDING_APPROVALS: '/leaves/pending/approvals',
      STATS: '/leaves/stats',
    },
    ADMIN: {
      USERS: '/admin/users',
      LEAVES: '/admin/leaves',
      DASHBOARD_STATS: '/admin/dashboard/stats',
      PENDING_LEAVES: '/admin/leaves/pending',
      AD_STATS: '/admin/analytics/ads',
      EXPORT_LEAVES: '/admin/leaves/export',
      // Institution Management
      INSTITUTIONS: '/admin/institutions',
      INSTITUTION_ANALYTICS: '/admin/institutions/analytics',
    },
    INSTITUTIONS: {
      LIST: '/institutions',
      CREATE: '/institutions',
      UPDATE: '/institutions',
      DELETE: '/institutions',
      ANALYTICS: '/institutions/analytics',
    },
    PRINCIPAL: {
      DASHBOARD: '/principals/dashboard/stats',
      STUDENTS: '/principals/students',
      TEACHERS: '/principals/teachers',
      LEAVES: '/principals/leaves',
      PENDING_LEAVES: '/principals/leaves/pending',
      APPROVE_LEAVE: '/principals/leaves',
      REJECT_LEAVE: '/principals/leaves',
    },
    HEADMASTER: {
      DASHBOARD: '/headmasters/dashboard/stats',
      STUDENTS: '/headmasters/students',
      TEACHERS: '/headmasters/teachers',
      LEAVES: '/headmasters/leaves',
      PENDING_LEAVES: '/headmasters/leaves/pending',
      APPROVE_LEAVE: '/headmasters/leaves',
      REJECT_LEAVE: '/headmasters/leaves',
    },
    TEACHER: {
      DASHBOARD: '/teachers/dashboard/stats',
      STUDENTS: '/teachers/students',
      LEAVES: '/teachers/leaves',
      PENDING_LEAVES: '/teachers/leaves/pending',
      APPROVE_LEAVE: '/teachers/leaves',
      REJECT_LEAVE: '/teachers/leaves',
      DEPARTMENT_STUDENTS: '/teachers/department/students',
      DEPARTMENT_LEAVES: '/teachers/department/leaves',
    },
    ANALYTICS: {
      LEAVE_TRENDS: '/analytics/leave-trends',
      OVERVIEW: '/analytics',
    },
  },
};

// Helper to build full API URL
export const getApiUrl = (endpoint: string): string => {
  const baseUrl = API_CONFIG.BASE_URL.replace(/\/$/, '');
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${cleanEndpoint}`;
};

// Helper function to get auth endpoints
export const getAuthEndpoint = (type: keyof typeof API_CONFIG.ENDPOINTS.AUTH): string => {
  return getApiUrl(API_CONFIG.ENDPOINTS.AUTH[type]);
};

// Add type definitions
type ApiResponse<T = any> = {
  data?: T;
  message?: string;
  error?: string;
  status?: number;
};

type ApiError = {
  message: string;
  status?: number;
  details?: unknown;
  errorCode?: string;
};

// Universal API Client
export const apiClient = {
  async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    if (!endpoint || typeof endpoint !== 'string') {
      throw new Error('Invalid endpoint provided');
    }

    const url = getApiUrl(endpoint);
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        credentials: 'include', // for cookies
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        let errorMessage = `Request failed with status ${response.status}`;

        // Prioritize structured message from server
        if (typeof errorData.message === 'string') {
          errorMessage = errorData.message;
        } else if (typeof errorData.error === 'string') {
          errorMessage = errorData.error;
        } else if (errorData.error?.message && typeof errorData.error.message === 'string') {
          errorMessage = errorData.error.message;
        }

        const error: ApiError = {
          message: errorMessage,
          status: response.status,
          details: errorData,
          errorCode: errorData.errorCode || 'UNKNOWN_ERROR'
        } as any;
        throw error;
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API request failed: ${url}`, error);
      // Re-throw the error so the caller can handle it
      throw error;
    }
  },

  get<T>(endpoint: string, options: RequestInit = {}) {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  },

  post<T>(endpoint: string, data: Record<string, unknown>, options: RequestInit = {}) {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid request body');
    }
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  put<T>(endpoint: string, data: Record<string, unknown>, options: RequestInit = {}) {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid request body');
    }
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  patch<T>(endpoint: string, data: Record<string, unknown>, options: RequestInit = {}) {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid request body');
    }
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  delete<T>(endpoint: string, options: RequestInit = {}) {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  },
};
