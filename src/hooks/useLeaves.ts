import { useQuery, useMutation, useQueryClient, type UseQueryOptions, type UseMutationOptions } from '@tanstack/react-query';
import leaveService, { type LeaveFormData, type LeaveDocument, type LeaveResponse } from '../services/leaveService';
import { toast } from 'react-hot-toast';

// Types
export interface LeaveFilters {
  page?: number;
  limit?: number;
  status?: string;
  leaveType?: string;
  sortBy?: string;
}

// Hook for fetching all leave applications with filters
export const useLeaves = (filters: LeaveFilters = {}, options?: Partial<UseQueryOptions<any, Error>>) => {
  return useQuery({
    queryKey: ['leaves', filters],
    queryFn: () => leaveService.getLeaveApplications(filters),
    ...options
  });
};

// Hook for fetching a single leave application
export const useLeave = (id: string, options?: Partial<UseQueryOptions<any, Error>>) => {
  return useQuery({
    queryKey: ['leave', id],
    queryFn: () => leaveService.getLeaveApplication(id),
    enabled: !!id,
    ...options
  });
};

// Hook for submitting a leave application
export const useSubmitLeave = (options?: Partial<UseMutationOptions<LeaveResponse, Error, { formData: LeaveFormData; documents?: File[] }>>) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ formData, documents }) => {
      // Map File[] to LeaveDocument[] if needed
      const mappedDocuments: LeaveDocument[] = (documents || []).map((file, index) => ({
        id: index,
        file: file,
        name: file.name,
        size: file.size,
        type: file.type
      }));
      return leaveService.submitLeaveApplication(formData, mappedDocuments);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      toast.success('Leave application submitted successfully');
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, { formData: {} as any, documents: [] }, undefined);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to submit leave application');
      if (options?.onError) {
        (options.onError as any)(error, { formData: {} as any, documents: [] }, undefined);
      }
    },
    ...options
  });
};

// Hook for updating a leave application
export const useUpdateLeave = (options?: Partial<UseMutationOptions<any, Error, { id: string; data: Partial<LeaveFormData> }>>) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => leaveService.updateLeaveApplication(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      toast.success('Leave application updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update leave application');
    },
    ...options
  });
};

// Hook for deleting a leave application
export const useDeleteLeave = (options?: Partial<UseMutationOptions<any, Error, string>>) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => leaveService.deleteLeaveApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      toast.success('Leave application deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete leave application');
    },
    ...options
  });
};

// Hook for approving/rejecting leave (for teachers)
export const useUpdateLeaveStatus = (options?: Partial<UseMutationOptions<any, Error, { id: string; status: 'approved' | 'rejected'; reason?: string }>>) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, reason }) => {
      if (status === 'approved') {
        return leaveService.approveLeaveApplication(id, reason);
      } else {
        return leaveService.rejectLeaveApplication(id, reason || 'No reason provided');
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      toast.success(`Leave application ${variables.status} successfully`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update leave status');
    },
    ...options
  });
};

// Teacher dashboard stats hook
export const useTeacherStats = (options?: Partial<UseQueryOptions<any, Error>>) => {
  return useQuery({
    queryKey: ['teacher-stats'],
    queryFn: () => leaveService.getTeacherDashboardStats(),
    ...options
  });
};
