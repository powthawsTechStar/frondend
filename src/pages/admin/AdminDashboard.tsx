import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle, XCircle, Clock, Users, BarChart,
  Download, Upload, Settings, Search, RefreshCw,
  TrendingUp, TrendingDown, Eye, Building, PieChart
} from 'lucide-react';
import {
  getDashboardStats,
  getPendingLeaves,
  approveLeave,
  rejectLeave,
  exportLeaveData,
  downloadCSV,

  type DashboardStats,
  type LeaveRequest
} from '../../services/adminApi';
import { useAuth } from '../../context/AuthContext';
import ConnectionTest from '../../components/admin/ConnectionTest';
import AuthDebug from '../../components/debug/AuthDebug';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminDashboard = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([]);
  const [notifications, setNotifications] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showConnectionTest, setShowConnectionTest] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ta'>('en');

  // Check authentication and admin role
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        window.location.href = '/login';
        return;
      }

      if (user?.role !== 'admin') {
        setError(`Access denied. Admin role required. Your role: ${user?.role || 'unknown'}`);
        return;
      }
    }
  }, [user, isAuthenticated, authLoading]);

  // Translations
  const translations = {
    en: {
      adminDashboard: 'Admin Dashboard',
      manageStudentLeave: 'Manage student leave requests and view statistics',
      totalRequests: 'Total Requests',
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
      studentEngagement: 'Student Engagement',
      pendingLeaveRequests: 'Pending Leave Requests',
      student: 'Student',
      leaveType: 'Leave Type',
      period: 'Period',
      duration: 'Duration',
      appliedOn: 'Applied On',
      status: 'Status',
      actions: 'Actions',
      approve: 'Approve',
      reject: 'Reject',
      view: 'View',
      noRequests: 'No pending leave requests found.',
      exportData: 'Export Data',
      importData: 'Import Data',
      refreshData: 'Refresh Data',
      search: 'Search...',
      allStatus: 'All Status',
      notifications: 'Notifications',
      settings: 'Settings',
      quickStats: 'Quick Statistics',
      recentActivity: 'Recent Activity',
      viewDetails: 'View Details',
      reason: 'Reason',
      close: 'Close',
      manageInstitutions: 'Manage Institutions',
      institutionAnalytics: 'Institution Analytics'
    },
    ta: {
      adminDashboard: 'நிர்வாக டாஷ்போர்டு',
      manageStudentLeave: 'மாணவர் விடுப்பு கோரிக்கைகளை நிர்வகிக்கவும் மற்றும் புள்ளிவிவரங்களைப் பார்க்கவும்',
      totalRequests: 'மொத்த கோரிக்கைகள்',
      pending: 'நிலுவையில்',
      approved: 'அங்கீகரிக்கப்பட்டது',
      rejected: 'நிராகரிக்கப்பட்டது',
      studentEngagement: 'மாணவர் ஈடுபாடு',
      pendingLeaveRequests: 'நிலுவையில் உள்ள விடுப்பு கோரிக்கைகள்',
      student: 'மாணவர்',
      leaveType: 'விடுப்பு வகை',
      period: 'காலம்',
      duration: 'கால அளவு',
      appliedOn: 'விண்ணப்பித்த தேதி',
      status: 'நிலை',
      actions: 'செயல்கள்',
      approve: 'அங்கீகரிக்கவும்',
      reject: 'நிராகரிக்கவும்',
      view: 'பார்க்கவும்',
      noRequests: 'நிலுவையில் உள்ள விடுப்பு கோரிக்கைகள் எதுவும் இல்லை.',
      exportData: 'தரவு ஏற்றுமதி',
      importData: 'தரவு இறக்குமតி',
      refreshData: 'தரவை புதுப்பிக்கவும்',
      search: 'தேடுங்கள்...',
      allStatus: 'அனைத்து நிலை',
      notifications: 'அறிவிப்புகள்',
      settings: 'அமைப்புகள்',
      quickStats: 'விரைவு புள்ளிவிவரங்கள்',
      recentActivity: 'சமீபத்திய செயல்பாடு',
      viewDetails: 'விவரங்களைப் பார்க்கவும்',
      reason: 'காரணம்',
      close: 'மூடு',
      manageInstitutions: 'நிறுவனங்களை நிர்வகிக்கவும்',
      institutionAnalytics: 'நிறுவன பகுப்பாய்வு'
    }
  };

  const t = translations[language];

  // Load dashboard data
  useEffect(() => {
    if (!authLoading && isAuthenticated && user?.role === 'admin') {
      loadDashboardData();
    }
  }, [authLoading, isAuthenticated, user?.role]);

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Loading dashboard data...');

      // Load dashboard stats and pending leaves with better error handling
      const [statsData, leavesData] = await Promise.allSettled([
        getDashboardStats(),
        getPendingLeaves({ limit: 10 })
      ]);

      // Handle dashboard stats
      if (statsData.status === 'fulfilled') {
        setDashboardStats(statsData.value);
      } else {
        console.error('Error loading dashboard stats:', statsData.reason);
        // Set default stats if API fails
        setDashboardStats({
          userStats: { total: 0, students: 0, teachers: 0, businesses: 0 },
          leaveStats: { total: 0, pending: 0, approved: 0, rejected: 0 },
          trends: { recentRequests: 0, trendPercentage: 0, isPositive: true }
        });
      }

      // Handle pending leaves
      if (leavesData.status === 'fulfilled') {
        setPendingRequests(leavesData.value.leaves || []);
        setNotifications(leavesData.value.leaves?.length || 0);
      } else {
        console.error('Error loading pending leaves:', leavesData.reason);
        setPendingRequests([]);
        setNotifications(0);
      }



      console.log('Dashboard data loaded successfully');

    } catch (err) {
      console.error('Error loading dashboard data:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Failed to load dashboard data: ${errorMessage}. Please check your connection and try again.`);
    } finally {
      setLoading(false);
    }
  }, []);

  // Stats calculation from API data
  const totalRequests = dashboardStats?.leaveStats.total || 0;
  const pendingCount = dashboardStats?.leaveStats.pending || 0;
  const approvedCount = dashboardStats?.leaveStats.approved || 0;
  const rejectedCount = dashboardStats?.leaveStats.rejected || 0;

  // Memoized filtered requests
  const filteredRequests = useMemo(() => {
    return pendingRequests.filter(req => {
      const matchesSearch = req.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.user.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterStatus === 'all' || req.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
  }, [pendingRequests, searchTerm, filterStatus]);

  // Memoized handlers
  const handleApprove = useCallback(async (id: string) => {
    try {
      setLoading(true);
      await approveLeave(id);
      setPendingRequests(prev => prev.filter(req => req.id !== id));
      setNotifications(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error approving leave:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Failed to approve leave request: ${errorMessage}. Please try again.`);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReject = useCallback(async (id: string) => {
    const reason = window.prompt('Please provide a reason for rejection:');
    if (!reason || reason.trim() === '') return;

    try {
      setLoading(true);
      await rejectLeave(id, reason.trim());
      setPendingRequests(prev => prev.filter(req => req.id !== id));
      setNotifications(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error rejecting leave:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Failed to reject leave request: ${errorMessage}. Please try again.`);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleExportData = useCallback(async () => {
    try {
      setLoading(true);
      const blob = await exportLeaveData();
      downloadCSV(blob, `leave_data_${new Date().toISOString().split('T')[0]}.csv`);
    } catch (err) {
      console.error('Error exporting data:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Failed to export data: ${errorMessage}. Please try again.`);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefreshData = useCallback(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Status badge component
  const StatusBadge = ({ status }: { status: 'pending' | 'approved' | 'rejected' }) => {
    const statusStyles = {
      pending: 'bg-yellow-900 text-yellow-300 border-yellow-600',
      approved: 'bg-green-900 text-green-300 border-green-600',
      rejected: 'bg-red-900 text-red-300 border-red-600',
    };

    const statusIcon = {
      pending: <Clock size={14} />,
      approved: <CheckCircle size={14} />,
      rejected: <XCircle size={14} />,
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${statusStyles[status]}`}>
        <span className="mr-1">{statusIcon[status]}</span>
        {t[status as keyof typeof t]}
      </span>
    );
  };

  // Accessibility improvements for the Button component
  const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    onClick,
    className = '',
    icon,
    disabled = false,
    ariaLabel,
    type = 'button'
  }: {
    children: React.ReactNode;
    variant?: 'primary' | 'success' | 'danger' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    onClick?: () => void;
    className?: string;
    icon?: React.ReactNode;
    disabled?: boolean;
    ariaLabel?: string;
    type?: 'button' | 'submit' | 'reset';
  }) => {
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900';

    const variants = {
      primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500',
      success: 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500',
      danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
      outline: 'bg-transparent border-2 border-gray-600 text-gray-300 hover:bg-gray-800 focus:ring-gray-500',
      ghost: 'bg-transparent text-gray-300 hover:bg-gray-800 focus:ring-gray-500'
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base'
    };

    return (
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        aria-label={ariaLabel}
        className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {icon && <span className="mr-2" aria-hidden="true">{icon}</span>}
        {children}
      </button>
    );
  };

  // Show loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin h-8 w-8 mx-auto mb-4" />
          <p className="text-gray-400">
            {authLoading ? 'Checking authentication...' : 'Loading dashboard...'}
          </p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-8 w-8 mx-auto mb-4 text-red-400" />
          <p className="text-red-400 mb-4">{error}</p>
          <Button onClick={handleRefreshData} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      title={t.adminDashboard}
      subtitle={t.manageStudentLeave}
    >
      {/* Debug Component - Remove in production */}
      <AuthDebug />

      <div className="space-y-8">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-blue-900 to-purple-900 rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-8 sm:px-8">
              <h1 className="text-white text-2xl sm:text-3xl font-bold mb-2">
                {t.adminDashboard}
              </h1>
              <p className="text-blue-200 text-sm sm:text-base">
                {t.manageStudentLeave}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            <Button
              variant="outline"
              className="py-4"
              icon={<Download size={18} />}
              onClick={handleExportData}
            >
              {t.exportData}
            </Button>
            <Button variant="outline" className="py-4" icon={<Upload size={18} />}>
              {t.importData}
            </Button>
            <Button
              variant="outline"
              className="py-4"
              icon={<RefreshCw size={18} />}
              onClick={handleRefreshData}
            >
              {t.refreshData}
            </Button>
            <Button variant="outline" className="py-4" icon={<BarChart size={18} />}>
              {t.quickStats}
            </Button>
            <Button
              variant="outline"
              className="py-4"
              icon={<Building size={18} />}
              onClick={() => navigate('/admin/institutions')}
            >
              {t.manageInstitutions}
            </Button>
            <Button
              variant="outline"
              className="py-4"
              icon={<PieChart size={18} />}
              onClick={() => navigate('/admin/institution-analytics')}
            >
              {t.institutionAnalytics}
            </Button>
            <Button
              variant="outline"
              className="py-4"
              icon={<Settings size={18} />}
              onClick={() => setShowConnectionTest(true)}
            >
              Test API
            </Button>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-900 rounded-xl shadow-xl p-6 border border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wide">
                    {t.totalRequests}
                  </h3>
                  <p className="mt-2 text-3xl font-bold text-white">{totalRequests}</p>
                </div>
                <div className="bg-blue-900 p-3 rounded-lg">
                  <Users size={24} className="text-blue-300" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <TrendingUp size={16} className="text-green-400 mr-1" />
                <span className="text-green-400">+12%</span>
                <span className="text-gray-400 ml-2">from last month</span>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl shadow-xl p-6 border border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wide">
                    {t.pending}
                  </h3>
                  <p className="mt-2 text-3xl font-bold text-yellow-400">{pendingCount}</p>
                </div>
                <div className="bg-yellow-900 p-3 rounded-lg">
                  <Clock size={24} className="text-yellow-300" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <TrendingUp size={16} className="text-yellow-400 mr-1" />
                <span className="text-yellow-400">+5%</span>
                <span className="text-gray-400 ml-2">from yesterday</span>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl shadow-xl p-6 border border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wide">
                    {t.approved}
                  </h3>
                  <p className="mt-2 text-3xl font-bold text-green-400">{approvedCount}</p>
                </div>
                <div className="bg-green-900 p-3 rounded-lg">
                  <CheckCircle size={24} className="text-green-300" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <TrendingUp size={16} className="text-green-400 mr-1" />
                <span className="text-green-400">+8%</span>
                <span className="text-gray-400 ml-2">approval rate</span>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl shadow-xl p-6 border border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wide">
                    {t.rejected}
                  </h3>
                  <p className="mt-2 text-3xl font-bold text-red-400">{rejectedCount}</p>
                </div>
                <div className="bg-red-900 p-3 rounded-lg">
                  <XCircle size={24} className="text-red-300" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <TrendingDown size={16} className="text-red-400 mr-1" />
                <span className="text-red-400">-3%</span>
                <span className="text-gray-400 ml-2">rejection rate</span>
              </div>
            </div>
          </div>

          {/* Charts and Insights */}
          <div className="grid grid-cols-1 gap-8">
            <div className="bg-gray-900 rounded-xl shadow-xl border border-gray-800">
              <div className="border-b border-gray-800 px-6 py-4">
                <h2 className="text-lg font-semibold text-white">
                  {t.studentEngagement}
                </h2>
              </div>
              <div className="p-6">
                <div className="h-64 flex items-center justify-center bg-gray-800 rounded-lg">
                  <div className="text-center">
                    <BarChart size={80} className="text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">Interactive chart will appear here</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Leave Requests */}
          <div className="bg-gray-900 rounded-xl shadow-xl border border-gray-800 overflow-hidden">
            <div className="border-b border-gray-800 px-6 py-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                <h2 className="text-lg font-semibold text-white">
                  {t.pendingLeaveRequests}
                </h2>

                {/* Search and Filter */}
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder={t.search}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full sm:w-64 pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      aria-label="Search leave requests"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-800">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t.student}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t.leaveType}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t.period}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t.duration}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t.appliedOn}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t.status}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t.actions}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-gray-900 divide-y divide-gray-800">
                  {filteredRequests.length > 0 ? (
                    filteredRequests.map((request) => (
                      <tr key={request.id} className="hover:bg-gray-800 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center">
                              <Users size={16} />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-white">
                                {request.user.name}
                              </div>
                              <div className="text-xs text-gray-400">
                                {request.user.rollNumber || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-300">
                            {request.leaveType}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-400">
                            {new Date(request.startDate).toLocaleDateString()} to {new Date(request.endDate).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-400">
                            {request.duration} days
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-400">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={request.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSelectedRequest(request)}
                              icon={<Eye size={16} />}
                            >
                              {t.view}
                            </Button>
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => handleApprove(request.id)}
                            >
                              {t.approve}
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleReject(request.id)}
                            >
                              {t.reject}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                        <div className="flex flex-col items-center">
                          <Users size={48} className="text-gray-600 mb-4" />
                          <p className="text-lg">{t.noRequests}</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Request Details Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="bg-gray-900 rounded-xl shadow-2xl max-w-md w-full border border-gray-800">
            <div className="border-b border-gray-800 px-6 py-4">
              <h3 id="modal-title" className="text-lg font-semibold text-white">{t.viewDetails}</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-400">{t.student}</label>
                <p className="text-white">{selectedRequest.user.name}</p>
                <p className="text-sm text-gray-400">{selectedRequest.user.rollNumber || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-400">{t.reason}</label>
                <p className="text-white">{selectedRequest.reason}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-400">{t.duration}</label>
                <p className="text-white">{selectedRequest.duration} days</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-400">{t.leaveType}</label>
                <p className="text-white">{selectedRequest.leaveType}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-400">{t.period}</label>
                <p className="text-white">
                  {new Date(selectedRequest.startDate).toLocaleDateString()} - {new Date(selectedRequest.endDate).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="border-t border-gray-800 px-6 py-4">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setSelectedRequest(null)}
              >
                {t.close}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Connection Test Modal */}
      {showConnectionTest && (
        <ConnectionTest onClose={() => setShowConnectionTest(false)} />
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;