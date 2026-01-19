/// <reference types="vite/client" />
import axios from 'axios';
import { getAuthToken } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

// Create axios instance for teacher management
const teacherManagementApi = axios.create({
  baseURL: `${API_BASE_URL}/admin/teacher-management`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
teacherManagementApi.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
teacherManagementApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Teacher Management API Error:', error);
    throw error;
  }
);

// Types
export interface Teacher {
  id: string;
  name: string;
  email: string;
  teacherType: 'school' | 'college';
  teacherStatus: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED' | 'INACTIVE';
  department?: string;
  assignedClasses: ClassAssignment[];
  assignedStudents?: any[];
  replacementTeacher?: Teacher;
  replacingTeachers?: Teacher[];
  leaveStartDate?: string;
  leaveEndDate?: string;
  statusChangeHistory?: StatusChange[];
  workload?: {
    assignedStudents: number;
    assignedClasses: number;
    pendingLeaves: number;
    replacingTeachers: number;
  };
  availability?: boolean;
  isActive: boolean;
}

export interface ClassAssignment {
  class: number;
  section: string;
  isClassTeacher: boolean;
  subject?: string;
}

export interface StatusChange {
  previousStatus: string;
  newStatus: string;
  changedBy: string;
  changedAt: string;
  reason?: string;
  leaveStartDate?: string;
  leaveEndDate?: string;
  replacementTeacher?: string;
}

export interface TeacherStatistics {
  teachers: {
    total: number;
    active: number;
    onLeave: number;
    resigned: number;
    inactive: number;
  };
  students: {
    total: number;
    withoutAssignedTeacher: number;
  };
  systemHealth: {
    teacherAvailabilityRate: string;
    studentCoverageRate: string;
  };
}

export interface SetLeaveRequest {
  replacementTeacherId?: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface AssignClassRequest {
  classNumber: number;
  section: string;
  isClassTeacher: boolean;
  subject?: string;
}

export interface BulkAssignmentRequest {
  assignments: Array<{
    teacherId: string;
    classNumber: number;
    section: string;
    isClassTeacher: boolean;
  }>;
}

// API Functions

/**
 * Get all teachers with filtering and pagination
 */
export const getAllTeachers = async (params?: {
  status?: string;
  teacherType?: string;
  page?: number;
  limit?: number;
  search?: string;
}) => {
  try {
    const response = await teacherManagementApi.get('/', { params });
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching teachers:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch teachers');
  }
};

/**
 * Get teacher details by ID
 */
export const getTeacherDetails = async (teacherId: string) => {
  try {
    const response = await teacherManagementApi.get(`/${teacherId}`);
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching teacher details:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch teacher details');
  }
};

/**
 * Set teacher on leave with replacement
 */
export const setTeacherOnLeave = async (teacherId: string, leaveData: SetLeaveRequest) => {
  try {
    const response = await teacherManagementApi.post(`/${teacherId}/set-leave`, leaveData);
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error setting teacher on leave:', error);
    throw new Error(error.response?.data?.message || 'Failed to set teacher on leave');
  }
};

/**
 * Return teacher from leave
 */
export const returnTeacherFromLeave = async (teacherId: string) => {
  try {
    const response = await teacherManagementApi.post(`/${teacherId}/return-from-leave`);
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error returning teacher from leave:', error);
    throw new Error(error.response?.data?.message || 'Failed to return teacher from leave');
  }
};

/**
 * Handle teacher resignation
 */
export const handleTeacherResignation = async (teacherId: string, newTeacherId: string, reason?: string) => {
  try {
    const response = await teacherManagementApi.post(`/${teacherId}/resign`, {
      newTeacherId,
      reason
    });
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error handling teacher resignation:', error);
    throw new Error(error.response?.data?.message || 'Failed to handle teacher resignation');
  }
};

/**
 * Set teacher as inactive
 */
export const setTeacherInactive = async (teacherId: string, reason?: string, replacementTeacherId?: string) => {
  try {
    const response = await teacherManagementApi.post(`/${teacherId}/set-inactive`, {
      reason,
      replacementTeacherId
    });
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error setting teacher inactive:', error);
    throw new Error(error.response?.data?.message || 'Failed to set teacher inactive');
  }
};

/**
 * Reactivate teacher
 */
export const reactivateTeacher = async (teacherId: string) => {
  try {
    const response = await teacherManagementApi.post(`/${teacherId}/reactivate`);
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error reactivating teacher:', error);
    throw new Error(error.response?.data?.message || 'Failed to reactivate teacher');
  }
};

/**
 * Assign teacher to class
 */
export const assignTeacherToClass = async (teacherId: string, classData: AssignClassRequest) => {
  try {
    const response = await teacherManagementApi.post(`/${teacherId}/assign-class`, classData);
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error assigning teacher to class:', error);
    throw new Error(error.response?.data?.message || 'Failed to assign teacher to class');
  }
};

/**
 * Remove teacher from class
 */
export const removeTeacherFromClass = async (teacherId: string, classNumber: number, section: string) => {
  try {
    const response = await teacherManagementApi.delete(`/${teacherId}/remove-class`, {
      data: { classNumber, section }
    });
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error removing teacher from class:', error);
    throw new Error(error.response?.data?.message || 'Failed to remove teacher from class');
  }
};

/**
 * Bulk assign teachers to classes
 */
export const bulkAssignTeachers = async (assignmentData: BulkAssignmentRequest) => {
  try {
    const response = await teacherManagementApi.post('/bulk-assign', assignmentData);
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error bulk assigning teachers:', error);
    throw new Error(error.response?.data?.message || 'Failed to bulk assign teachers');
  }
};

/**
 * Get teacher statistics
 */
export const getTeacherStatistics = async () => {
  try {
    const response = await teacherManagementApi.get('/statistics');
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching teacher statistics:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch teacher statistics');
  }
};

/**
 * Get available teachers for replacement
 */
export const getAvailableTeachersForReplacement = async (params?: {
  teacherType?: string;
  department?: string;
}) => {
  try {
    const response = await teacherManagementApi.get('/available-for-replacement', { params });
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching available teachers:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch available teachers');
  }
};

/**
 * Get assignment conflicts
 */
export const getAssignmentConflicts = async () => {
  try {
    const response = await teacherManagementApi.get('/assignment-conflicts');
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching assignment conflicts:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch assignment conflicts');
  }
};

/**
 * Auto-assign replacement teachers
 */
export const autoAssignReplacements = async () => {
  try {
    const response = await teacherManagementApi.post('/auto-assign-replacements');
    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error auto-assigning replacements:', error);
    throw new Error(error.response?.data?.message || 'Failed to auto-assign replacements');
  }
};

export default {
  getAllTeachers,
  getTeacherDetails,
  setTeacherOnLeave,
  returnTeacherFromLeave,
  handleTeacherResignation,
  setTeacherInactive,
  reactivateTeacher,
  assignTeacherToClass,
  removeTeacherFromClass,
  bulkAssignTeachers,
  getTeacherStatistics,
  getAvailableTeachersForReplacement,
  getAssignmentConflicts,
  autoAssignReplacements
};
