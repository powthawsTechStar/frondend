import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle } from 'lucide-react';

interface HodPermissionGuardProps {
  children: React.ReactNode;
  requiredPermission: keyof HodPermissions;
  fallback?: React.ReactNode;
}

interface HodPermissions {
  canApproveLeaves: boolean;
  canManageTeachers: boolean;
  canViewDepartmentAnalytics: boolean;
  canManageStudents: boolean;
  canCreateAnnouncements: boolean;
}

const HodPermissionGuard: React.FC<HodPermissionGuardProps> = ({
  children,
  requiredPermission,
  fallback
}) => {
  const { user } = useAuth();

  // Check if user is HOD and has the required permission
  const hasPermission = user?.role === 'hod' && 
    user?.hodPermissions?.[requiredPermission] === true;

  if (!hasPermission) {
    return fallback || (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-yellow-800 mb-2">
          Access Restricted
        </h3>
        <p className="text-yellow-700">
          You don't have permission to access this feature. 
          Contact your administrator if you believe this is an error.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

export default HodPermissionGuard;
export type { HodPermissions };
