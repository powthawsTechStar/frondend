import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckIcon } from '@heroicons/react/24/outline';
import { paymentApiService, paymentUtils } from '../../services/paymentApi';

interface Plan {
  id: string;
  name: string;
  price: number;
  limits: {
    maxStudents: number;
    maxTeachers: number;
    maxAdmins: number;
    storageGB: number;
  };
  features: string[];
  billingCycles: string[];
}

interface SubscriptionPlansProps {
  onSelectPlan: (plan: Plan, interval: string) => void;
  currentPlan?: string;
  loading?: boolean;
}

const SubscriptionPlans: React.FC<SubscriptionPlansProps> = ({
  onSelectPlan,
  currentPlan,
  loading = false
}) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedInterval, setSelectedInterval] = useState<string>('monthly');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      const response = await paymentApiService.getSubscriptionPlans();
      setPlans(response.data.plans);
    } catch (error) {
      console.error('Error fetching plans:', error);
      setError('Failed to load subscription plans');
    } finally {
      setIsLoading(false);
    }
  };

  const getIntervalMultiplier = (interval: string) => {
    const multipliers: { [key: string]: number } = {
      monthly: 1,
      quarterly: 3,
      annual: 12,
      biennial: 24
    };
    return multipliers[interval] || 1;
  };

  const getIntervalLabel = (interval: string) => {
    const labels: { [key: string]: string } = {
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      annual: 'Annual',
      biennial: 'Biennial'
    };
    return labels[interval] || interval;
  };

  const calculatePlanPrice = (plan: Plan, interval: string) => {
    const multiplier = getIntervalMultiplier(interval);
    const basePrice = plan.price * multiplier;
    return paymentUtils.calculateDiscount(basePrice, interval);
  };

  const formatLimit = (value: number, unit: string) => {
    if (value === -1) return 'Unlimited';
    return `${value.toLocaleString()} ${unit}`;
  };

  const getPlanColor = (planId: string) => {
    const colors: { [key: string]: string } = {
      free: 'border-gray-200 bg-white',
      basic: 'border-blue-200 bg-blue-50',
      professional: 'border-purple-200 bg-purple-50',
      enterprise: 'border-indigo-200 bg-indigo-50',
      premium_plus: 'border-gold-200 bg-gradient-to-br from-yellow-50 to-orange-50'
    };
    return colors[planId] || 'border-gray-200 bg-white';
  };

  const isPopularPlan = (planId: string) => {
    return planId === 'professional';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error}</div>
        <button
          onClick={fetchPlans}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Billing Interval Selector */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Choose Your Plan
        </h2>
        <p className="text-lg text-gray-600 mb-6">
          Select the perfect plan for your institution
        </p>

        <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1">
          {['monthly', 'quarterly', 'annual', 'biennial'].map((interval) => (
            <button
              key={interval}
              onClick={() => setSelectedInterval(interval)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${selectedInterval === interval
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              {getIntervalLabel(interval)}
              {interval !== 'monthly' && (
                <span className="ml-1 text-xs text-green-600">
                  Save {interval === 'quarterly' ? '5%' : interval === 'annual' ? '15%' : '25%'}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {plans.map((plan) => {
          const pricing = calculatePlanPrice(plan, selectedInterval);
          const isCurrentPlan = currentPlan === plan.id;
          const popular = isPopularPlan(plan.id);

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`relative rounded-lg border-2 p-6 ${getPlanColor(plan.id)} ${popular ? 'ring-2 ring-blue-500' : ''
                }`}
            >
              {popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-500 text-white px-3 py-1 text-xs font-semibold rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              {isCurrentPlan && (
                <div className="absolute -top-3 right-4">
                  <span className="bg-green-500 text-white px-3 py-1 text-xs font-semibold rounded-full">
                    Current Plan
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {plan.name}
                </h3>

                <div className="mb-4">
                  {plan.price === 0 ? (
                    <span className="text-3xl font-bold text-gray-900">Free</span>
                  ) : (
                    <div>
                      <span className="text-3xl font-bold text-gray-900">
                        {paymentUtils.formatCurrency(pricing.finalPrice)}
                      </span>
                      <span className="text-gray-500">
                        /{selectedInterval === 'monthly' ? 'month' : selectedInterval}
                      </span>
                      {pricing.discount > 0 && (
                        <div className="text-sm text-gray-500 line-through">
                          {paymentUtils.formatCurrency(pricing.basePrice)}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Limits */}
                <div className="text-sm text-gray-600 space-y-1 mb-4">
                  <div>{formatLimit(plan.limits.maxStudents, 'Students')}</div>
                  <div>{formatLimit(plan.limits.maxTeachers, 'Teachers')}</div>
                  <div>{formatLimit(plan.limits.maxAdmins, 'Admins')}</div>
                  <div>{formatLimit(plan.limits.storageGB, 'GB Storage')}</div>
                </div>
              </div>

              {/* Features */}
              <div className="mb-6">
                <ul className="space-y-2">
                  {plan.features.slice(0, 5).map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <CheckIcon className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                  {plan.features.length > 5 && (
                    <li className="text-sm text-gray-500">
                      +{plan.features.length - 5} more features
                    </li>
                  )}
                </ul>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectPlan(plan, selectedInterval)}
                disabled={loading || isCurrentPlan}
                className={`w-full py-2 px-4 rounded-md font-medium transition-colors ${isCurrentPlan
                    ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                    : popular
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-900 text-white hover:bg-gray-800'
                  } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </div>
                ) : isCurrentPlan ? (
                  'Current Plan'
                ) : plan.price === 0 ? (
                  'Get Started'
                ) : (
                  'Upgrade Now'
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Additional Information */}
      <div className="mt-12 text-center">
        <p className="text-sm text-gray-500">
          All plans include 30-day free trial • Cancel anytime • No setup fees
        </p>
        <div className="mt-4 space-x-6 text-sm">
          <a href="#" className="text-blue-600 hover:text-blue-700">
            Compare all features
          </a>
          <a href="#" className="text-blue-600 hover:text-blue-700">
            Contact sales
          </a>
          <a href="#" className="text-blue-600 hover:text-blue-700">
            View pricing FAQ
          </a>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPlans;
