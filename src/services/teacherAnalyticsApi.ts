import axios from 'axios';
import { getAuthToken } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

// Create axios instance for teacher analytics
const teacherAnalyticsApi = axios.create({
  baseURL: `${API_BASE_URL}/admin/teacher-analytics`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
teacherAnalyticsApi.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
teacherAnalyticsApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Teacher Analytics API Error:', error);
    throw error;
  }
);

// Types
export interface TeacherWorkload {
  assignedStudents: number;
  assignedClasses: number;
  pendingLeaves: number;
  replacingTeachers: number;
}

export interface TeacherAnalytics {
  teacherId: string;
  teacherName: string;
  email: string;
  teacherType: 'school' | 'college';
  status: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED' | 'INACTIVE';
  department?: string;
  assignedClasses: any[];
  workload: TeacherWorkload;
  workloadScore: number;
  availability: boolean;
  efficiency: number;
}

export interface SystemHealth {
  teacherAvailabilityRate: string;
  studentCoverageRate: string;
  averageWorkload: string;
}

export interface TeacherStats {
  _id: string;
  count: number;
  teachers: Array<{ name: string; email: string; _id: string }>;
}

export interface WorkloadDistribution {
  min: number;
  max: number;
  average: string;
  median: number;
}

export interface AssignmentConflict {
  class: number;
  section: string;
  teachers: Array<{ name: string; email: string; id: string }>;
}

export interface ConflictAnalysis {
  studentsWithoutTeachers: {
    count: number;
    students: any[];
  };
  classTeacherConflicts: {
    count: number;
    conflicts: AssignmentConflict[];
  };
  teachersOnLeaveWithoutReplacement: {
    count: number;
    teachers: any[];
  };
  overloadedTeachers: {
    count: number;
    teachers: any[];
  };
}

export interface Recommendation {
  type: 'critical' | 'warning' | 'success';
  title: string;
  description: string;
  action: string;
}

export interface PerformanceMetric {
  _id: string;
  teacherName: string;
  teacherEmail: string;
  totalProcessed: number;
  approved: number;
  rejected: number;
  approvalRate: number;
  avgProcessingHours: number;
}

// API Functions

/**
 * Get teacher analytics overview
 */
export const getTeacherAnalyticsOverview = async () => {
  try {
    const response = await teacherAnalyticsApi.get('/overview');
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching teacher analytics overview:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch teacher analytics overview');
  }
};

/**
 * Get teacher workload analytics
 */
export const getTeacherWorkloadAnalytics = async (params?: {
  teacherType?: string;
  status?: string;
  sortBy?: string;
  order?: string;
}) => {
  try {
    const response = await teacherAnalyticsApi.get('/workload', { params });
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching teacher workload analytics:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch teacher workload analytics');
  }
};

/**
 * Get assignment trends
 */
export const getAssignmentTrends = async (period?: number) => {
  try {
    const response = await teacherAnalyticsApi.get('/assignment-trends', {
      params: { period }
    });
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching assignment trends:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch assignment trends');
  }
};

/**
 * Get teacher performance metrics
 */
export const getTeacherPerformanceMetrics = async (params?: {
  teacherId?: string;
  period?: number;
}) => {
  try {
    const response = await teacherAnalyticsApi.get('/performance', { params });
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching teacher performance metrics:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch teacher performance metrics');
  }
};

/**
 * Get assignment conflicts
 */
export const getAssignmentConflicts = async () => {
  try {
    const response = await teacherAnalyticsApi.get('/conflicts');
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
 * Export teacher analytics data
 */
export const exportTeacherAnalytics = async (type: 'overview' | 'workload' | 'performance' | 'conflicts') => {
  try {
    const response = await teacherAnalyticsApi.get(`/export/${type}`, {
      responseType: 'blob'
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `teacher-analytics-${type}-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return { status: 'success', message: 'Export completed successfully' };
  } catch (error: any) {
    console.error('Error exporting teacher analytics:', error);
    throw new Error(error.response?.data?.message || 'Failed to export teacher analytics');
  }
};

/**
 * Get chart data for workload distribution
 */
export const getWorkloadChartData = (teachers: TeacherAnalytics[]) => {
  const workloadRanges = [
    { label: 'Light (0-20)', min: 0, max: 20, color: '#10B981' },
    { label: 'Balanced (21-50)', min: 21, max: 50, color: '#3B82F6' },
    { label: 'Heavy (51-80)', min: 51, max: 80, color: '#F59E0B' },
    { label: 'Overloaded (80+)', min: 81, max: Infinity, color: '#EF4444' }
  ];

  const distribution = workloadRanges.map(range => ({
    label: range.label,
    count: teachers.filter(t => t.workloadScore >= range.min && t.workloadScore <= range.max).length,
    color: range.color
  }));

  return {
    labels: distribution.map(d => d.label),
    datasets: [{
      label: 'Teachers',
      data: distribution.map(d => d.count),
      backgroundColor: distribution.map(d => d.color),
      borderColor: distribution.map(d => d.color),
      borderWidth: 1
    }]
  };
};

/**
 * Get chart data for teacher status distribution
 */
export const getStatusChartData = (teacherStats: TeacherStats[]) => {
  const statusColors = {
    'ACTIVE': '#10B981',
    'ON_LEAVE': '#F59E0B',
    'RESIGNED': '#6B7280',
    'INACTIVE': '#EF4444'
  };

  return {
    labels: teacherStats.map(stat => stat._id),
    datasets: [{
      label: 'Teachers',
      data: teacherStats.map(stat => stat.count),
      backgroundColor: teacherStats.map(stat => statusColors[stat._id as keyof typeof statusColors] || '#6B7280'),
      borderColor: teacherStats.map(stat => statusColors[stat._id as keyof typeof statusColors] || '#6B7280'),
      borderWidth: 1
    }]
  };
};

/**
 * Get chart data for performance trends
 */
export const getPerformanceTrendData = (performanceMetrics: PerformanceMetric[]) => {
  return {
    labels: performanceMetrics.map(metric => metric.teacherName),
    datasets: [
      {
        label: 'Approval Rate (%)',
        data: performanceMetrics.map(metric => metric.approvalRate),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        yAxisID: 'y'
      },
      {
        label: 'Avg Processing Time (hours)',
        data: performanceMetrics.map(metric => metric.avgProcessingHours),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        yAxisID: 'y1'
      }
    ]
  };
};

export default {
  getTeacherAnalyticsOverview,
  getTeacherWorkloadAnalytics,
  getAssignmentTrends,
  getTeacherPerformanceMetrics,
  getAssignmentConflicts,
  exportTeacherAnalytics,
  getWorkloadChartData,
  getStatusChartData,
  getPerformanceTrendData
};
