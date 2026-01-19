import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Building, 
  BarChart3, 
  ArrowRight, 
  TrendingUp, 
  Users, 
  Settings,
  Database,
  Activity,
  PieChart,
  FileText
} from 'lucide-react';

interface QuickAccessItem {
  title: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  color: string;
  stats?: {
    label: string;
    value: string;
  };
  features: string[];
}

const InstitutionQuickAccess: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const quickAccessItems: QuickAccessItem[] = [
    {
      title: 'Institution Management',
      description: 'Create, manage, and configure educational institutions',
      path: '/admin/institutions',
      icon: <Building className="w-6 h-6" />,
      color: 'from-blue-600 to-blue-700',
      stats: {
        label: 'Active Institutions',
        value: '24'
      },
      features: [
        'Create New Institutions',
        'Manage Institution Settings',
        'User Access Control',
        'Institution Status Management'
      ]
    },
    {
      title: 'Institution Analytics',
      description: 'View comprehensive analytics and performance insights',
      path: '/admin/institution-analytics',
      icon: <BarChart3 className="w-6 h-6" />,
      color: 'from-purple-600 to-purple-700',
      stats: {
        label: 'Total Users',
        value: '12.5K'
      },
      features: [
        'Performance Metrics',
        'User Growth Trends',
        'Institution Comparisons',
        'Detailed Reports'
      ]
    }
  ];

  const isCurrentPage = (path: string) => {
    return location.pathname === path;
  };

  const handleNavigation = (path: string) => {
    if (!isCurrentPage(path)) {
      navigate(path);
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-400" />
            Institution Hub
          </h3>
          <p className="text-gray-400 mt-1">Quick access to institution management tools</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          System Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {quickAccessItems.map((item, index) => (
          <div
            key={index}
            className={`relative group cursor-pointer transition-all duration-300 ${
              isCurrentPage(item.path)
                ? 'ring-2 ring-blue-500 bg-blue-600/10'
                : 'hover:bg-gray-800/50'
            }`}
            onClick={() => handleNavigation(item.path)}
          >
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`bg-gradient-to-r ${item.color} p-3 rounded-lg group-hover:scale-110 transition-transform duration-300`}>
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white group-hover:text-blue-300 transition-colors">
                      {item.title}
                    </h4>
                    {item.stats && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-gray-400">{item.stats.label}:</span>
                        <span className="text-sm font-semibold text-blue-400">{item.stats.value}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className={`transition-all duration-300 ${
                  isCurrentPage(item.path) 
                    ? 'text-blue-400 scale-110' 
                    : 'text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1'
                }`}>
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                {item.description}
              </p>

              {/* Features */}
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-400 mb-2">Key Features:</h5>
                <div className="grid grid-cols-1 gap-1">
                  {item.features.map((feature, featureIndex) => (
                    <div
                      key={featureIndex}
                      className="flex items-center gap-2 text-sm text-gray-300"
                    >
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                      {feature}
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Indicator */}
              {isCurrentPage(item.path) && (
                <div className="absolute top-4 right-4">
                  <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                    Current
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Additional Quick Actions */}
      <div className="mt-6 pt-6 border-t border-gray-700">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin')}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              <Settings className="w-4 h-4" />
              Admin Dashboard
            </button>
            <button
              onClick={() => navigate('/admin/users')}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              <Users className="w-4 h-4" />
              Manage Users
            </button>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Database className="w-4 h-4" />
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstitutionQuickAccess;
