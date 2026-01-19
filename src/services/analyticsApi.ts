import axios from 'axios';
import { getAuthToken } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1';

// Create axios instance for analytics operations
const analyticsApi = axios.create({
  baseURL: `${API_BASE_URL}/analytics`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60 second timeout for analytics operations
});

// Add auth token to requests
analyticsApi.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
analyticsApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Analytics API Error:', error);
    throw error;
  }
);

// Analytics interfaces
export interface AnalyticsOverview {
  leaveAnalytics: any;
  userAnalytics: any;
  attendanceAnalytics: any;
  realTimeMetrics: {
    leaves: {
      today: number;
      thisWeek: number;
      thisMonth: number;
    };
    users: {
      active: number;
      total: number;
      activeRate: number;
    };
    timestamp: string;
  };
  lastUpdated: string;
}

export interface AnalyticsRequest {
  type: 'leave_analytics' | 'user_analytics' | 'attendance_analytics' | 'performance_analytics' | 'financial_analytics';
  period?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
  startDate?: string;
  endDate?: string;
}

export interface ReportRequest {
  title: string;
  description?: string;
  type: 'leave_report' | 'attendance_report' | 'user_activity_report' | 'financial_report' | 'performance_report' | 'custom_report';
  config: {
    period: {
      type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
      startDate: string;
      endDate: string;
    };
    dataSources: Array<{
      source: 'leaves' | 'users' | 'payments' | 'analytics' | 'custom';
      filters?: any;
      fields?: string[];
    }>;
    format?: 'pdf' | 'excel' | 'csv' | 'json';
    template?: {
      name?: string;
      layout?: 'standard' | 'detailed' | 'summary' | 'custom';
      includeCharts?: boolean;
      includeRawData?: boolean;
    };
  };
}

export interface DashboardRequest {
  name: string;
  description?: string;
  type?: 'executive' | 'operational' | 'analytical' | 'custom';
  layout?: {
    grid?: {
      columns?: number;
      rows?: number;
      gap?: number;
    };
    theme?: {
      primaryColor?: string;
      backgroundColor?: string;
      cardBackground?: string;
      textColor?: string;
      fontFamily?: string;
    };
  };
  widgets?: Array<{
    type: 'metric_card' | 'chart' | 'table' | 'list' | 'progress' | 'gauge';
    position: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    config: any;
  }>;
}

