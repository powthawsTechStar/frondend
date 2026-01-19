import { QueryClient, type DefaultOptions } from '@tanstack/react-query';
import toast from 'react-hot-toast';

// Default query options
const defaultOptions: DefaultOptions = {
  queries: {
    // Stale time: 5 minutes
    staleTime: 5 * 60 * 1000,
    // Cache time: 10 minutes
    gcTime: 10 * 60 * 1000,
    // Retry failed requests 3 times
    retry: (failureCount, error: any) => {
      // Don't retry on 4xx errors (client errors)
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    // Retry delay with exponential backoff
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    // Refetch on window focus in production
    refetchOnWindowFocus: import.meta.env.PROD,
    // Refetch on reconnect
    refetchOnReconnect: true,
  },
  mutations: {
    // Retry mutations once
    retry: 1,
    // Show error toast on mutation failure
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'An error occurred';
      toast.error(message);
    },
  },
};

// Create query client
export const queryClient = new QueryClient({
  defaultOptions,
});

// Query keys factory for consistent key management
export const queryKeys = {
  // Auth
  auth: {
    all: ['auth'] as const,
    me: ['auth', 'me'] as const,
    profile: ['auth', 'profile'] as const,
  },

  // Leaves
  leaves: {
    all: ['leaves'] as const,
    lists: () => [...queryKeys.leaves.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.leaves.lists(), filters] as const,
    details: () => [...queryKeys.leaves.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.leaves.details(), id] as const,
    stats: () => [...queryKeys.leaves.all, 'stats'] as const,
  },

  // Students
  students: {
    all: ['students'] as const,
    lists: () => [...queryKeys.students.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.students.lists(), filters] as const,
    details: () => [...queryKeys.students.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.students.details(), id] as const,
    profile: (id: string) => [...queryKeys.students.all, 'profile', id] as const,
  },

  // Admin
  admin: {
    all: ['admin'] as const,
    dashboard: () => [...queryKeys.admin.all, 'dashboard'] as const,
    stats: () => [...queryKeys.admin.all, 'stats'] as const,
    pendingLeaves: () => [...queryKeys.admin.all, 'pending-leaves'] as const,
    users: () => [...queryKeys.admin.all, 'users'] as const,
  },

  // Notifications
  notifications: {
    all: ['notifications'] as const,
    unread: () => [...queryKeys.notifications.all, 'unread'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.notifications.all, 'list', filters] as const,
  },
} as const;

// Utility functions for cache management
export const cacheUtils = {
  // Invalidate all queries for a specific entity
  invalidateEntity: (entity: keyof typeof queryKeys) => {
    return queryClient.invalidateQueries({ queryKey: queryKeys[entity].all });
  },

  // Remove all queries for a specific entity
  removeEntity: (entity: keyof typeof queryKeys) => {
    return queryClient.removeQueries({ queryKey: queryKeys[entity].all });
  },

  // Prefetch a query
  prefetch: async (queryKey: any[], queryFn: () => Promise<any>) => {
    return queryClient.prefetchQuery({
      queryKey,
      queryFn,
    });
  },

  // Set query data
  setQueryData: (queryKey: any[], data: any) => {
    return queryClient.setQueryData(queryKey, data);
  },

  // Get query data
  getQueryData: (queryKey: any[]) => {
    return queryClient.getQueryData(queryKey);
  },

  // Clear all cache
  clear: () => {
    return queryClient.clear();
  },
};

// Error handling utilities
export const handleQueryError = (error: any) => {
  console.error('Query error:', error);

  // Handle specific error types
  if (error?.response?.status === 401) {
    // Unauthorized - redirect to login
    window.location.href = '/login';
    return;
  }

  if (error?.response?.status === 403) {
    // Forbidden - show access denied message
    toast.error('Access denied. You do not have permission to perform this action.');
    return;
  }

  if (error?.response?.status >= 500) {
    // Server error
    toast.error('Server error. Please try again later.');
    return;
  }

  // Default error message
  const message = error?.response?.data?.message || error?.message || 'An unexpected error occurred';
  toast.error(message);
};

// Optimistic update utilities
export const optimisticUpdates = {
  // Add item to list
  addToList: <T extends { id: string }>(queryKey: any[], newItem: T) => {
    queryClient.setQueryData(queryKey, (oldData: any) => {
      if (!oldData) return { data: [newItem] };

      return {
        ...oldData,
        data: [newItem, ...(oldData.data || [])],
        total: (oldData.total || 0) + 1,
      };
    });
  },

  // Update item in list
  updateInList: <T extends { id: string }>(queryKey: any[], updatedItem: T) => {
    queryClient.setQueryData(queryKey, (oldData: any) => {
      if (!oldData?.data) return oldData;

      return {
        ...oldData,
        data: oldData.data.map((item: T) =>
          item.id === updatedItem.id ? { ...item, ...updatedItem } : item
        ),
      };
    });
  },

  // Remove item from list
  removeFromList: (queryKey: any[], itemId: string) => {
    queryClient.setQueryData(queryKey, (oldData: any) => {
      if (!oldData?.data) return oldData;

      return {
        ...oldData,
        data: oldData.data.filter((item: any) => (item.id || item._id) !== itemId),
        total: Math.max((oldData.total || 0) - 1, 0),
      };
    });
  },
};
