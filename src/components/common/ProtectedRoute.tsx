import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles 
}) => {
  const { user, isAuthenticated, loading } = useAuth();
  
  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  
  // Check if user role is allowed
  if (!allowedRoles.includes(user.role)) {
    // Redirect based on role
    const redirectPaths = {
      student: '/student/dashboard',
      teacher: '/teacher/dashboard',
      hod: '/hod/dashboard',
      admin: '/admin/dashboard',
      principal: '/principal/dashboard',
      headmaster: '/headmaster/dashboard'
    };
    
    const redirectPath = redirectPaths[user.role as keyof typeof redirectPaths] || '/login';
    return <Navigate to={redirectPath} replace />;
  }
  
  // Render children if authenticated and authorized
  return <>{children}</>;
};

export default ProtectedRoute;