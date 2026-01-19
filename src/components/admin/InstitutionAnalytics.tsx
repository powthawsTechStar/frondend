import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import {
  Building,
  Users,
  GraduationCap,
  BookOpen,
  TrendingUp,
  MapPin,
  Award,
  Activity,
  RefreshCw,
  Download,
  Filter,
  Eye,
  BarChart3
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';
import AdminLayout from './AdminLayout';
import InstitutionQuickAccess from './InstitutionQuickAccess';

interface InstitutionStats {
  totalInstitutions: number;
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  institutionsByType: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
  institutionsByStatus: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
  userGrowth: Array<{
    month: string;
    students: number;
    teachers: number;
    total: number;
  }>;
  topInstitutions: Array<{
    id: string;
    name: string;
    institutionCode: string;
    type: string;
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
    address: {
      city: string;
      state: string;
    };
  }>;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const InstitutionAnalytics: React.FC = () => {
  const [stats, setStats] = useState<InstitutionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('6months');

  useEffect(() => {
    fetchAnalytics();
  }, [selectedPeriod]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/institutions/analytics', {
        params: { period: selectedPeriod }
      });
      console.log('Analytics response:', response.data); // Debug log
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No analytics data available</h3>
        <p className="text-gray-500">Analytics data will appear here once institutions are created.</p>
      </div>
    );
  }

  return (
    <AdminLayout
      title="Institution Analytics"
      subtitle="Comprehensive insights into your educational network"
    >
      <div className="space-y-6">
        {/* Quick Access Component */}
        <InstitutionQuickAccess />

        {/* Enhanced Header */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Analytics Dashboard</h2>
              <p className="text-gray-300">Monitor your institution network performance and growth</p>
            </div>
            <div className="flex items-center gap-3 mt-4 lg:mt-0">
              <button
                onClick={fetchAnalytics}
                className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-gray-700 transition-colors"
              >
                <TrendingUp className="w-4 h-4" />
                Refresh Data
              </button>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="3months">Last 3 Months</option>
                <option value="6months">Last 6 Months</option>
                <option value="1year">Last Year</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>
        </div>

        {/* Enhanced Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Institutions</p>
                <p className="text-3xl font-bold">{stats.totalInstitutions}</p>
                <div className="flex items-center gap-1 mt-2 text-blue-200 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+12% this month</span>
                </div>
              </div>
              <div className="bg-blue-500 bg-opacity-30 rounded-lg p-3">
                <Building className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-2 text-green-200 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+8% this month</span>
                </div>
              </div>
              <div className="bg-green-500 bg-opacity-30 rounded-lg p-3">
                <Users className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Total Students</p>
                <p className="text-3xl font-bold">{stats.totalStudents.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-2 text-purple-200 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+15% this month</span>
                </div>
              </div>
              <div className="bg-purple-500 bg-opacity-30 rounded-lg p-3">
                <GraduationCap className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-600 to-orange-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Total Teachers</p>
                <p className="text-3xl font-bold">{stats.totalTeachers.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-2 text-orange-200 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+5% this month</span>
                </div>
              </div>
              <div className="bg-orange-500 bg-opacity-30 rounded-lg p-3">
                <BookOpen className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Institution Types Distribution */}
          <div className="bg-gray-900 rounded-xl shadow-lg border border-gray-800 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Building className="w-5 h-5 text-blue-400" />
              Institutions by Type
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.institutionsByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ type, percentage }) => `${type} (${percentage}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {stats.institutionsByType.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Institution Status Distribution */}
          <div className="bg-gray-900 rounded-xl shadow-lg border border-gray-800 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-400" />
              Institutions by Status
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.institutionsByStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="status" tick={{ fill: '#9CA3AF' }} />
                <YAxis tick={{ fill: '#9CA3AF' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Enhanced User Growth Chart */}
        <div className="bg-gray-900 rounded-xl shadow-lg border border-gray-800 p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            User Growth Trend
          </h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={stats.userGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" tick={{ fill: '#9CA3AF' }} />
              <YAxis tick={{ fill: '#9CA3AF' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
              />
              <Line
                type="monotone"
                dataKey="students"
                stroke="#3B82F6"
                strokeWidth={3}
                name="Students"
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="teachers"
                stroke="#10B981"
                strokeWidth={3}
                name="Teachers"
                dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#8B5CF6"
                strokeWidth={3}
                name="Total Users"
                dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Enhanced Top Institutions */}
        <div className="bg-gray-900 rounded-xl shadow-lg border border-gray-800 p-6">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-400" />
            Top Institutions by User Count
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Institution
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Students
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Teachers
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Total Users
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {stats.topInstitutions.map((institution, index) => (
                  <tr
                    key={institution.id}
                    className={`hover:bg-gray-800 transition-colors ${index < 3 ? 'bg-gradient-to-r from-yellow-900/20 to-transparent' : ''
                      }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {index < 3 && (
                          <Award className={`w-5 h-5 mr-3 ${index === 0 ? 'text-yellow-400' :
                            index === 1 ? 'text-gray-300' : 'text-orange-400'
                            }`} />
                        )}
                        <div>
                          <div className="text-sm font-medium text-white">{institution.name}</div>
                          <div className="text-sm text-gray-400 font-mono">{institution.institutionCode}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-600 text-blue-100 capitalize">
                        {institution.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-gray-500 mr-2" />
                        {institution.address.city}, {institution.address.state}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-400 font-semibold">
                      {institution.totalStudents.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400 font-semibold">
                      {institution.totalTeachers.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-white">
                      {institution.totalUsers.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default InstitutionAnalytics;
