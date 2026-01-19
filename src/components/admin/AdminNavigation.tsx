import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Users,
  Building,
  PieChart,
  Settings,
  Bell,
  UserCheck,
  TrendingUp,
  UserPlus
} from 'lucide-react';

interface NavigationItem {
  path: string;
  label: string;
  icon: React.ReactNode;
  description?: string;
  isHighlighted?: boolean;
}

const AdminNavigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems: NavigationItem[] = [
    {
      path: '/admin',
      label: 'Dashboard',
      icon: <Home size={20} />,
      description: 'Overview and quick actions'
    },
    // Institution Management Section (Highlighted)
    {
      path: '/admin/institutions',
      label: 'Institution Management',
      icon: <Building size={20} />,
      description: 'Create and manage educational institutions',
      isHighlighted: true
    },
    {
      path: '/admin/institution-analytics',
      label: 'Institution Analytics',
      icon: <PieChart size={20} />,
      description: 'Comprehensive institution insights and metrics',
      isHighlighted: true
    },
    // User Management Section
    {
      path: '/admin/users',
      label: 'Manage Users',
      icon: <Users size={20} />,
      description: 'User management and permissions'
    },
    {
      path: '/register',
      label: 'Register Users',
      icon: <UserPlus size={20} />,
      description: 'Add new users to the system'
    },
    // Other Admin Functions
    {
      path: '/admin/notifications',
      label: 'Notifications',
      icon: <Bell size={20} />,
      description: 'Notification management'
    },
    {
      path: '/admin/teacher-management',
      label: 'Teacher Management',
      icon: <UserCheck size={20} />,
      description: 'Teacher administration'
    },
    {
      path: '/admin/teacher-analytics',
      label: 'Teacher Analytics',
      icon: <TrendingUp size={20} />,
      description: 'Teacher performance metrics'
    },
    {
      path: '/admin/hod-management',
      label: 'HOD Management',
      icon: <UserCheck size={20} />,
      description: 'Manage Heads of Department'
    }
  ];

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav className="bg-gray-900 border-r border-gray-800 w-64 min-h-screen p-4" role="navigation" aria-label="Admin navigation">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-2">Admin Panel</h2>
        <p className="text-gray-400 text-sm">Institution Management System</p>
      </div>

      <div className="space-y-2" role="list">
        {navigationItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 relative ${
              isActivePath(item.path)
                ? 'bg-blue-600 text-white shadow-lg'
                : item.isHighlighted
                ? 'text-gray-300 hover:bg-gradient-to-r hover:from-blue-900 hover:to-purple-900 hover:text-white border border-blue-600/30'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            }`}
            aria-current={isActivePath(item.path) ? 'page' : undefined}
            aria-label={`Navigate to ${item.label}${item.description ? `: ${item.description}` : ''}`}
            role="listitem"
          >
            {item.isHighlighted && !isActivePath(item.path) && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            )}
            <span className={`mr-3 transition-colors ${
              isActivePath(item.path)
                ? 'text-white'
                : item.isHighlighted
                ? 'text-blue-400'
                : 'text-gray-400'
            }`} aria-hidden="true">
              {item.icon}
            </span>
            <div className="flex-1">
              <div className={`font-medium ${item.isHighlighted ? 'text-blue-300' : ''}`}>
                {item.label}
                {item.isHighlighted && (
                  <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">
                    Featured
                  </span>
                )}
              </div>
              {item.description && (
                <div className={`text-xs mt-1 ${
                  isActivePath(item.path)
                    ? 'text-blue-100 opacity-75'
                    : item.isHighlighted
                    ? 'text-blue-200 opacity-90'
                    : 'text-gray-500 opacity-75'
                }`}>
                  {item.description}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="mt-8 pt-8 border-t border-gray-800">
        <div className="space-y-2">
          <button
            className="w-full flex items-center px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Open system settings"
          >
            <Settings size={20} className="mr-3" aria-hidden="true" />
            <span>System Settings</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavigation;
