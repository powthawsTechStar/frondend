// services/leaveService.ts
import { API_CONFIG, getApiUrl } from '../config/api';

export interface LeaveFormData {
  leaveType: string;
  startDate: string;
  endDate: string;
  expectedReturn?: string;
  reason: string;
  priority: string;
  phoneNumber: string;
  email: string;
  parentPhone?: string;
  parentEmail?: string;
  address?: string;
  emergencyContact?: string;
  medicalInfo?: string;
  alternateContact?: string;
  workCoverage?: string;
  autoReminder: boolean;
  departmentApprovalRequired: boolean;
  // Enhanced fields for better frontend-backend compatibility
  attachmentDescription?: string;
  previousLeaveHistory?: boolean;
  returnConfirmation?: boolean;
  urgencyJustification?: string;
}

export interface LeaveDocument {
  id: number;
  file: File;
  name: string;
  size: number;
  type: string;
}

export interface LeaveResponse {
  status: string;
  data: {
    leave: {
      _id: string;
      user: string;
      leaveType: string;
      startDate: string;
      endDate: string;
      reason: string;
      status: string;
      createdAt: string;
      documents?: any[];
    };
  };
}

class LeaveService {
  private maxRetries = 3;
  private retryDelay = 1000; // 1 second

  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('Authentication token not found. Please login again.');
    }
    return {
      'Authorization': `Bearer ${token}`,
    };
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async retryRequest<T>(
    requestFn: () => Promise<T>,
    retries: number = this.maxRetries
  ): Promise<T> {
    try {
      return await requestFn();
    } catch (error) {
      if (retries > 0 && this.isRetryableError(error)) {
        console.log(`Request failed, retrying... (${this.maxRetries - retries + 1}/${this.maxRetries})`);
        await this.delay(this.retryDelay * (this.maxRetries - retries + 1));
        return this.retryRequest(requestFn, retries - 1);
      }
      throw error;
    }
  }

  private isRetryableError(error: any): boolean {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return true; // Network error
    }
    if (error.message?.includes('500') || error.message?.includes('502') || error.message?.includes('503')) {
      return true; // Server errors
    }
    return false;
  }

  private validateFormData(formData: LeaveFormData): void {
    const requiredFields = ['leaveType', 'startDate', 'endDate', 'reason', 'phoneNumber', 'email'];
    const missingFields = requiredFields.filter(field => !formData[field as keyof LeaveFormData]);

    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    // Validate dates
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      throw new Error('Start date cannot be in the past');
    }

    // Allow same day for one-day leave
    if (endDate < startDate) {
      throw new Error('End date must be after start date');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      throw new Error('Invalid email format');
    }

    // Validate phone number format
    const phoneRegex = /^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$/;
    if (!phoneRegex.test(formData.phoneNumber.replace(/\s/g, ''))) {
      throw new Error('Invalid phone number format');
    }
  }

  async submitLeaveApplication(
    formData: LeaveFormData,
    documents: LeaveDocument[]
  ): Promise<LeaveResponse> {
    // Validate form data before submission
    this.validateFormData(formData);

    return this.retryRequest(async () => {
      const formDataToSend = new FormData();

      // Append form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formDataToSend.append(key, value.toString());
        }
      });

      // Append documents with validation
      documents.forEach((doc, index) => {
        if (!doc.file) {
          throw new Error(`Document ${index + 1} is missing file data`);
        }

        // Validate file size (10MB limit)
        if (doc.file.size > 10 * 1024 * 1024) {
          throw new Error(`Document "${doc.name}" exceeds 10MB size limit`);
        }

        // Validate file type
        const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
        if (!allowedTypes.includes(doc.file.type)) {
          throw new Error(`Document "${doc.name}" has unsupported file type. Only PDF, PNG, and JPG files are allowed.`);
        }

        formDataToSend.append('documents', doc.file);
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LEAVES.CREATE), {
          method: 'POST',
          headers: {
            ...this.getAuthHeaders(),
            // Don't set Content-Type for FormData, let browser set it with boundary
          },
          body: formDataToSend,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.message || (errorData.error && typeof errorData.error === 'object' ? errorData.error.message : errorData.error) || `HTTP error! status: ${response.status}`;

          if (response.status === 401) {
            // Clear invalid token
            localStorage.removeItem('auth_token');
            throw new Error('Authentication failed. Please login again.');
          } else if (response.status === 403) {
            throw new Error('You do not have permission to submit leave applications.');
          } else if (response.status === 400) {
            throw new Error(`Invalid request: ${typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage)}`);
          } else if (response.status >= 500) {
            throw new Error(`Server error: ${typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage)}`);
          } else {
            throw new Error(typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage));
          }
        }

        const result = await response.json();

        // Validate response structure
        if (!result || !result.data || !result.data.leave) {
          throw new Error('Invalid response format from server');
        }

        return result;
      } catch (error: any) {
        clearTimeout(timeoutId);

        if (error.name === 'AbortError') {
          throw new Error('Request timeout. Please check your connection and try again.');
        }

        throw error;
      }
    });
  }

  async getLeaveApplications(params?: {
    page?: number;
    limit?: number;
    status?: string;
    leaveType?: string;
    sortBy?: string;
  }): Promise<any> {
    return this.retryRequest(async () => {
      const queryParams = new URLSearchParams();

      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            queryParams.append(key, value.toString());
          }
        });
      }

      const url = queryParams.toString()
        ? `${getApiUrl(API_CONFIG.ENDPOINTS.LEAVES.LIST)}?${queryParams.toString()}`
        : getApiUrl(API_CONFIG.ENDPOINTS.LEAVES.LIST);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      try {
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...this.getAuthHeaders(),
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.message || (errorData.error && typeof errorData.error === 'object' ? errorData.error.message : errorData.error) || `HTTP error! status: ${response.status}`;

          if (response.status === 401) {
            localStorage.removeItem('auth_token');
            throw new Error('Authentication failed. Please login again.');
          } else if (response.status === 403) {
            throw new Error('You do not have permission to view leave applications.');
          } else {
            throw new Error(typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage));
          }
        }

        const result = await response.json();

        // Validate response structure
        if (!result || typeof result !== 'object') {
          throw new Error('Invalid response format from server');
        }

        return result;
      } catch (error: any) {
        clearTimeout(timeoutId);

        if (error.name === 'AbortError') {
          throw new Error('Request timeout. Please check your connection and try again.');
        }

        throw error;
      }
    });
  }

  async getLeaveApplication(id: string): Promise<any> {
    try {
      const response = await fetch(getApiUrl(`${API_CONFIG.ENDPOINTS.LEAVES.LIST}/${id}`), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Get leave error:', error);
      throw error;
    }
  }

  async updateLeaveApplication(id: string, updateData: Partial<LeaveFormData>): Promise<any> {
    try {
      const response = await fetch(getApiUrl(`${API_CONFIG.ENDPOINTS.LEAVES.UPDATE}/${id}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Update leave error:', error);
      throw error;
    }
  }

  async deleteLeaveApplication(id: string): Promise<any> {
    try {
      const response = await fetch(getApiUrl(`${API_CONFIG.ENDPOINTS.LEAVES.DELETE}/${id}`), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Delete leave error:', error);
      throw error;
    }
  }

  // Approve leave application (for teachers)
  async approveLeaveApplication(id: string, comments?: string): Promise<any> {
    try {
      const response = await fetch(getApiUrl(`/teachers/leaves/${id}/approve`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
        body: JSON.stringify({ comments }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Approve leave error:', error);
      throw error;
    }
  }

  // Reject leave application (for teachers)
  async rejectLeaveApplication(id: string, rejectionReason: string): Promise<any> {
    try {
      const response = await fetch(getApiUrl(`/teachers/leaves/${id}/reject`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
        body: JSON.stringify({ rejectionReason }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Reject leave error:', error);
      throw error;
    }
  }

  // Get teacher dashboard statistics
  async getTeacherDashboardStats(): Promise<any> {
    try {
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.TEACHER.DASHBOARD), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Get teacher dashboard stats error:', error);
      throw error;
    }
  }

  // Get all leaves for teacher (history)
  async getTeacherLeaves(params?: { status?: string, page?: number, limit?: number }): Promise<any> {
    try {
      const queryParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            queryParams.append(key, value.toString());
          }
        });
      }

      const url = queryParams.toString()
        ? `${getApiUrl(API_CONFIG.ENDPOINTS.TEACHER.LEAVES)}?${queryParams.toString()}`
        : getApiUrl(API_CONFIG.ENDPOINTS.TEACHER.LEAVES);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Get teacher leaves error:', error);
      throw error;
    }
  }

  // Get pending approvals for current user (teachers)
  async getPendingApprovals(): Promise<any> {
    try {
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.TEACHER.PENDING_LEAVES), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Get pending approvals error:', error);
      throw error;
    }
  }
}

export const leaveService = new LeaveService();
export default leaveService;
