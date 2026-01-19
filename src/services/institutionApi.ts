import api from './apiClient';
import { API_CONFIG } from '../config/api';

// Update the API endpoint configuration
console.log('Institution API endpoint:', API_CONFIG.ENDPOINTS.ADMIN.INSTITUTIONS);

// If needed, you can modify the endpoint here:
// API_CONFIG.ENDPOINTS.ADMIN.INSTITUTIONS = '/admin/institutions';

export interface Institution {
  id: string;
  name: string;
  institutionCode: string;
  type: 'school' | 'college' | 'university';
  address: {
    street?: string;
    city: string;
    state: string;
    zipCode?: string;
    country: string;
  };
  contactInfo: {
    phone?: string;
    email: string;
    website?: string;
  };
  establishedYear?: number;
  status: 'active' | 'inactive';
  statistics: {
    totalStudents: number;
    totalTeachers: number;
    totalStaff: number;
    activeUsers: number;
    lastUpdated: string;
  };
  settings: {
    academicYear: string;
    maxStudents: number;
    maxTeachers: number;
    branding: {
      primaryColor: string;
      secondaryColor: string;
      logo?: string;
      motto?: string;
    };
    features: {
      leaveManagement: boolean;
      attendanceTracking: boolean;
      gradebook: boolean;
      messaging: boolean;
      announcements: boolean;
      parentPortal: boolean;
    };
  };
  subscription: {
    plan: 'free' | 'basic' | 'premium' | 'enterprise';
    startDate: string;
    endDate?: string;
    isActive: boolean;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInstitutionData {
  name: string;
  institutionCode?: string; // Add this field
  type: 'school' | 'college' | 'university';
  address: {
    street?: string;
    city: string;
    state: string;
    zipCode?: string;
    country: string;
  };
  contactInfo: {
    phone?: string;
    email: string;
    website?: string;
  };
  establishedYear?: number;
  status?: 'active' | 'inactive';
  settings?: {
    academicYear?: string;
    maxStudents?: number;
    maxTeachers?: number;
    branding?: {
      primaryColor?: string;
      secondaryColor?: string;
      motto?: string;
    };
    features?: {
      leaveManagement?: boolean;
      attendanceTracking?: boolean;
      gradebook?: boolean;
      messaging?: boolean;
      announcements?: boolean;
      parentPortal?: boolean;
    };
  };
}

export interface InstitutionFilters {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  status?: string;
}

export interface InstitutionResponse {
  status: string;
  results: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  data: {
    institutions: Institution[];
  };
}

export interface InstitutionAnalytics {
  totalInstitutions: number;
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  institutionsByType: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
  institutionsByStatus: Array<{
    status: string;
    count: number;
  }>;
  userGrowth: Array<{
    month: string;
    students: number;
    teachers: number;
    total: number;
  }>;
  topInstitutions: Array<{
    id: string;
    name: string;
    institutionCode: string;
    type: string;
    address: {
      city: string;
      state: string;
    };
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
  }>;
}

// Get all institutions with filters
export const getAllInstitutions = async (filters: InstitutionFilters = {}): Promise<InstitutionResponse> => {
  const params = new URLSearchParams();

  if (filters.page) params.append('page', filters.page.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());
  if (filters.search) params.append('search', filters.search);
  if (filters.type) params.append('type', filters.type);
  if (filters.status) params.append('status', filters.status);

  const response = await api.get(`${API_CONFIG.ENDPOINTS.ADMIN.INSTITUTIONS}?${params.toString()}`);
  return response.data;
};

// Get single institution
export const getInstitution = async (id: string): Promise<{ status: string; data: { institution: Institution } }> => {
  const response = await api.get(`/institutions/${id}`);
  return response.data;
};

// Create new institution
export const createInstitution = async (data: CreateInstitutionData): Promise<{ status: string; data: { institution: Institution } }> => {
  console.log('Creating institution with data:', data);

  // Ensure institutionCode is properly formatted if provided
  if (data.institutionCode) {
    data.institutionCode = data.institutionCode.toUpperCase();

    // Validate the code format
    if (!/^[A-Z0-9]{6,12}$/.test(data.institutionCode)) {
      throw new Error('Institution code must be 6-12 uppercase alphanumeric characters');
    }
  }

  try {
    const response = await api.post(API_CONFIG.ENDPOINTS.ADMIN.INSTITUTIONS, data);
    console.log('Institution creation response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Institution creation error:', error.response?.data || error.message);
    throw error;
  }
};

// Update institution
export const updateInstitution = async (id: string, data: Partial<CreateInstitutionData>): Promise<{ status: string; data: { institution: Institution } }> => {
  const response = await api.patch(`${API_CONFIG.ENDPOINTS.ADMIN.INSTITUTIONS}/${id}`, data);
  return response.data;
};

// Delete institution
export const deleteInstitution = async (id: string): Promise<{ status: string; message: string }> => {
  const response = await api.delete(`${API_CONFIG.ENDPOINTS.ADMIN.INSTITUTIONS}/${id}`);
  return response.data;
};

// Get institution statistics
export const getInstitutionStatistics = async (id: string) => {
  const response = await api.get(`/institutions/${id}/statistics`);
  return response.data;
};

// Get institution users
export const getInstitutionUsers = async (id: string) => {
  const response = await api.get(`/institutions/${id}/users`);
  return response.data;
};

// Get public institutions
export const getPublicInstitutions = async () => {
  const response = await api.get('/institutions/public');
  return response.data;
};

// Get institution analytics (admin only)
export const getInstitutionAnalytics = async (): Promise<{ status: string; data: InstitutionAnalytics }> => {
  const response = await api.get(API_CONFIG.ENDPOINTS.ADMIN.INSTITUTION_ANALYTICS);
  return response.data;
};

export default {
  getAllInstitutions,
  getInstitution,
  createInstitution,
  updateInstitution,
  deleteInstitution,
  getInstitutionStatistics,
  getInstitutionUsers,
  getPublicInstitutions,
  getInstitutionAnalytics,
};
