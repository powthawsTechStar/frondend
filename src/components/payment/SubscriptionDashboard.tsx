import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCardIcon,
  UserGroupIcon,
  AcademicCapIcon,
  ServerIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { paymentApiService, paymentUtils } from '../../services/paymentApi';

interface SubscriptionData {
  subscription: {
    plan: string;
    status: string;
    trialEndDate?: string;
    currentPeriodEnd?: string;
  };
  planConfig: {
    name: string;
    price: number;
    features: string[];
  };
}

interface UsageData {
  usage: {
    students: number;
    teachers: number;
    admins: number;
    storageUsedGB: number;
  };
  limits: {
    maxStudents: number;
    maxTeachers: number;
    maxAdmins: number;
    storageGB: number;
  };
  usagePercentages: {
    students: number;
    teachers: number;
    admins: number;
    storage: number;
  };
  plan: string;
}

const SubscriptionDashboard: React.FC = () => {
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData | null>(null);
  const [usageData, setUsageData] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSubscriptionData();
    fetchUsageData();
  }, []);

  const fetchSubscriptionData = async () => {
    try {
      const response = await paymentApiService.getCurrentSubscription();
      setSubscriptionData(response.data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      setError('Failed to load subscription data');
    }
  };

  const fetchUsageData = async () => {
    try {
      const response = await paymentApiService.getSubscriptionUsage();
      setUsageData(response.data);
    } catch (error) {
      console.error('Error fetching usage:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      active: 'text-green-600 bg-green-100',
      trialing: 'text-blue-600 bg-blue-100',
      past_due: 'text-yellow-600 bg-yellow-100',
      cancelled: 'text-red-600 bg-red-100',
      inactive: 'text-gray-600 bg-gray-100'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const formatLimit = (value: number, unit: string) => {
    if (value === -1) return 'Unlimited';
    return `${value.toLocaleString()} ${unit}`;
  };

  const getDaysRemaining = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !subscriptionData) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error || 'No subscription data found'}</div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const { subscription, planConfig } = subscriptionData;
  const isTrialing = subscription.status === 'trialing';
  const trialDaysRemaining = isTrialing && subscription.trialEndDate 
    ? getDaysRemaining(subscription.trialEndDate) 
    : 0;

  return (
    <div className="space-y-6">
      {/* Subscription Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Current Subscription</h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(subscription.status)}`}>
            {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-xl font-bold text-gray-900">{planConfig.name}</h4>
            <p className="text-gray-600">
              {paymentUtils.formatCurrency(planConfig.price)}/month
            </p>
          </div>

          {isTrialing && (
            <div className="flex items-center">
              <ClockIcon className="h-5 w-5 text-blue-500 mr-2" />
              <div>
                <p className="text-sm font-medium text-gray-900">Trial Period</p>
                <p className="text-sm text-gray-600">
                  {trialDaysRemaining > 0 
                    ? `${trialDaysRemaining} days remaining`
                    : 'Trial expired'
                  }
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center">
            <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
            <div>
              <p className="text-sm font-medium text-gray-900">Next Billing</p>
              <p className="text-sm text-gray-600">
                {subscription.currentPeriodEnd 
                  ? new Date(subscription.currentPeriodEnd).toLocaleDateString()
                  : 'N/A'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Trial Warning */}
        {isTrialing && trialDaysRemaining <= 7 && trialDaysRemaining > 0 && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-yellow-800">
                  Trial ending soon
                </p>
                <p className="text-sm text-yellow-700">
                  Your trial will end in {trialDaysRemaining} days. Upgrade now to continue using all features.
                </p>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Usage Statistics */}
      {usageData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Usage Statistics</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Students Usage */}
            <div className="space-y-3">
              <div className="flex items-center">
                <AcademicCapIcon className="h-5 w-5 text-blue-500 mr-2" />
                <span className="text-sm font-medium text-gray-900">Students</span>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>{usageData.usage.students}</span>
                  <span>{formatLimit(usageData.limits.maxStudents, '')}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${getUsageColor(usageData.usagePercentages.students)}`}
                    style={{ width: `${Math.min(100, usageData.usagePercentages.students)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {usageData.usagePercentages.students.toFixed(1)}% used
                </p>
              </div>
            </div>

            {/* Teachers Usage */}
            <div className="space-y-3">
              <div className="flex items-center">
                <UserGroupIcon className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-sm font-medium text-gray-900">Teachers</span>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>{usageData.usage.teachers}</span>
                  <span>{formatLimit(usageData.limits.maxTeachers, '')}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${getUsageColor(usageData.usagePercentages.teachers)}`}
                    style={{ width: `${Math.min(100, usageData.usagePercentages.teachers)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {usageData.usagePercentages.teachers.toFixed(1)}% used
                </p>
              </div>
            </div>

            {/* Admins Usage */}
            <div className="space-y-3">
              <div className="flex items-center">
                <CreditCardIcon className="h-5 w-5 text-purple-500 mr-2" />
                <span className="text-sm font-medium text-gray-900">Admins</span>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>{usageData.usage.admins}</span>
                  <span>{formatLimit(usageData.limits.maxAdmins, '')}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${getUsageColor(usageData.usagePercentages.admins)}`}
                    style={{ width: `${Math.min(100, usageData.usagePercentages.admins)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {usageData.usagePercentages.admins.toFixed(1)}% used
                </p>
              </div>
            </div>

            {/* Storage Usage */}
            <div className="space-y-3">
              <div className="flex items-center">
                <ServerIcon className="h-5 w-5 text-orange-500 mr-2" />
                <span className="text-sm font-medium text-gray-900">Storage</span>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>{usageData.usage.storageUsedGB.toFixed(1)} GB</span>
                  <span>{formatLimit(usageData.limits.storageGB, 'GB')}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${getUsageColor(usageData.usagePercentages.storage)}`}
                    style={{ width: `${Math.min(100, usageData.usagePercentages.storage)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {usageData.usagePercentages.storage.toFixed(1)}% used
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Plan Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-lg shadow p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {planConfig.features.map((feature, index) => (
            <div key={index} className="flex items-center">
              <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
              <span className="text-sm text-gray-700">{feature}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-wrap gap-4"
      >
        <button className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          Upgrade Plan
        </button>
        <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
          View Billing History
        </button>
        <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
          Manage Payment Methods
        </button>
      </motion.div>
    </div>
  );
};

export default SubscriptionDashboard;
