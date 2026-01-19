import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building,
  BarChart3,
  Lock,
  Eye,
  EyeOff,
  Shield,
  ArrowRight,
  Users,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Admin login schema
const adminLoginSchema = z.object({
  email: z.string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string()
    .min(6, "Password must be at least 6 characters long"),
});

type AdminLoginFormData = z.infer<typeof adminLoginSchema>;

const AdminAccessPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginFormData>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: AdminLoginFormData) => {
    setIsLoading(true);
    try {
      console.log('Admin login attempt:', { email: data.email });

      const result = await login(data.email, data.password);

      if (!result || !result.user) {
        throw new Error('Login failed - no user data received');
      }

      // Check if user is admin
      if (result.user.role !== 'admin') {
        toast.error('Access denied. Admin privileges required.');
        return;
      }

      toast.success('Welcome to Admin Portal!');
      
      // Navigate to Institution Management by default
      navigate('/admin/institutions');
      
    } catch (error: any) {
      console.error('Admin login error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const quickAccessItems = [
    {
      title: 'Institution Management',
      description: 'Manage educational institutions, create new institutions, and control access',
      icon: <Building className="w-8 h-8" />,
      path: '/admin/institutions',
      color: 'from-blue-600 to-blue-700',
      features: ['Create Institutions', 'Manage Users', 'Control Access', 'Institution Settings']
    },
    {
      title: 'Institution Analytics',
      description: 'View comprehensive analytics and insights for all institutions',
      icon: <BarChart3 className="w-8 h-8" />,
      path: '/admin/institution-analytics',
      color: 'from-purple-600 to-purple-700',
      features: ['Performance Metrics', 'User Statistics', 'Growth Trends', 'Detailed Reports']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Admin Access Portal</h1>
                <p className="text-blue-200 text-sm">Institution Management System</p>
              </div>
            </div>
            <Link
              to="/login"
              className="text-blue-300 hover:text-white transition-colors text-sm font-medium"
            >
              Regular Login
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Login Form */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
            <div className="text-center mb-8">
              <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">Admin Access</h2>
              <p className="text-blue-200">
                Secure login for institution management and analytics
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-2">
                  Admin Email
                </label>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="admin-email"
                      label=""
                      type="email"
                      placeholder="admin@institution.edu"
                      error={errors.email?.message}
                      className="bg-white/10 border-white/20 text-white placeholder-blue-200 focus:border-blue-400 focus:ring-blue-400"
                      icon={<Users className="w-5 h-5 text-blue-300" />}
                    />
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-100 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="admin-password"
                        label=""
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your admin password"
                        error={errors.password?.message}
                        className="bg-white/10 border-white/20 text-white placeholder-blue-200 focus:border-blue-400 focus:ring-blue-400 pr-12"
                        icon={<Lock className="w-5 h-5 text-blue-300" />}
                      />
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-300 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                loading={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  'Authenticating...'
                ) : (
                  <>
                    Access Admin Portal
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-white/20">
              <p className="text-center text-sm text-blue-200">
                Need help? Contact your system administrator
              </p>
            </div>
          </div>

          {/* Quick Access Preview */}
          <div className="space-y-6">
            <div className="text-center lg:text-left">
              <h3 className="text-3xl font-bold text-white mb-4">
                Institution Management Hub
              </h3>
              <p className="text-blue-200 text-lg">
                Access powerful tools to manage educational institutions and view comprehensive analytics
              </p>
            </div>

            <div className="space-y-4">
              {quickAccessItems.map((item, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className={`bg-gradient-to-r ${item.color} p-3 rounded-lg`}>
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xl font-semibold text-white mb-2">
                        {item.title}
                      </h4>
                      <p className="text-blue-200 mb-3">
                        {item.description}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {item.features.map((feature, featureIndex) => (
                          <div
                            key={featureIndex}
                            className="flex items-center gap-2 text-sm text-blue-100"
                          >
                            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats Preview */}
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                System Overview
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">50+</div>
                  <div className="text-sm text-blue-200">Institutions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">10K+</div>
                  <div className="text-sm text-blue-200">Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">500+</div>
                  <div className="text-sm text-blue-200">Teachers</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAccessPage;
