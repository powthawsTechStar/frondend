import axios from 'axios';
import { getAuthToken } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1';

// Create axios instance for HOD operations
const hodApi = axios.create({
  baseURL: `${API_BASE_URL}/hod`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add auth token to requests
hodApi.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
hodApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('HOD API Error:', error);
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_role');
      window.location.href = '/login';
    }
    throw error;
  }
);

// TypeScript interfaces
export interface DashboardStats {
  department: string;
  totalStudents: number;
  totalTeachers: number;
  studentsByYear: Record<string, number>;
  leaveStats: {
    pending: number;
    approved: number;
    rejected: number;
    total: number;
  };
  pendingApprovals: number;
}

export interface LeaveRequest {
  id: string;
  _id?: string;
  user: {
    name: string;
    rollNumber: string;
    year: number;
    department: string;
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  currentStep: 'teacher' | 'hod' | 'principal' | 'completed';
  createdAt: string;
  approvedBy?: {
    name: string;
    role: string;
  };
  rejectedBy?: {
    name: string;
    role: string;
  };
  comments?: string;
  rejectionReason?: string;
  principalApprovalRequired?: boolean;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  year: number;
  department: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  teacherType: string;
  teacherStatus: string;
  subjects?: string[];
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface DepartmentOverview {
  department: {
    name: string;
    description: string;
  };
  recentLeaves: LeaveRequest[];
  newStudents: Student[];
  hodInfo: {
    name: string;
    email: string;
    hodType: string;
    permissions: Record<string, boolean>;
  };
}

export interface DepartmentAnalytics {
  department: string;
  overview: {
    totalStudents: number;
    totalTeachers: number;
    totalLeaves: number;
  };
  monthlyLeaves: Record<string, number>;
  leaveTypes: Record<string, number>;
  yearDistribution: Record<string, number>;
  teacherStatus: Record<string, number>;
}

// API Functions

/**
 * Get HOD dashboard statistics
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const response = await hodApi.get('/dashboard/stats');
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching dashboard stats:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch dashboard statistics');
  }
};

/**
 * Get department overview
 */
export const getDepartmentOverview = async (): Promise<DepartmentOverview> => {
  try {
    const response = await hodApi.get('/department/overview');
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching department overview:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch department overview');
  }
};

/**
 * Get department analytics
 */
export const getDepartmentAnalytics = async (): Promise<DepartmentAnalytics> => {
  try {
    const response = await hodApi.get('/analytics');
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching department analytics:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch department analytics');
  }
};

/**
 * Get all leave requests with filtering and pagination
 */
export const getAllLeaves = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
  year?: string;
  search?: string;
  totalDays?: number;
  teacherApprovalStatus?: string;
}) => {
  try {
    const response = await hodApi.get('/leaves', { params });
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching leaves:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch leave requests');
  }
};

/**
 * Get pending leave requests
 */
export const getPendingLeaves = async () => {
  try {
    const response = await hodApi.get('/leaves/pending');
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching pending leaves:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch pending leave requests');
  }
};

/**
 * Get leave request details
 */
export const getLeaveDetails = async (leaveId: string): Promise<LeaveRequest> => {
  try {
    const response = await hodApi.get(`/leaves/${leaveId}`);
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching leave details:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch leave details');
  }
};

/**
 * Approve leave request
 */
export const approveLeave = async (leaveId: string, comments?: string) => {
  try {
    const response = await hodApi.patch(`/leaves/${leaveId}/approve`, { comments });
    return response.data;
  } catch (error: any) {
    console.error('Error approving leave:', error);
    throw new Error(error.response?.data?.message || 'Failed to approve leave request');
  }
};

/**
 * Reject leave request
 */
export const rejectLeave = async (leaveId: string, rejectionReason?: string) => {
  try {
    const response = await hodApi.patch(`/leaves/${leaveId}/reject`, { rejectionReason });
    return response.data;
  } catch (error: any) {
    console.error('Error rejecting leave:', error);
    throw new Error(error.response?.data?.message || 'Failed to reject leave request');
  }
};

/**
 * Get department students
 */
export const getDepartmentStudents = async (params?: {
  page?: number;
  limit?: number;
  year?: string;
  search?: string;
}) => {
  try {
    const response = await hodApi.get('/students', { params });
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching students:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch department students');
  }
};

/**
 * Get department teachers
 */
export const getDepartmentTeachers = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  try {
    const response = await hodApi.get('/teachers', { params });
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching teachers:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch department teachers');
  }
};

/**
 * Get HOD profile information
 */
export const getHodProfile = async () => {
  try {
    const response = await hodApi.get('/profile');
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching HOD profile:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch HOD profile');
  }
};

/**
 * Update HOD profile
 */
export const updateHodProfile = async (profileData: any) => {
  try {
    const response = await hodApi.put('/profile', profileData);
    return response.data.data;
  } catch (error: any) {
    console.error('Error updating HOD profile:', error);
    throw new Error(error.response?.data?.message || 'Failed to update HOD profile');
  }
};

/**
 * Get department announcements
 */
export const getDepartmentAnnouncements = async (params?: {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
}) => {
  try {
    const response = await hodApi.get('/announcements', { params });
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching announcements:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch announcements');
  }
};

/**
 * Create new announcement
 */
export const createAnnouncement = async (announcementData: any) => {
  try {
    const response = await hodApi.post('/announcements', announcementData);
    return response.data.data;
  } catch (error: any) {
    console.error('Error creating announcement:', error);
    throw new Error(error.response?.data?.message || 'Failed to create announcement');
  }
};

/**
 * Get calendar events
 */
export const getCalendarEvents = async (params?: {
  startDate?: string;
  endDate?: string;
  type?: string;
}) => {
  try {
    const response = await hodApi.get('/calendar/events', { params });
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching calendar events:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch calendar events');
  }
};

/**
 * Create calendar event
 */
export const createCalendarEvent = async (eventData: any) => {
  try {
    const response = await hodApi.post('/calendar/events', eventData);
    return response.data.data;
  } catch (error: any) {
    console.error('Error creating calendar event:', error);
    throw new Error(error.response?.data?.message || 'Failed to create calendar event');
  }
};

/**
 * Perform bulk operations
 */
export const performBulkOperation = async (operation: string, itemIds: string[], additionalData?: any) => {
  try {
    const response = await hodApi.post('/bulk-operations', {
      operation,
      itemIds,
      ...additionalData
    });
    return response.data;
  } catch (error: any) {
    console.error('Error performing bulk operation:', error);
    throw new Error(error.response?.data?.message || 'Failed to perform bulk operation');
  }
};

export default hodApi;
