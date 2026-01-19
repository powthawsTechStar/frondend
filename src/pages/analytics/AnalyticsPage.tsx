import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChartBarIcon,
  DocumentTextIcon,
  Squares2X2Icon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';
import AnalyticsDashboard from '../../components/analytics/AnalyticsDashboard';
import ReportsManager from '../../components/analytics/ReportsManager';

interface TabProps {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  component: React.ComponentType<any>;
}

const AnalyticsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const tabs: TabProps[] = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: ChartBarIcon,
      component: AnalyticsDashboard
    },
    {
      id: 'reports',
      name: 'Reports',
      icon: DocumentTextIcon,
      component: ReportsManager
    },
    {
      id: 'custom-dashboards',
      name: 'Custom Dashboards',
      icon: Squares2X2Icon,
      component: () => <div className="text-center py-12 text-gray-500">Custom Dashboards - Coming Soon</div>
    },
    {
      id: 'settings',
      name: 'Settings',
      icon: Cog6ToothIcon,
      component: () => <div className="text-center py-12 text-gray-500">Analytics Settings - Coming Soon</div>
    }
  ];

  const activeTabData = tabs.find(tab => tab.id === activeTab);
  const ActiveComponent = activeTabData?.component || AnalyticsDashboard;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
              <p className="text-gray-600">Comprehensive insights and reporting for your institution</p>
            </div>
            
            {/* Quick Stats */}
            <div className="hidden md:flex space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">24</div>
                <div className="text-xs text-gray-500">Reports Generated</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">98.5%</div>
                <div className="text-xs text-gray-500">Data Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">15</div>
                <div className="text-xs text-gray-500">Active Dashboards</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <ActiveComponent />
        </motion.div>
      </div>

      {/* Feature Highlights */}
      {activeTab === 'dashboard' && (
        <div className="bg-white border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Powerful Analytics Features</h2>
              <p className="text-gray-600 mt-2">Everything you need to understand your institution's performance</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-center"
              >
                <div className="bg-blue-100 rounded-lg p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                  <ChartBarIcon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Real-time Analytics</h3>
                <p className="text-gray-600">
                  Monitor your institution's performance with live data updates and instant insights.
                </p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center"
              >
                <div className="bg-green-100 rounded-lg p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                  <DocumentTextIcon className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Automated Reports</h3>
                <p className="text-gray-600">
                  Generate comprehensive reports automatically with customizable templates and scheduling.
                </p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-center"
              >
                <div className="bg-purple-100 rounded-lg p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                  <Squares2X2Icon className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Custom Dashboards</h3>
                <p className="text-gray-600">
                  Create personalized dashboards with drag-and-drop widgets tailored to your needs.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Insights */}
      {activeTab === 'reports' && (
        <div className="bg-gray-50 border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Types Available</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Leave Reports</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Comprehensive analysis of leave patterns, approval rates, and trends.
                  </p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li>• Leave type breakdown</li>
                    <li>• Department-wise analysis</li>
                    <li>• Approval time metrics</li>
                    <li>• Seasonal trends</li>
                  </ul>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">User Activity Reports</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Track user engagement, login patterns, and system usage.
                  </p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li>• Login frequency analysis</li>
                    <li>• Role-based activity</li>
                    <li>• Feature usage statistics</li>
                    <li>• User growth metrics</li>
                  </ul>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Performance Reports</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Monitor system performance and operational efficiency.
                  </p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li>• Response time analysis</li>
                    <li>• Process efficiency metrics</li>
                    <li>• Error rate tracking</li>
                    <li>• SLA compliance</li>
                  </ul>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Attendance Reports</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Analyze attendance patterns and identify trends.
                  </p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li>• Daily attendance rates</li>
                    <li>• Absence pattern analysis</li>
                    <li>• Department comparisons</li>
                    <li>• Seasonal variations</li>
                  </ul>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Financial Reports</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Track subscription revenue and payment analytics.
                  </p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li>• Revenue trends</li>
                    <li>• Payment success rates</li>
                    <li>• Subscription analytics</li>
                    <li>• Cost analysis</li>
                  </ul>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Custom Reports</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Create tailored reports for specific requirements.
                  </p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li>• Flexible data sources</li>
                    <li>• Custom filters</li>
                    <li>• Multiple formats</li>
                    <li>• Scheduled generation</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
