import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Calendar,
  FileText,
  AlertTriangle,
  RefreshCw,
  BookOpen,
  Activity,
  UserCheck,
  TrendingUp,
  ChevronRight,
  ArrowUpRight,
  GraduationCap,
  Download,
  Printer,
  X,
  Search,
  LayoutGrid,
  FileSpreadsheet
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';

import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import Button from '../../components/common/Button';
import { leaveService } from '../../services/leaveService';
import { getAuthHeaders } from '../../utils/auth';
import LeaveRejectionModal from '../../components/teacher/LeaveRejectionModal';
import toast from 'react-hot-toast';

interface PendingLeave {
  id: string;
  _id?: string;
  user: {
    name: string;
    email: string;
    rollNumber?: string;
    department?: string;
    class?: number;
    year?: number;
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  duration: number;
  currentStep?: 'teacher' | 'hod' | 'principal' | 'completed';
  createdAt: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

interface TeacherStats {
  pendingApprovals: number;
  approvedToday: number;
  totalStudents: number;
  departmentLeaves: number;
}

interface TeacherInfo {
  id: string;
  _id?: string;
  name: string;
  email: string;
  teacherType: 'school' | 'college';
  teacherStatus: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED' | 'INACTIVE';
  department?: string;
  assignedClasses: Array<{
    class: number;
    section: string;
    isClassTeacher: boolean;
    subject?: string;
  }>;
  workload?: {
    assignedStudents: number;
    assignedClasses: number;
    pendingLeaves: number;
    replacingTeachers: number;
  };
  replacementTeacher?: {
    name: string;
    email: string;
  };
  replacingTeachers?: Array<{
    name: string;
    email: string;
  }>;
  leaveStartDate?: string;
  leaveEndDate?: string;
}

// Function to get teacher's own profile
const getTeacherProfile = async () => {
  try {
    const response = await fetch('http://localhost:5001/api/v1/users/me', {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return {
      status: 'success',
      data: data.data.user
    };
  } catch (error: any) {
    console.error('Error fetching teacher profile:', error);
    return { status: 'error', data: null };
  }
};

const TeacherDashboard: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [pendingLeaves, setPendingLeaves] = useState<PendingLeave[]>([]);
  const [stats, setStats] = useState<TeacherStats>({
    pendingApprovals: 0,
    approvedToday: 0,
    totalStudents: 0,
    departmentLeaves: 0
  });
  const [teacherInfo, setTeacherInfo] = useState<TeacherInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Report modal state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSearch, setReportSearch] = useState('');
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [selectedLeaveForRejection, setSelectedLeaveForRejection] = useState<PendingLeave | null>(null);

  // Advanced Report State
  const [allLeaves, setAllLeaves] = useState<any[]>([]);
  const [reportFilter, setReportFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [loadingReport, setLoadingReport] = useState(false);

  const fetchReportData = async () => {
    try {
      setLoadingReport(true);
      // Fetch all leaves without status filter to get complete history
      const response = await leaveService.getTeacherLeaves({ limit: 1000 });
      if (response.status === 'success' && response.data?.leaves) {
        setAllLeaves(response.data.leaves);
      }
    } catch (error) {
      console.error('Failed to fetch report data', error);
      toast.error('Failed to load full report history');
    } finally {
      setLoadingReport(false);
    }
  };


  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  // Mock chart data for leave distribution
  const chartData = [
    { name: 'Medical', value: 35, color: '#F87171' },
    { name: 'Personal', value: 25, color: '#60A5FA' },
    { name: 'Event', value: 15, color: '#34D399' },
    { name: 'Other', value: 10, color: '#A78BFA' }
  ];

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }

    if (user.role === 'admin') {
      navigate('/admin/');
      return;
    }

    if (user.role !== 'teacher') {
      setAuthError(`Access denied. This dashboard is for teachers only.`);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setAuthError(null);

      const [statsResponse, pendingResponse, teacherResponse] = await Promise.all([
        leaveService.getTeacherDashboardStats(),
        leaveService.getPendingApprovals(),
        getTeacherProfile()
      ]);

      if (statsResponse.status === 'success' && statsResponse.data) {
        const data = statsResponse.data;
        setStats({
          totalStudents: data.totalStudents || 0,
          pendingApprovals: data.leaveStats?.pending || 0,
          approvedToday: data.recentActivity?.newLeaves || 0,
          departmentLeaves: data.leaveStats?.total || 0
        });
      }

      if (pendingResponse.status === 'success' && pendingResponse.data?.leaves) {
        const leaves = pendingResponse.data.leaves.map((leave: PendingLeave) => ({
          ...leave,
          duration: calculateDuration(leave.startDate, leave.endDate)
        }));
        setPendingLeaves(leaves);
        setStats(prev => ({ ...prev, pendingApprovals: leaves.length }));
      }

      if (teacherResponse.status === 'success' && teacherResponse.data) {
        setTeacherInfo(teacherResponse.data);
      }
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes('Authentication token not found')) {
        setAuthError('Please log in again to access teacher dashboard.');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        toast.error('Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, navigate]);

  const calculateDuration = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleApprove = async (leaveId: string, comments?: string) => {
    try {
      setActionLoading(leaveId);
      const response = await leaveService.approveLeaveApplication(leaveId, comments);
      if (response.status === 'success') {
        toast.success('Leave approved successfully');
        setPendingLeaves(prev => prev.filter(leave => (leave.id || leave._id) !== leaveId));
        setStats(prev => ({
          ...prev,
          pendingApprovals: prev.pendingApprovals - 1,
          approvedToday: prev.approvedToday + 1
        }));
      }
    } catch (error: any) {
      toast.error('Failed to approve leave');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (leaveId: string, rejectionReason: string) => {
    try {
      setActionLoading(leaveId);
      const response = await leaveService.rejectLeaveApplication(leaveId, rejectionReason);
      if (response.status === 'success') {
        toast.success('Leave rejected successfully');
        setPendingLeaves(prev => prev.filter(leave => (leave.id || leave._id) !== leaveId));
        setStats(prev => ({ ...prev, pendingApprovals: prev.pendingApprovals - 1 }));
      }
    } catch (error: any) {
      toast.error('Failed to reject leave');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectionConfirm = async (reason: string) => {
    if (selectedLeaveForRejection) {
      const leaveId = selectedLeaveForRejection.id || selectedLeaveForRejection._id;
      if (leaveId) {
        await handleReject(leaveId, reason);
      }
      setShowRejectionModal(false);
      setSelectedLeaveForRejection(null);
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-blue-600 bg-blue-100 border-blue-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleOpenReport = () => {
    setShowReportModal(true);
    fetchReportData();
    toast.success('Generated Real-time Advanced Report');
  };

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        setAuthError('Please log in to access teacher dashboard.');
        setTimeout(() => navigate('/login'), 2000);
        return;
      }
      if (user?.role !== 'teacher') {
        setAuthError(`Access denied. Teacher role required.`);
        return;
      }
      fetchDashboardData();
    }
  }, [authLoading, isAuthenticated, user, navigate, fetchDashboardData]);

  if (authLoading || loading) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse"></div>
            <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin"></div>
          </div>
          <p className="text-gray-500 font-medium animate-pulse">Initializing Dashboard...</p>
        </div>
      </AppLayout>
    );
  }

  if (authError) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center bg-white p-10 rounded-2xl shadow-xl max-w-md border border-red-100"
          >
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Unauthorized</h2>
            <p className="text-gray-600 mb-8">{authError}</p>
            <Button
              variant="primary"
              onClick={() => navigate('/login')}
              className="w-full py-3"
            >
              Sign In Again
            </Button>
          </motion.div>
        </div>
      </AppLayout>
    );
  }

  // Calculate priority distribution from pending leaves
  const priorityDistribution = pendingLeaves.reduce((acc: any[], leave) => {
    const p = leave.priority || 'low';
    const color = p === 'urgent' ? '#EF4444' : p === 'high' ? '#F59E0B' : p === 'medium' ? '#3B82F6' : '#10B981';
    const existing = acc.find(item => item.name === p);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: p, value: 1, color });
    }
    return acc;
  }, []);

  return (
    <AppLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-8"
      >
        {/* Advanced Welcome Banner */}
        <motion.div
          variants={itemVariants}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-800 p-8 text-white shadow-2xl"
        >
          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-white/10 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl"></div>

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-medium tracking-wide">
                <span className="relative flex h-2 w-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                TEACHER PORTAL LIVE
              </div>
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight">
                  Welcome back, <span className="text-blue-100">{user?.name}</span>
                </h1>
                <p className="mt-2 text-blue-100/80 text-lg max-w-xl">
                  You have <span className="font-bold text-white underline decoration-blue-400 underline-offset-4">{stats.pendingApprovals} pending</span> leave requests that need your attention today.
                </p>
              </div>

              {teacherInfo && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 flex items-center space-x-2">
                    <UserCheck className="h-4 w-4 text-blue-200" />
                    <span className="text-sm font-semibold capitalize">{teacherInfo.teacherStatus.replace('_', ' ')}</span>
                  </div>
                  <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 flex items-center space-x-2">
                    <GraduationCap className="h-4 w-4 text-blue-200" />
                    <span className="text-sm font-semibold capitalize">{teacherInfo.teacherType}</span>
                  </div>
                  {teacherInfo.department && (
                    <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 flex items-center space-x-2">
                      <BookOpen className="h-4 w-4 text-blue-200" />
                      <span className="text-sm font-semibold">{teacherInfo.department}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="shrink-0">
              <button
                onClick={fetchDashboardData}
                disabled={loading}
                className="group flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-lg transition-all hover:scale-105 hover:bg-blue-50 active:scale-95 disabled:opacity-50"
              >
                <RefreshCw className={`h-6 w-6 ${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Pending Approvals', value: stats.pendingApprovals, icon: Clock, color: 'orange', trend: '+2 since yesterday' },
            { label: 'Approved Today', value: stats.approvedToday, icon: CheckCircle, color: 'green', trend: 'On track' },
            { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'blue', trend: 'All active' },
            { label: 'Dept. Leaves', value: stats.departmentLeaves, icon: Calendar, color: 'purple', trend: 'Normal volume' }
          ].map((stat) => (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 group transition-all hover:shadow-xl hover:border-blue-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-4 rounded-2xl bg-${stat.color}-50 text-${stat.color}-600 group-hover:scale-110 transition-transform`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {stat.trend}
                </div>
              </div>
              <h3 className="text-gray-500 text-sm font-medium">{stat.label}</h3>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Main Content Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pending Approvals List */}
          <motion.div
            variants={itemVariants}
            className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Pending Requests</h2>
                  <p className="text-xs text-gray-500">Action required for approval</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/teacher/leaves')}
                className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center group"
              >
                View All <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[600px] custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {pendingLeaves.length > 0 ? (
                  <div className="divide-y divide-gray-50">
                    {pendingLeaves.map((leave) => {
                      const leaveId = leave.id || leave._id || '';
                      return (
                        <motion.div
                          key={leaveId}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="p-6 hover:bg-gray-50/50 transition-colors group"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-3">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 flex items-center justify-center font-bold text-blue-600 border border-blue-200 uppercase">
                                  {leave.user.name.charAt(0)}
                                </div>
                                <div>
                                  <h3 className="text-base font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                    {leave.user.name}
                                  </h3>
                                  <p className="text-xs text-gray-500 font-medium">Roll: {leave.user.rollNumber || 'N/A'}</p>
                                </div>
                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full border ${getPriorityColor(leave.priority)}`}>
                                  {leave?.priority?.toUpperCase() || 'NORMAL'}
                                </span>
                                {leave.currentStep && (
                                  <span className="px-3 py-1 text-[10px] font-black rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center gap-1 italic">
                                    <Clock size={10} /> AT: {leave.currentStep.toUpperCase()}
                                  </span>
                                )}
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4 bg-gray-50/80 p-3 rounded-2xl border border-gray-100">
                                <div>
                                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Type</p>
                                  <p className="text-sm font-semibold text-gray-700 capitalize flex items-center">
                                    <ArrowUpRight className="h-3 w-3 mr-1 text-blue-500" />
                                    {leave.leaveType}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Duration</p>
                                  <p className="text-sm font-semibold text-gray-700">
                                    {leave.duration} Days
                                  </p>
                                  <p className="text-[10px] text-gray-400">({formatDate(leave.startDate)})</p>
                                </div>
                                <div>
                                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Academic</p>
                                  <p className="text-sm font-semibold text-gray-700">
                                    {leave.user.year ? `${leave.user.year} Year` : ''} {leave.user.class ? `Class ${leave.user.class}` : ''}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Department</p>
                                  <p className="text-sm font-semibold text-gray-700 truncate" title={leave.user.department}>
                                    {leave.user.department || 'General'}
                                  </p>
                                </div>
                              </div>

                              <div>
                                <p className="text-xs text-gray-600 line-clamp-2 italic">
                                  "{leave.reason}"
                                </p>
                                <p className="text-[10px] text-gray-400 mt-2 flex items-center">
                                  <Clock className="h-3 w-3 mr-1" />
                                  Submitted {formatDate(leave.createdAt)}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col space-y-2">
                              <Button
                                variant="success"
                                size="sm"
                                icon={<CheckCircle size={16} />}
                                onClick={() => handleApprove(leaveId)}
                                disabled={actionLoading !== null}
                                className="w-full justify-center shadow-lg shadow-green-100 border-none rounded-xl"
                              >
                                {actionLoading === leaveId ? '..' : 'Approve'}
                              </Button>

                              <Button
                                variant="danger"
                                size="sm"
                                icon={<XCircle size={16} />}
                                onClick={() => {
                                  setSelectedLeaveForRejection(leave);
                                  setShowRejectionModal(true);
                                }}
                                disabled={actionLoading !== null}
                                className="w-full justify-center bg-red-50 text-red-600 hover:bg-red-100 border-none rounded-xl"
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-20 text-center">
                    <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">All Caught Up!</h3>
                    <p className="text-gray-500 max-w-xs mx-auto">No pending leave requests at the moment. You've cleared your queue.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Sidebar Insights */}
          <div className="space-y-8">
            {/* Visual Insights Chart */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Leave Distribution</h3>
              </div>

              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#9CA3AF' }}
                    />
                    <YAxis hide />
                    <Tooltip
                      cursor={{ fill: '#F9FAFB' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Priority Pie Chart */}
            {priorityDistribution.length > 0 && (
              <motion.div
                variants={itemVariants}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Priority Mix</h3>
                </div>

                <div className="h-[200px] w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={priorityDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {priorityDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                    <span className="text-2xl font-bold text-gray-900">{pendingLeaves.length}</span>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Total</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {priorityDistribution.map(item => (
                    <div key={item.name} className="flex items-center space-x-1.5 bg-gray-50 px-2 py-1 rounded-full border border-gray-100">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-[10px] font-bold text-gray-600 uppercase tracking-tighter">{item.name}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Teacher Assignments Card */}
            {teacherInfo && (
              <motion.div
                variants={itemVariants}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <div className="p-6 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
                  <div className="flex items-center space-x-3">
                    <BookOpen className="h-5 w-5 text-blue-400" />
                    <h3 className="text-lg font-bold">Your Assignments</h3>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  {teacherInfo.assignedClasses && teacherInfo.assignedClasses.length > 0 ? (
                    teacherInfo.assignedClasses.map((assignment, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors border border-transparent hover:border-blue-100">
                        <div>
                          <div className="text-sm font-bold text-gray-900">
                            Class {assignment.class} <span className="text-blue-600 px-2 py-0.5 rounded-lg bg-blue-50 ml-1 font-extrabold">{assignment.section}</span>
                          </div>
                          <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">
                            {assignment.subject || 'GENERAL'}
                          </div>
                        </div>
                        {assignment.isClassTeacher && (
                          <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm border border-emerald-200" title="Class Teacher">
                            <Activity size={14} />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-gray-400 italic text-sm">No active class assignments</div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Quick Actions Vertical */}
            <motion.div variants={itemVariants} className="space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">System Controls</h3>
              <Button
                variant="primary"
                icon={<FileSpreadsheet size={20} />}
                onClick={handleOpenReport}
                fullWidth
                className="justify-start px-6 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white border-none shadow-lg shadow-indigo-100 transition-all active:scale-95 font-bold"
              >
                Advanced Student Report
              </Button>
              <Button
                variant="outline"
                icon={<Printer size={20} />}
                onClick={() => window.print()}
                fullWidth
                className="justify-start px-6 py-4 rounded-2xl border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all text-gray-700 font-bold shadow-sm"
              >
                Print Dashboard View
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Rejection Modal */}
        <LeaveRejectionModal
          isOpen={showRejectionModal}
          onClose={() => {
            setShowRejectionModal(false);
            setSelectedLeaveForRejection(null);
          }}
          onConfirm={handleRejectionConfirm}
          studentName={selectedLeaveForRejection?.user.name || ''}
          leaveType={selectedLeaveForRejection?.leaveType || ''}
          loading={actionLoading === (selectedLeaveForRejection?.id || selectedLeaveForRejection?._id)}
        />
        {/* Advanced Report Modal */}
        <AnimatePresence>
          {showReportModal && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowReportModal(false)}
                className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative bg-white w-full max-w-6xl max-h-[90vh] rounded-[40px] shadow-2xl flex flex-col overflow-hidden border border-white/20"
              >
                {/* Modal Header */}
                <div className="p-8 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center space-x-4">
                    <div className="h-14 w-14 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 rotate-3 transition-transform hover:rotate-0">
                      <FileSpreadsheet size={28} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-gray-900 tracking-tight">Advanced Student Report</h2>
                      <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-0.5">Real-time Analytical View</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="relative group">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                      <input
                        type="search"
                        placeholder="Search student or department..."
                        value={reportSearch}
                        onChange={(e) => setReportSearch(e.target.value)}
                        className="pl-11 pr-6 py-3 bg-gray-100/50 border-none rounded-2xl w-full md:w-72 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                      />
                    </div>
                    <button
                      onClick={() => setShowReportModal(false)}
                      className="p-3 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-2xl transition-all active:scale-95"
                    >
                      <X size={24} />
                    </button>
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="px-8 pt-6 pb-2 flex items-center space-x-2 overflow-x-auto custom-scrollbar">
                  {['all', 'pending', 'approved', 'rejected'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setReportFilter(status as any)}
                      className={`px-6 py-2.5 rounded-xl text-sm font-bold capitalize transition-all whitespace-nowrap ${reportFilter === status
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                        : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                        }`}
                    >
                      {status}
                    </button>
                  ))}
                  {/* Generate Report Button - Optional future feature? */}
                </div>

                {/* Modal Table Content */}
                <div className="flex-1 overflow-auto p-8 custom-scrollbar">
                  {loadingReport ? (
                    <div className="flex flex-col items-center justify-center py-20">
                      <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                      <p className="text-gray-500 font-medium">Loading report data...</p>
                    </div>
                  ) : (
                    <div className="min-w-[800px]">
                      <table className="w-full border-separate border-spacing-y-4">
                        <thead>
                          <tr className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            <th className="px-6 py-2 text-left">Student Info</th>
                            <th className="px-6 py-2 text-left">Academic Dept</th>
                            <th className="px-6 py-2 text-left">Leave Type</th>
                            <th className="px-6 py-2 text-left">Duration</th>
                            <th className="px-6 py-2 text-left">Status</th>
                            <th className="px-6 py-2 text-right">Reason Preview</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allLeaves
                            .filter(l => {
                              const matchesSearch = l.user.name.toLowerCase().includes(reportSearch.toLowerCase()) ||
                                (l.user.department || '').toLowerCase().includes(reportSearch.toLowerCase());
                              const matchesFilter = reportFilter === 'all' || l.status.toLowerCase() === reportFilter;
                              return matchesSearch && matchesFilter;
                            })
                            .map((leave) => (
                              <motion.tr
                                key={leave.id || leave._id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="group bg-gray-50/50 hover:bg-indigo-50/50 transition-all cursor-pointer rounded-3xl"
                              >
                                <td className="px-6 py-5 rounded-l-[30px]">
                                  <div className="flex items-center space-x-3">
                                    <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center text-indigo-600 font-black shadow-sm border border-gray-100">
                                      {leave.user.name.charAt(0)}
                                    </div>
                                    <div>
                                      <div className="text-sm font-black text-gray-900">{leave.user.name}</div>
                                      <div className="text-[10px] font-bold text-gray-400">Roll: {leave.user.rollNumber || 'N/A'}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-5">
                                  <div className="text-sm font-bold text-gray-700">{leave.user.department || 'General'}</div>
                                  <div className="text-[10px] font-black text-indigo-500 uppercase">{leave.user.year} Year • Class {leave.user.class}</div>
                                </td>
                                <td className="px-6 py-5">
                                  <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-white border border-gray-100 text-xs font-black text-gray-700 capitalize shadow-sm">
                                    {leave.leaveType}
                                  </span>
                                </td>
                                <td className="px-6 py-5">
                                  <div className="text-sm font-black text-gray-900">{calculateDuration(leave.startDate, leave.endDate)} Days</div>
                                  <div className="text-[10px] font-bold text-gray-400">{formatDate(leave.startDate)}</div>
                                </td>
                                <td className="px-6 py-5">
                                  <div className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider
                                    ${leave.status === 'approved' ? 'bg-green-100 text-green-600' :
                                      leave.status === 'rejected' ? 'bg-red-100 text-red-600' :
                                        'bg-yellow-100 text-yellow-600'}
                                  `}>
                                    {leave.status}
                                  </div>
                                </td>
                                <td className="px-6 py-5 text-right rounded-r-[30px]">
                                  <p className="text-xs font-bold text-gray-500 line-clamp-1 italic max-w-xs ml-auto">
                                    "{leave.reason}"
                                  </p>
                                </td>
                              </motion.tr>
                            ))
                          }
                        </tbody>
                      </table>
                      {allLeaves.length === 0 && !loadingReport && (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                          <LayoutGrid size={48} className="mb-4 opacity-20" />
                          <p className="font-bold">No Records Found</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="p-8 border-t border-gray-100 bg-gray-50/30 flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-indigo-100 flex items-center justify-center text-[10px] font-black text-indigo-600">
                          {i}
                        </div>
                      ))}
                    </div>
                    <span className="text-xs font-bold text-gray-500 italic">Analytical patterns generated from history</span>
                  </div>
                  <div className="flex space-x-3">
                    <Button
                      variant="primary"
                      onClick={() => {
                        const headers = ['Student Name', 'Roll Number', 'Department', 'Leave Type', 'Start Date', 'End Date', 'Duration', 'Status', 'Reason'];
                        const csvContent = [
                          headers.join(','),
                          ...allLeaves
                            .filter(l => {
                              const matchesSearch = l.user.name.toLowerCase().includes(reportSearch.toLowerCase()) ||
                                (l.user.department || '').toLowerCase().includes(reportSearch.toLowerCase());
                              const matchesFilter = reportFilter === 'all' || l.status.toLowerCase() === reportFilter;
                              return matchesSearch && matchesFilter;
                            })
                            .map(l => [
                              `"${l.user.name}"`,
                              `"${l.user.rollNumber || ''}"`,
                              `"${l.user.department || ''}"`,
                              `"${l.leaveType}"`,
                              `"${l.startDate ? new Date(l.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}"`,
                              `"${l.endDate ? new Date(l.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}"`,
                              `"${calculateDuration(l.startDate, l.endDate)}"`,
                              `"${l.status}"`,
                              `"${l.reason.replace(/"/g, '""')}"`
                            ].join(','))
                        ].join('\n');

                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                        const link = document.createElement('a');
                        if (link.download !== undefined) {
                          const url = URL.createObjectURL(blob);
                          link.setAttribute('href', url);
                          link.setAttribute('download', `leave_report_${new Date().toISOString().split('T')[0]}.csv`);
                          link.style.visibility = 'hidden';
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        }
                      }}
                      className="px-6 py-3 rounded-2xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200"
                      icon={<Download size={18} />}
                    >
                      Download CSV
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowReportModal(false)}
                      className="px-8 py-3 rounded-2xl font-black text-gray-700 hover:bg-white"
                    >
                      Close Report
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </AppLayout>
  );
};

export default TeacherDashboard;