// Analytics API functions
export const analyticsApiService = {
  // Get analytics overview
  async getOverview() {
    const response = await analyticsApi.get('/analytics');
    return response.data;
  },

  // Generate analytics
  async generateAnalytics(request: AnalyticsRequest) {
    const response = await analyticsApi.post('/analytics', request);
    return response.data;
  },

  // Get analytics by type
  async getAnalyticsByType(type: string, params?: {
    period?: string;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }) {
    const response = await analyticsApi.get(`/analytics/${type}`, { params });
    return response.data;
  },

  // Get analytics trends
  async getAnalyticsTrends(type: string, aggregationType = 'monthly') {
    const response = await analyticsApi.get(`/analytics/${type}/trends`, {
      params: { aggregationType }
    });
    return response.data;
  },

  // Get analytics insights
  async getInsights() {
    const response = await analyticsApi.get('/analytics/insights');
    return response.data;
  },

  // Get analytics statistics
  async getStatistics(params?: {
    startDate?: string;
    endDate?: string;
  }) {
    const response = await analyticsApi.get('/analytics/statistics', { params });
    return response.data;
  },

  // Get specific analytics by ID
  async getAnalyticsById(analyticsId: string) {
    const response = await analyticsApi.get(`/analytics/details/${analyticsId}`);
    return response.data;
  },

  // Delete analytics
  async deleteAnalytics(analyticsId: string) {
    const response = await analyticsApi.delete(`/analytics/details/${analyticsId}`);
    return response.data;
  },

  // Report API functions
  async getReports(params?: {
    type?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const response = await analyticsApi.get('/reports', { params });
    return response.data;
  },

  async getReport(reportId: string) {
    const response = await analyticsApi.get(`/reports/${reportId}`);
    return response.data;
  },

  async createReport(request: ReportRequest) {
    const response = await analyticsApi.post('/reports', request);
    return response.data;
  },

  async generateReport(reportId: string) {
    const response = await analyticsApi.post(`/reports/${reportId}/generate`);
    return response.data;
  },

  async downloadReport(reportId: string) {
    const response = await analyticsApi.get(`/reports/${reportId}/download`, {
      responseType: 'blob'
    });
    return response;
  },

  async deleteReport(reportId: string) {
    const response = await analyticsApi.delete(`/reports/${reportId}`);
    return response.data;
  },

  async getReportTemplates() {
    const response = await analyticsApi.get('/reports/templates');
    return response.data;
  },

  async createFromTemplate(templateId: string, data: any) {
    const response = await analyticsApi.post(`/reports/templates/${templateId}/create`, data);
    return response.data;
  },

  async scheduleReport(reportId: string, schedule: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    isActive?: boolean;
  }) {
    const response = await analyticsApi.post(`/reports/${reportId}/schedule`, schedule);
    return response.data;
  },

  // Dashboard API functions
  async getDashboards(params?: {
    type?: string;
    page?: number;
    limit?: number;
  }) {
    const response = await analyticsApi.get('/dashboards', { params });
    return response.data;
  },

  async getDashboard(dashboardId: string) {
    const response = await analyticsApi.get(`/dashboards/${dashboardId}`);
    return response.data;
  },

  async createDashboard(request: DashboardRequest) {
    const response = await analyticsApi.post('/dashboards', request);
    return response.data;
  },

  async updateDashboard(dashboardId: string, updates: Partial<DashboardRequest>) {
    const response = await analyticsApi.patch(`/dashboards/${dashboardId}`, updates);
    return response.data;
  },

  async deleteDashboard(dashboardId: string) {
    const response = await analyticsApi.delete(`/dashboards/${dashboardId}`);
    return response.data;
  },

  async cloneDashboard(dashboardId: string, name: string) {
    const response = await analyticsApi.post(`/dashboards/${dashboardId}/clone`, { name });
    return response.data;
  },

  async getDashboardTemplates() {
    const response = await analyticsApi.get('/dashboards/templates');
    return response.data;
  },

  async createDashboardFromTemplate(templateId: string, data: any) {
    const response = await analyticsApi.post(`/dashboards/templates/${templateId}/create`, data);
    return response.data;
  },

  // Widget management
  async addWidget(dashboardId: string, widget: any) {
    const response = await analyticsApi.post(`/dashboards/${dashboardId}/widgets`, widget);
    return response.data;
  },

  async updateWidget(dashboardId: string, widgetId: string, updates: any) {
    const response = await analyticsApi.patch(`/dashboards/${dashboardId}/widgets/${widgetId}`, updates);
    return response.data;
  },

  async removeWidget(dashboardId: string, widgetId: string) {
    const response = await analyticsApi.delete(`/dashboards/${dashboardId}/widgets/${widgetId}`);
    return response.data;
  },

  async getWidgetData(dashboardId: string, widgetId: string) {
    const response = await analyticsApi.get(`/dashboards/${dashboardId}/widgets/${widgetId}/data`);
    return response.data;
  }
};

// Utility functions
export const analyticsUtils = {
  formatNumber(value: number, decimals = 0) {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  },

  formatPercentage(value: number, decimals = 1) {
    return `${value.toFixed(decimals)}%`;
  },

  formatDuration(hours: number) {
    if (hours < 24) {
      return `${hours.toFixed(1)} hours`;
    }
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return `${days} days ${remainingHours.toFixed(1)} hours`;
  },

  getStatusColor(status: string) {
    const colors: { [key: string]: string } = {
      completed: 'green',
      processing: 'blue',
      pending: 'yellow',
      failed: 'red',
      cancelled: 'gray'
    };
    return colors[status] || 'gray';
  },

  getInsightSeverityColor(severity: string) {
    const colors: { [key: string]: string } = {
      critical: 'red',
      high: 'orange',
      medium: 'yellow',
      low: 'blue'
    };
    return colors[severity] || 'gray';
  },

  calculateTrend(current: number, previous: number) {
    if (previous === 0) return { direction: 'neutral', percentage: 0 };
    
    const change = ((current - previous) / previous) * 100;
    return {
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
      percentage: Math.abs(change)
    };
  },

  generateDateRange(period: string) {
    const now = new Date();
    let startDate: Date;
    let endDate = new Date(now);

    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'yesterday':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        endDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'last7days':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'last30days':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'thisMonth':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'lastMonth':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case 'thisYear':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    };
  }
};

export default analyticsApiService;
