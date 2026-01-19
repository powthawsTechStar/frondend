/// <reference types="vite/client" />
import axios from 'axios';
import { getAuthToken } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

// Create axios instance for Excel teacher operations
const excelTeacherApi = axios.create({
  baseURL: `${API_BASE_URL}/admin/teacher-excel`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
excelTeacherApi.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
excelTeacherApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Excel Teacher API Error:', error);
    throw error;
  }
);

// Types
export interface ExportOptions {
  includeInactive?: boolean;
  teacherType?: 'all' | 'school' | 'college';
  includeAssignments?: boolean;
  includeWorkload?: boolean;
  format?: 'xlsx' | 'csv';
}

export interface ImportOptions {
  updateExisting?: boolean;
  defaultPassword?: string;
  sheetName?: string;
  skipValidation?: boolean;
}

export interface ValidationResult {
  total: number;
  successful: Array<{
    row: number;
    action: string;
    teacher?: any;
    data?: any;
  }>;
  errors: Array<{
    row: number;
    data: any;
    errors: string[];
  }>;
  duplicates: Array<{
    row: number;
    data: any;
    existingTeacher: {
      id: string;
      name: string;
      email: string;
    };
  }>;
  warnings: Array<{
    row: number;
    data: any;
    warnings: string[];
  }>;
}

export interface ImportResult extends ValidationResult {
  // Import result extends validation result
}

export interface ImportSummary {
  totalRows: number;
  successfulRows?: number;
  validRows?: number;
  errorRows: number;
  duplicateRows: number;
  warningRows: number;
}

// API Functions

/**
 * Export teachers to Excel/CSV
 */
export const exportTeachers = async (options: ExportOptions = {}) => {
  try {
    const params = new URLSearchParams();

    if (options.includeInactive !== undefined) {
      params.append('includeInactive', options.includeInactive.toString());
    }
    if (options.teacherType) {
      params.append('teacherType', options.teacherType);
    }
    if (options.includeAssignments !== undefined) {
      params.append('includeAssignments', options.includeAssignments.toString());
    }
    if (options.includeWorkload !== undefined) {
      params.append('includeWorkload', options.includeWorkload.toString());
    }
    if (options.format) {
      params.append('format', options.format);
    }

    const response = await excelTeacherApi.get(`/export?${params.toString()}`, {
      responseType: 'blob'
    });

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;

    const format = options.format || 'xlsx';
    const filename = `teachers-export-${new Date().toISOString().split('T')[0]}.${format}`;
    link.setAttribute('download', filename);

    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return {
      status: 'success',
      message: 'Export completed successfully'
    };
  } catch (error: any) {
    console.error('Error exporting teachers:', error);
    throw new Error(error.response?.data?.message || 'Failed to export teachers');
  }
};

/**
 * Download Excel import template
 */
export const downloadTemplate = async () => {
  try {
    const response = await excelTeacherApi.get('/template', {
      responseType: 'blob'
    });

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'teacher-import-template.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return {
      status: 'success',
      message: 'Template downloaded successfully'
    };
  } catch (error: any) {
    console.error('Error downloading template:', error);
    throw new Error(error.response?.data?.message || 'Failed to download template');
  }
};

/**
 * Validate Excel file before import
 */
export const validateImport = async (file: File, options: ImportOptions = {}) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    if (options.updateExisting !== undefined) {
      formData.append('updateExisting', options.updateExisting.toString());
    }
    if (options.defaultPassword) {
      formData.append('defaultPassword', options.defaultPassword);
    }
    if (options.sheetName) {
      formData.append('sheetName', options.sheetName);
    }

    const response = await excelTeacherApi.post('/validate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error validating import:', error);
    throw new Error(error.response?.data?.message || 'Failed to validate import file');
  }
};

/**
 * Import teachers from Excel file
 */
export const importTeachers = async (file: File, options: ImportOptions = {}) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    if (options.updateExisting !== undefined) {
      formData.append('updateExisting', options.updateExisting.toString());
    }
    if (options.defaultPassword) {
      formData.append('defaultPassword', options.defaultPassword);
    }
    if (options.sheetName) {
      formData.append('sheetName', options.sheetName);
    }
    if (options.skipValidation !== undefined) {
      formData.append('skipValidation', options.skipValidation.toString());
    }

    const response = await excelTeacherApi.post('/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return {
      status: 'success',
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('Error importing teachers:', error);
    throw new Error(error.response?.data?.message || 'Failed to import teachers');
  }
};

/**
 * Export teacher assignment report
 */
export const exportAssignmentReport = async (options: {
  teacherType?: 'all' | 'school' | 'college';
  includeStudentCounts?: boolean;
  format?: 'xlsx' | 'csv';
} = {}) => {
  try {
    const params = new URLSearchParams();

    if (options.teacherType) {
      params.append('teacherType', options.teacherType);
    }
    if (options.includeStudentCounts !== undefined) {
      params.append('includeStudentCounts', options.includeStudentCounts.toString());
    }
    if (options.format) {
      params.append('format', options.format);
    }

    const response = await excelTeacherApi.get(`/assignment-report?${params.toString()}`, {
      responseType: 'blob'
    });

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;

    const format = options.format || 'xlsx';
    const filename = `teacher-assignments-${new Date().toISOString().split('T')[0]}.${format}`;
    link.setAttribute('download', filename);

    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return {
      status: 'success',
      message: 'Assignment report exported successfully'
    };
  } catch (error: any) {
    console.error('Error exporting assignment report:', error);
    throw new Error(error.response?.data?.message || 'Failed to export assignment report');
  }
};

/**
 * Get import history
 */
export const getImportHistory = async () => {
  try {
    const response = await excelTeacherApi.get('/history');
    return {
      status: 'success',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('Error fetching import history:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch import history');
  }
};

/**
 * Validate file format and size
 */
export const validateFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: 'File size must be less than 10MB'
    };
  }

  // Check file type
  const allowedTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-excel', // .xls
    'text/csv', // .csv
    'application/csv'
  ];

  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: 'Only Excel (.xlsx, .xls) and CSV files are allowed'
    };
  }

  return { isValid: true };
};

/**
 * Parse validation/import results for display
 */
export const parseResults = (results: ValidationResult | ImportResult) => {
  const summary: ImportSummary = {
    totalRows: results.total,
    successfulRows: results.successful.length,
    errorRows: results.errors.length,
    duplicateRows: results.duplicates.length,
    warningRows: results.warnings.length
  };

  const hasErrors = results.errors.length > 0;
  const hasDuplicates = results.duplicates.length > 0;
  const hasWarnings = results.warnings.length > 0;

  return {
    summary,
    hasErrors,
    hasDuplicates,
    hasWarnings,
    canProceed: !hasErrors,
    results
  };
};

export default {
  exportTeachers,
  downloadTemplate,
  validateImport,
  importTeachers,
  exportAssignmentReport,
  getImportHistory,
  validateFile,
  parseResults
};
