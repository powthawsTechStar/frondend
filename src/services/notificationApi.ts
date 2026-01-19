/// <reference types="vite/client" />
import axios from 'axios';
import { getAuthToken } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

// Create axios instance for notifications
const notificationApi = axios.create({
  baseURL: `${API_BASE_URL}/notifications`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
notificationApi.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
notificationApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Notification API Error:', error);
    throw error;
  }
);

// Types
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  category: 'leave' | 'teacher_management' | 'system' | 'assignment' | 'administrative';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  channels: {
    email: {
      enabled: boolean;
      sent: boolean;
      sentAt?: string;
      error?: string;
    };
    inApp: {
      enabled: boolean;
      read: boolean;
      readAt?: string;
    };
    sms: {
      enabled: boolean;
      sent: boolean;
      sentAt?: string;
      error?: string;
    };
    push: {
      enabled: boolean;
      sent: boolean;
      sentAt?: string;
      error?: string;
    };
  };
  relatedEntities?: {
    leave?: string;
    teacher?: string;
    student?: string;
    assignment?: string;
  };
  metadata?: any;
  scheduledFor?: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'cancelled';
  actions?: Array<{
    id: string;
    label: string;
    url: string;
    style: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  }>;
  interactions?: Array<{
    action: 'viewed' | 'clicked' | 'dismissed' | 'action_taken';
    timestamp: string;
    metadata?: any;
  }>;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface NotificationPreferences {
  emailNotifications?: boolean;
  leaveApproval?: boolean;
  leaveRejection?: boolean;
  leaveReminders?: boolean;
  dailyDigest?: boolean;
  systemUpdates?: boolean;
  teacherManagement?: boolean;
  smsNotifications?: boolean;
  pushNotifications?: boolean;
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  category?: string;
  type?: string;
  status?: string;
  unreadOnly?: boolean;
}

export interface NotificationResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  unreadCount: number;
}

// API Functions

/**
 * Get user notifications
 */
export const getNotifications = async (filters: NotificationFilters = {}) => {
  try {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const response = await notificationApi.get(`/?${params.toString()}`);
    return {
      status: 'success',
      data: response.data.data as NotificationResponse
    };
  } catch (error: any) {
    console.error('Error fetching notifications:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch notifications');
  }
};

/**
 * Get unread notifications count
 */
export const getUnreadCount = async () => {
  try {
    const response = await notificationApi.get('/unread-count');
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching unread count:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch unread count');
  }
};

/**
 * Mark notification as read
 */
export const markAsRead = async (notificationId: string) => {
  try {
    const response = await notificationApi.patch(`/${notificationId}/read`);
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error marking notification as read:', error);
    throw new Error(error.response?.data?.message || 'Failed to mark notification as read');
  }
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async () => {
  try {
    const response = await notificationApi.patch('/mark-all-read');
    return {
      status: 'success',
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error marking all notifications as read:', error);
    throw new Error(error.response?.data?.message || 'Failed to mark all notifications as read');
  }
};

/**
 * Delete notification
 */
export const deleteNotification = async (notificationId: string) => {
  try {
    await notificationApi.delete(`/${notificationId}`);
    return {
      status: 'success',
      message: 'Notification deleted successfully'
    };
  } catch (error: any) {
    console.error('Error deleting notification:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete notification');
  }
};

/**
 * Add interaction to notification
 */
export const addInteraction = async (notificationId: string, action: string, metadata?: any) => {
  try {
    const response = await notificationApi.post(`/${notificationId}/interact`, {
      action,
      metadata
    });
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error adding interaction:', error);
    throw new Error(error.response?.data?.message || 'Failed to add interaction');
  }
};

/**
 * Get notification preferences
 */
export const getPreferences = async () => {
  try {
    const response = await notificationApi.get('/preferences');
    return {
      status: 'success',
      data: response.data.data.notificationSettings as NotificationPreferences
    };
  } catch (error: any) {
    console.error('Error fetching preferences:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch preferences');
  }
};

/**
 * Update notification preferences
 */
export const updatePreferences = async (preferences: NotificationPreferences) => {
  try {
    const response = await notificationApi.patch('/preferences', preferences);
    return {
      status: 'success',
      data: response.data.data.notificationSettings as NotificationPreferences
    };
  } catch (error: any) {
    console.error('Error updating preferences:', error);
    throw new Error(error.response?.data?.message || 'Failed to update preferences');
  }
};

// Admin functions

/**
 * Send system announcement (Admin only)
 */
export const sendAnnouncement = async (announcement: {
  title: string;
  message: string;
  recipients?: string[] | 'all';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}) => {
  try {
    const response = await notificationApi.post('/admin/announcement', announcement);
    return {
      status: 'success',
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error sending announcement:', error);
    throw new Error(error.response?.data?.message || 'Failed to send announcement');
  }
};

/**
 * Get notification statistics (Admin only)
 */
export const getStatistics = async (startDate?: string, endDate?: string) => {
  try {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const response = await notificationApi.get(`/admin/statistics?${params.toString()}`);
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching statistics:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch statistics');
  }
};

/**
 * Process pending notifications manually (Admin only)
 */
export const processPendingNotifications = async () => {
  try {
    const response = await notificationApi.post('/admin/process-pending');
    return {
      status: 'success',
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error processing pending notifications:', error);
    throw new Error(error.response?.data?.message || 'Failed to process pending notifications');
  }
};

/**
 * Clean up old notifications (Admin only)
 */
export const cleanupNotifications = async (daysOld: number = 90) => {
  try {
    const response = await notificationApi.delete(`/admin/cleanup?daysOld=${daysOld}`);
    return {
      status: 'success',
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error cleaning up notifications:', error);
    throw new Error(error.response?.data?.message || 'Failed to cleanup notifications');
  }
};

/**
 * Get all notifications (Admin only)
 */
export const getAllNotifications = async (filters: NotificationFilters & { recipient?: string } = {}) => {
  try {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const response = await notificationApi.get(`/admin/all?${params.toString()}`);
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching all notifications:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch all notifications');
  }
};

/**
 * Retry failed notification (Admin only)
 */
export const retryNotification = async (notificationId: string) => {
  try {
    const response = await notificationApi.post(`/admin/${notificationId}/retry`);
    return {
      status: 'success',
      message: response.data.message,
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error retrying notification:', error);
    throw new Error(error.response?.data?.message || 'Failed to retry notification');
  }
};

export default {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  addInteraction,
  getPreferences,
  updatePreferences,
  sendAnnouncement,
  getStatistics,
  processPendingNotifications,
  cleanupNotifications,
  getAllNotifications,
  retryNotification
};
