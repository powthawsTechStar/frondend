import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ChartBarIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  MinusIcon,
  ClockIcon,
  UserGroupIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { analyticsApiService, analyticsUtils } from '../../services/analyticsApi';
import type { AnalyticsOverview } from '../../services/analyticsApi';

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    percentage: number;
    period: string;
  };
  icon: React.ComponentType<any>;
  color: string;
  loading?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, trend, icon: Icon, color, loading }) => {
  const getTrendIcon = () => {
    switch (trend?.direction) {
      case 'up':
        return <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />;
      case 'down':
        return <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />;
      default:
        return <MinusIcon className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTrendColor = () => {
    switch (trend?.direction) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="flex items-center">
            <div className={`p-2 rounded-lg bg-${color}-100`}>
              <div className="h-6 w-6 bg-gray-300 rounded"></div>
            </div>
            <div className="ml-4 flex-1">
              <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
              <div className="h-6 bg-gray-300 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow p-6"
    >
      <div className="flex items-center">
        <div className={`p-2 rounded-lg bg-${color}-100`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">
            {typeof value === 'number' ? analyticsUtils.formatNumber(value) : value}
          </p>
          {trend && (
            <div className="flex items-center mt-1">
              {getTrendIcon()}
              <span className={`ml-1 text-sm ${getTrendColor()}`}>
                {analyticsUtils.formatPercentage(trend.percentage)} {trend.period}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const AnalyticsDashboard: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('last30days');

  useEffect(() => {
    fetchDashboardData();
  }, [selectedPeriod]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [overviewResponse, insightsResponse] = await Promise.all([
        analyticsApiService.getOverview(),
        analyticsApiService.getInsights()
      ]);

      setOverview(overviewResponse.data.overview);
      setInsights(insightsResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const generateAnalytics = async (type: string) => {
    try {
      const dateRange = analyticsUtils.generateDateRange(selectedPeriod);
      await analyticsApiService.generateAnalytics({
        type: type as any,
        period: 'custom',
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });

      // Refresh data after generation
      setTimeout(() => {
        fetchDashboardData();
      }, 2000);
    } catch (error) {
      console.error('Error generating analytics:', error);
    }
  };

  const getInsightIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      case 'medium':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      default:
        return <ExclamationTriangleIcon className="h-5 w-5 text-blue-500" />;
    }
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error}</div>
        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">Monitor your institution's performance and insights</p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center space-x-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
            <option value="thisYear">This Year</option>
          </select>

          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Real-time Metrics */}
      {overview?.realTimeMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Today's Leave Requests"
            value={overview.realTimeMetrics.leaves.today}
            icon={DocumentTextIcon}
            color="blue"
            loading={loading}
          />
          <MetricCard
            title="This Week's Requests"
            value={overview.realTimeMetrics.leaves.thisWeek}
            icon={ClockIcon}
            color="green"
            loading={loading}
          />
          <MetricCard
            title="Active Users"
            value={overview.realTimeMetrics.users.active}
            icon={UserGroupIcon}
            color="purple"
            loading={loading}
          />
          <MetricCard
            title="User Activity Rate"
            value={`${overview.realTimeMetrics.users.activeRate.toFixed(1)}%`}
            icon={AcademicCapIcon}
            color="orange"
            loading={loading}
          />
        </div>
      )}

      {/* Analytics Summary */}
      {overview?.leaveAnalytics && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Leave Analytics Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {overview.leaveAnalytics.leaveMetrics?.totalRequests || 0}
              </div>
              <div className="text-sm text-gray-600">Total Requests</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {overview.leaveAnalytics.leaveMetrics?.approvedRequests || 0}
              </div>
              <div className="text-sm text-gray-600">Approved</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {overview.leaveAnalytics.leaveMetrics?.pendingRequests || 0}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {overview.leaveAnalytics.leaveMetrics?.rejectedRequests || 0}
              </div>
              <div className="text-sm text-gray-600">Rejected</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Insights */}
      {insights && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>

          {insights.summary.total === 0 ? (
            <p className="text-gray-500">No insights available. Generate analytics to see insights.</p>
          ) : (
            <div className="space-y-4">
              {/* Critical and High Priority Insights */}
              {[...insights.critical, ...insights.high].slice(0, 5).map((insight: any, index: number) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  {getInsightIcon(insight.severity)}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{insight.title}</h4>
                    <p className="text-sm text-gray-600">{insight.description}</p>
                    {insight.actionRequired && (
                      <span className="inline-block mt-1 px-2 py-1 text-xs bg-red-100 text-red-800 rounded">
                        Action Required
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => generateAnalytics('leave_analytics')}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ChartBarIcon className="h-5 w-5 text-gray-600 mr-2" />
            <span className="text-sm font-medium text-gray-700">Generate Leave Analytics</span>
          </button>

          <button
            onClick={() => generateAnalytics('user_analytics')}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <UserGroupIcon className="h-5 w-5 text-gray-600 mr-2" />
            <span className="text-sm font-medium text-gray-700">Generate User Analytics</span>
          </button>

          <button
            onClick={() => generateAnalytics('attendance_analytics')}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <AcademicCapIcon className="h-5 w-5 text-gray-600 mr-2" />
            <span className="text-sm font-medium text-gray-700">Generate Attendance Analytics</span>
          </button>

          <button
            onClick={() => generateAnalytics('performance_analytics')}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <DocumentTextIcon className="h-5 w-5 text-gray-600 mr-2" />
            <span className="text-sm font-medium text-gray-700">Generate Performance Analytics</span>
          </button>
        </div>
      </motion.div>

      {/* Last Updated */}
      {overview?.lastUpdated && (
        <div className="text-center text-sm text-gray-500">
          Last updated: {new Date(overview.lastUpdated).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
