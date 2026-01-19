import apiClient from './apiClient';
import { API_CONFIG } from '../config/api';

// Types
export interface StudentProfileData {
  name: string;
  email: string;
  phone: string;
  address: string;
  department: string;
  year: number;
  rollNumber: string;
  admissionDate: string;
  attendance: number;
  studentType?: 'school' | 'college';
  class?: string | number;
  section?: string;
}

export interface StudentProfileResponse {
  status: string;
  data: {
    student: StudentProfileData;
    recentLeaves?: any[];
  };
}

export interface UpdateProfileRequest {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  department?: string;
  year?: number;
  class?: string | number;
  section?: string;
}

// Student Profile Service
class StudentProfileService {
  private readonly baseUrl = '/students';

  /**
   * Get current student profile
   */
  async getProfile(): Promise<StudentProfileData> {
    try {
      const response = await apiClient.get<StudentProfileResponse>(`${this.baseUrl}/profile`);
      
      if (response.data.status === 'success' && response.data.data.student) {
        return response.data.data.student;
      }
      
      throw new Error('Invalid response format');
    } catch (error: any) {
      console.error('Error fetching student profile:', error);
      
      if (error.response?.status === 401) {
        throw new Error('Authentication required. Please log in again.');
      }
      
      if (error.response?.status === 404) {
        throw new Error('Student profile not found.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      
      throw new Error('Failed to fetch profile. Please try again.');
    }
  }

  /**
   * Update student profile
   */
  async updateProfile(profileData: UpdateProfileRequest): Promise<StudentProfileData> {
    try {
      // Validate required fields
      if (!profileData.name?.trim()) {
        throw new Error('Name is required');
      }
      
      if (!profileData.email?.trim()) {
        throw new Error('Email is required');
      }

      // Validate email format
      const emailRegex = /^\S+@\S+\.\S+$/;
      if (!emailRegex.test(profileData.email)) {
        throw new Error('Please enter a valid email address');
      }

      // Validate phone if provided
      if (profileData.phone && profileData.phone.trim()) {
        const phoneRegex = /^\+?[\d\s-]{10,}$/;
        if (!phoneRegex.test(profileData.phone)) {
          throw new Error('Please enter a valid phone number');
        }
      }

      // Validate year if provided
      if (profileData.year && (profileData.year < 1 || profileData.year > 4)) {
        throw new Error('Year must be between 1 and 4');
      }

      const response = await apiClient.put<StudentProfileResponse>(
        `${this.baseUrl}/profile`,
        {
          name: profileData.name.trim(),
          email: profileData.email.toLowerCase().trim(),
          phone: profileData.phone?.trim() || '',
          address: profileData.address?.trim() || '',
          department: profileData.department?.trim() || '',
          year: profileData.year,
          class: profileData.class,
          section: profileData.section?.trim() || ''
        }
      );
      
      if (response.data.status === 'success' && response.data.data.student) {
        return response.data.data.student;
      }
      
      throw new Error('Invalid response format');
    } catch (error: any) {
      console.error('Error updating student profile:', error);
      
      if (error.response?.status === 401) {
        throw new Error('Authentication required. Please log in again.');
      }
      
      if (error.response?.status === 400) {
        const message = error.response.data?.message || 'Invalid profile data';
        throw new Error(message);
      }
      
      if (error.response?.status === 404) {
        throw new Error('Student profile not found.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      
      // If it's already an Error object (from validation), re-throw it
      if (error instanceof Error) {
        throw error;
      }
      
      throw new Error('Failed to update profile. Please try again.');
    }
  }

  /**
   * Validate profile data before submission
   */
  validateProfileData(profileData: Partial<UpdateProfileRequest>): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    // Name validation
    if (!profileData.name?.trim()) {
      errors.name = 'Name is required';
    } else if (profileData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    } else if (profileData.name.trim().length > 50) {
      errors.name = 'Name cannot exceed 50 characters';
    }

    // Email validation
    if (!profileData.email?.trim()) {
      errors.email = 'Email is required';
    } else {
      const emailRegex = /^\S+@\S+\.\S+$/;
      if (!emailRegex.test(profileData.email)) {
        errors.email = 'Please enter a valid email address';
      }
    }

    // Phone validation (optional)
    if (profileData.phone && profileData.phone.trim()) {
      const phoneRegex = /^\+?[\d\s-]{10,}$/;
      if (!phoneRegex.test(profileData.phone)) {
        errors.phone = 'Please enter a valid phone number (at least 10 digits)';
      }
    }

    // Year validation (optional)
    if (profileData.year !== undefined && profileData.year !== null) {
      if (profileData.year < 1 || profileData.year > 4) {
        errors.year = 'Year must be between 1 and 4';
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

// Export singleton instance
export const studentProfileService = new StudentProfileService();
export default studentProfileService;
