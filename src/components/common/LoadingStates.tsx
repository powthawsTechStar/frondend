import React from 'react';
import { Loader2 } from 'lucide-react';

// Base skeleton component
const Skeleton: React.FC<{ 
  className?: string; 
  animate?: boolean;
  variant?: 'text' | 'circular' | 'rectangular';
}> = ({ 
  className = '', 
  animate = true,
  variant = 'rectangular'
}) => {
  const baseClasses = 'bg-gray-200';
  const animateClasses = animate ? 'animate-pulse' : '';
  
  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded'
  };
  
  return (
    <div 
      className={`${baseClasses} ${animateClasses} ${variantClasses[variant]} ${className}`}
    />
  );
};

// Loading spinner component
export const LoadingSpinner: React.FC<{
  size?: number;
  className?: string;
  text?: string;
}> = ({ size = 24, className = '', text }) => (
  <div className={`flex items-center justify-center ${className}`}>
    <Loader2 size={size} className="animate-spin text-blue-600" />
    {text && <span className="ml-2 text-gray-600">{text}</span>}
  </div>
);

// Full page loading
export const PageLoading: React.FC<{ text?: string }> = ({ text = 'Loading...' }) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <LoadingSpinner size={48} />
      <p className="mt-4 text-gray-600 text-lg">{text}</p>
    </div>
  </div>
);

// Card loading skeleton
export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 1 }) => (
  <>
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="bg-white rounded-lg shadow p-6 space-y-4">
        <div className="flex items-center space-x-4">
          <Skeleton variant="circular" className="w-12 h-12" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-4/6" />
        </div>
        <div className="flex justify-between">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-16" />
        </div>
      </div>
    ))}
  </>
);

// Table loading skeleton
export const TableSkeleton: React.FC<{ 
  rows?: number; 
  columns?: number;
}> = ({ rows = 5, columns = 4 }) => (
  <div className="bg-white rounded-lg shadow overflow-hidden">
    {/* Header */}
    <div className="bg-gray-50 px-6 py-3 border-b">
      <div className="flex space-x-4">
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-4 w-24" />
        ))}
      </div>
    </div>
    
    {/* Rows */}
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div key={rowIndex} className="px-6 py-4 border-b border-gray-100">
        <div className="flex space-x-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-4 w-24" />
          ))}
        </div>
      </div>
    ))}
  </div>
);

// Dashboard stats skeleton
export const StatsSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton variant="circular" className="w-12 h-12" />
        </div>
        <div className="mt-4">
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    ))}
  </div>
);

// Form loading skeleton
export const FormSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow p-6 space-y-6">
    <Skeleton className="h-6 w-48" />
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
    
    <div className="space-y-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-24 w-full" />
    </div>
    
    <div className="flex justify-end space-x-4">
      <Skeleton className="h-10 w-20" />
      <Skeleton className="h-10 w-24" />
    </div>
  </div>
);

// List loading skeleton
export const ListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center space-x-4">
          <Skeleton variant="circular" className="w-10 h-10" />
          <div className="flex-1 space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-3 w-2/3" />
            <div className="flex space-x-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Profile loading skeleton
export const ProfileSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center space-x-6 mb-6">
      <Skeleton variant="circular" className="w-24 h-24" />
      <div className="space-y-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-full" />
        </div>
      ))}
    </div>
  </div>
);

// Chart loading skeleton
export const ChartSkeleton: React.FC<{ height?: string }> = ({ height = 'h-64' }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex justify-between items-center mb-4">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-8 w-24" />
    </div>
    <Skeleton className={`w-full ${height}`} />
  </div>
);

// Button loading state
export const ButtonLoading: React.FC<{
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
}> = ({ children, loading = false, disabled = false, className = '', onClick }) => (
  <button
    onClick={onClick}
    disabled={disabled || loading}
    className={`relative ${className} ${(disabled || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    {loading && (
      <div className="absolute inset-0 flex items-center justify-center">
        <Loader2 size={16} className="animate-spin" />
      </div>
    )}
    <span className={loading ? 'opacity-0' : 'opacity-100'}>
      {children}
    </span>
  </button>
);

// Inline loading for small components
export const InlineLoading: React.FC<{ 
  text?: string; 
  size?: number;
}> = ({ text = 'Loading...', size = 16 }) => (
  <div className="flex items-center space-x-2 text-gray-600">
    <Loader2 size={size} className="animate-spin" />
    <span className="text-sm">{text}</span>
  </div>
);

export default {
  Skeleton,
  LoadingSpinner,
  PageLoading,
  CardSkeleton,
  TableSkeleton,
  StatsSkeleton,
  FormSkeleton,
  ListSkeleton,
  ProfileSkeleton,
  ChartSkeleton,
  ButtonLoading,
  InlineLoading,
};
