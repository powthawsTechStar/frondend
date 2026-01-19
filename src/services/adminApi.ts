import axios from 'axios';

// Base API configuration
// Use relative URL in development to leverage Vite proxy, absolute URL in production
const isDevelopment = import.meta.env.DEV;
const API_BASE_URL = isDevelopment
  ? '/api/v1'  // Use Vite proxy in development
  : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1');

// Debug logging
console.log('🔧 AdminAPI Configuration:');
console.log('- Environment:', isDevelopment ? 'development' : 'production');
console.log('- VITE_API_BASE_URL from env:', import.meta.env.VITE_API_BASE_URL);
console.log('- Final API_BASE_URL:', API_BASE_URL);
console.log('- Admin baseURL will be:', `${API_BASE_URL}/admin`);

// Create axios instance with default config
const adminApi = axios.create({
  baseURL: `${API_BASE_URL}/admin`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add auth token to requests
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login if unauthorized
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Types
export interface DashboardStats {
  userStats: {
    total: number;
    students: number;
    teachers: number;
    businesses: number;
  };
  leaveStats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  trends: {
    recentRequests: number;
    trendPercentage: number;
    isPositive: boolean;
  };
}

export interface LeaveRequest {
  id: string;
  user: {
    name: string;
    rollNumber: string;
    email: string;
    studentType?: string;
    class?: number;
    year?: string | number;
    department?: string;
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  duration: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  appliedDate?: string;
}



export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  status: string;
  data: T;
  results?: number;
  pagination?: PaginationInfo;
}

// API Functions

// Test connection
export const testConnection = async (): Promise<boolean> => {
  try {
    const response = await adminApi.get('/health');
    return response.status === 200;
  } catch (error) {
    console.error('Connection test failed:', error);
    return false;
  }
};

// Dashboard Statistics
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    console.log('Fetching dashboard stats from:', `${adminApi.defaults.baseURL}/dashboard/stats`);
    const response = await adminApi.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    console.log('Dashboard stats response:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

// Leave Management
export const getPendingLeaves = async (params?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}): Promise<{ leaves: LeaveRequest[]; pagination: PaginationInfo }> => {
  try {
    console.log('Fetching pending leaves from:', `${adminApi.defaults.baseURL}/leaves/pending`, 'with params:', params);
    const response = await adminApi.get<ApiResponse<{ leaves: LeaveRequest[] }>>('/leaves/pending', {
      params,
    });
    console.log('Pending leaves response:', response.data);
    return {
      leaves: response.data.data.leaves,
      pagination: response.data.pagination!,
    };
  } catch (error) {
    console.error('Error fetching pending leaves:', error);
    throw error;
  }
};

export const approveLeave = async (id: string, comments?: string): Promise<LeaveRequest> => {
  const response = await adminApi.patch<ApiResponse<{ leave: LeaveRequest }>>(`/leaves/${id}/approve`, {
    comments,
  });
  return response.data.data.leave;
};

export const rejectLeave = async (id: string, rejectionReason: string): Promise<LeaveRequest> => {
  const response = await adminApi.patch<ApiResponse<{ leave: LeaveRequest }>>(`/leaves/${id}/reject`, {
    rejectionReason,
  });
  return response.data.data.leave;
};

export const getAllLeaves = async (params?: {
  status?: string;
  leaveType?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}): Promise<{ leaves: LeaveRequest[]; pagination: PaginationInfo }> => {
  const response = await adminApi.get<ApiResponse<{ leaves: LeaveRequest[] }>>('/leaves', {
    params,
  });
  return {
    leaves: response.data.data.leaves,
    pagination: response.data.pagination!,
  };
};

export const exportLeaveData = async (params?: {
  status?: string;
  leaveType?: string;
  startDate?: string;
  endDate?: string;
}): Promise<Blob> => {
  const response = await adminApi.get('/leaves/export', {
    params,
    responseType: 'blob',
  });
  return response.data;
};

// Analytics
export const getLeaveAnalytics = async (period?: number): Promise<any> => {
  const response = await adminApi.get('/analytics/leaves', {
    params: { period },
  });
  return response.data.data;
};



// User Management
export const getAllUsers = async (params?: {
  role?: string;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{ users: any[]; pagination: PaginationInfo }> => {
  const response = await adminApi.get<ApiResponse<{ users: any[] }>>('/users', {
    params,
  });
  return {
    users: response.data.data.users,
    pagination: response.data.pagination!,
  };
};



// Utility functions
export const downloadCSV = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export default adminApi;
