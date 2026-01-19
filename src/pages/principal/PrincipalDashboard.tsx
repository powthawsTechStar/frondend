import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  XAxis, YAxis, CartesianGrid, AreaChart, Area
} from 'recharts';
import AppLayout from '../../components/layout/AppLayout';
import { API_CONFIG, apiClient } from '../../config/api';
import {
  Users,
  UserCheck,
  Clock,
  CheckCircle,
  Search,
  Download,
  BarChart3,
  Eye,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  BookOpen,
  GraduationCap,
  Activity,
  X,
  AlertCircle,
  Calendar,
  ChevronRight,
  TrendingUp,
  Filter,
  MoreVertical,
  Mail,
  User
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// --- Interfaces ---

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  pendingLeaves: number;
  approvedLeaves: number;
  rejectedLeaves: number;
  institutionType: string;
  institutionName: string;
}

interface LeaveRequest {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
    rollNumber?: string;
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  currentStep?: 'teacher' | 'hod' | 'principal' | 'completed';
  createdAt: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  department: string;
  year: number;
  attendance?: number;
  studentType?: 'school' | 'college';
  class?: string | number;
  section?: string;
}

interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  subject?: string;
}

interface RecentActivity {
  id: string;
  type: 'leave_request' | 'student_registration' | 'teacher_assignment';
  message: string;
  timestamp: string;
  user?: string;
}

// --- Components ---

const StatCard = ({
  title,
  value,
  icon: Icon,
  color = 'blue',
  trend,
  delay = 0
}: {
  title: string;
  value: number;
  icon: LucideIcon;
  color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red' | 'indigo';
  trend?: string;
  delay?: number;
}) => {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    purple: 'bg-purple-50 text-purple-600',
    red: 'bg-red-50 text-red-600',
    indigo: 'bg-indigo-50 text-indigo-600'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gray-50 rounded-bl-full -mr-16 -mt-16 transition-all group-hover:bg-blue-50/50" />

      <div className="flex items-center justify-between relative z-10">
        <div className={`p-3 rounded-xl ${colorMap[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
        {trend && (
          <span className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${trend.startsWith('+') ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
            }`}>
            {trend.startsWith('+') ? <TrendingUp className="h-3 w-3 mr-1" /> : null}
            {trend}
          </span>
        )}
      </div>

      <div className="mt-4 relative z-10">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value.toLocaleString()}</p>
      </div>
    </motion.div>
  );
};

const PrincipalDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [recentStudents, setRecentStudents] = useState<Student[]>([]);
  const [recentTeachers, setRecentTeachers] = useState<Teacher[]>([]);
  const [leaveTrends, setLeaveTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);

  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'leaves' | 'students' | 'teachers'>('overview');

  const [studentSearch, setStudentSearch] = useState('');
  const [teacherSearch, setTeacherSearch] = useState('');

  // --- Data Fetching ---

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, leavesRes, studentsRes, teachersRes, trendsRes] = await Promise.all([
        apiClient.get<DashboardStats>(API_CONFIG.ENDPOINTS.PRINCIPAL.DASHBOARD),
        apiClient.get<LeaveRequest[]>(API_CONFIG.ENDPOINTS.PRINCIPAL.PENDING_LEAVES),
        apiClient.get<Student[]>(API_CONFIG.ENDPOINTS.PRINCIPAL.STUDENTS),
        apiClient.get<Teacher[]>(API_CONFIG.ENDPOINTS.PRINCIPAL.TEACHERS),
        apiClient.get<any[]>(API_CONFIG.ENDPOINTS.ANALYTICS.LEAVE_TRENDS)
      ]);

      // Handle both id and _id for backward compatibility
      const mapId = (item: any) => ({ ...item, id: item.id || item._id });
      const mapLeave = (leave: any) => ({
        ...leave,
        id: leave.id || leave._id,
        user: { ...leave.user, id: leave.user.id || leave.user._id }
      });
      if (statsRes.data) setStats(statsRes.data);
      if (leavesRes.data) setPendingLeaves(((leavesRes.data as any).leaves || []).map(mapLeave));
      if (studentsRes.data) setRecentStudents(((studentsRes.data as any).students || []).map(mapId));
      if (teachersRes.data) setRecentTeachers(((teachersRes.data as any).teachers || []).map(mapId));
      if (trendsRes.data) setLeaveTrends((trendsRes.data as any).trends || []);

      // Mock some activity based on fetched data
      const mockActivities: RecentActivity[] = [];
      if (pendingLeaves.length > 0) {
        mockActivities.push({
          id: 'act-1',
          type: 'leave_request',
          message: `New leave request from ${pendingLeaves[0].user.name}`,
          timestamp: pendingLeaves[0].submittedAt || (pendingLeaves[0] as any).createdAt || new Date().toISOString(),
          user: pendingLeaves[0].user.name
        });
      }
      if (recentStudents.length > 0) {
        mockActivities.push({
          id: 'act-2',
          type: 'student_registration',
          message: `New student ${recentStudents[0].name} registered`,
          timestamp: (recentStudents[0] as any).createdAt || new Date().toISOString(),
          user: 'Admin'
        });
      }
      setRecentActivity(mockActivities);

      setError(null);
    } catch (err: any) {
      console.error('Dashboard data fetch failed:', err);
      setError(err.message || 'Failed to fetch dashboard content. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleLeaveAction = async (leaveId: string, action: 'approve' | 'reject') => {
    try {
      setRefreshing(true);
      const endpoint = action === 'approve'
        ? `${API_CONFIG.ENDPOINTS.PRINCIPAL.LEAVES}/${leaveId}/approve`
        : `${API_CONFIG.ENDPOINTS.PRINCIPAL.LEAVES}/${leaveId}/reject`;

      await apiClient.patch(endpoint, {});
      await fetchDashboardData(); // Refresh everything
      setShowLeaveModal(false);
      setSelectedLeave(null);
    } catch (err) {
      console.error(`Failed to ${action} leave:`, err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleExport = () => {
    const headers = ['ID', 'Student', 'Type', 'Start Date', 'End Date', 'Status', 'Reason'];
    const data = pendingLeaves.map(l => [
      l.id, l.user.name, l.leaveType, l.startDate, l.endDate, l.status, l.reason
    ]);

    const csvContent = [headers, ...data].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `leave_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Derived State ---

  const filteredStudents = useMemo(() => {
    return recentStudents.filter(s =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.department?.toLowerCase().includes(studentSearch.toLowerCase())
    );
  }, [recentStudents, studentSearch]);

  const filteredTeachers = useMemo(() => {
    return recentTeachers.filter(t =>
      t.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      t.email.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      t.department?.toLowerCase().includes(teacherSearch.toLowerCase())
    );
  }, [recentTeachers, teacherSearch]);

  const chartData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Approved', value: stats.approvedLeaves, color: '#10B981' },
      { name: 'Pending', value: stats.pendingLeaves, color: '#F59E0B' },
      { name: 'Rejected', value: stats.rejectedLeaves, color: '#EF4444' }
    ];
  }, [stats]);

  // --- Render Helpers ---

  if (loading && !stats) {
    return (
      <AppLayout>
        <div className="min-h-[80vh] flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-8 w-8 bg-white rounded-full" />
              </div>
            </div>
            <p className="mt-4 text-gray-500 font-medium font-outfit">Loading your dashboard...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <div className="min-h-[80vh] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md bg-white p-8 rounded-3xl shadow-xl border border-red-50"
          >
            <div className="h-20 w-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-10 w-10 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Connection Issue</h2>
            <p className="text-gray-600 mb-8">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="w-full flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-200"
            >
              <RefreshCw className="h-5 w-5 mr-2" />
              Retry Connection
            </button>
          </motion.div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">

        {/* Header Section */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 sm:p-8 text-white shadow-2xl">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl opacity-50" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl opacity-50" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 mb-2"
              >
                <div className="h-2 w-10 bg-blue-500 rounded-full" />
                <span className="text-blue-400 font-bold uppercase tracking-wider text-xs">Principal Dashboard</span>
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-3xl md:text-4xl font-extrabold"
              >
                Welcome Back, Principal
              </motion.h1>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-slate-400 text-sm">
                <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700/50">
                  <Calendar className="h-4 w-4" />
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
                <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700/50">
                  <GraduationCap className="h-4 w-4" />
                  {stats?.institutionName || 'Institution Dashboard'}
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-3 w-full md:w-auto"
            >
              <button
                onClick={handleExport}
                className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 transition px-5 py-2.5 rounded-xl font-medium backdrop-blur-md border border-white/10 w-full sm:w-auto text-sm sm:text-base"
              >
                <Download className="h-4 w-4" />
                Export Data
              </button>
              <button
                onClick={() => setActiveTab('leaves')}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 transition px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 w-full sm:w-auto text-sm sm:text-base"
              >
                <Clock className="h-4 w-4" />
                Pending Review
                {stats?.pendingLeaves ? (
                  <span className="ml-1 bg-white text-blue-600 text-xs px-2 py-0.5 rounded-full font-black">
                    {stats.pendingLeaves}
                  </span>
                ) : null}
              </button>
            </motion.div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="bg-white p-1 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap md:inline-flex w-full md:w-auto overflow-hidden">
          {[
            { id: 'overview', name: 'Overview', icon: BarChart3 },
            { id: 'leaves', name: 'Leave Requests', icon: Clock },
            { id: 'students', name: 'Students', icon: Users },
            { id: 'teachers', name: 'Teachers', icon: UserCheck }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all relative ${activeTab === tab.id
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
            >
              <tab.icon className={`h-4 w-4 shrink-0 ${activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}`} />
              <span className="truncate">{tab.name}</span>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-blue-50 rounded-xl -z-10 border border-blue-100"
                />
              )}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && stats && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Students"
                  value={stats.totalStudents}
                  icon={Users}
                  color="blue"
                  trend="+5.2%"
                  delay={0.1}
                />
                <StatCard
                  title="Total Teachers"
                  value={stats.totalTeachers}
                  icon={UserCheck}
                  color="green"
                  trend="+2.1%"
                  delay={0.2}
                />
                <StatCard
                  title="Pending Leaves"
                  value={stats.pendingLeaves}
                  icon={Clock}
                  color="yellow"
                  trend="-12.3%"
                  delay={0.3}
                />
                <StatCard
                  title="Approved Leaves"
                  value={stats.approvedLeaves}
                  icon={CheckCircle}
                  color="indigo"
                  trend="+8.7%"
                  delay={0.4}
                />
              </div>

              {/* Analytics Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {/* Chart Section */}
                <div className="bg-white p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-8 text-xs sm:text-base">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Leave Trends</h3>
                      <p className="text-sm text-gray-500">Monthly application volume</p>
                    </div>
                  </div>

                  <div className="h-[250px] sm:h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={leaveTrends}>
                        <defs>
                          <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} />
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 12 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 12 }}
                        />
                        <Tooltip
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Area type="monotone" dataKey="approved" stroke="#10B981" fillOpacity={1} fill="url(#colorTrend)" strokeWidth={3} />
                        <Area type="monotone" dataKey="pending" stroke="#F59E0B" fill="none" strokeWidth={2} strokeDasharray="5 5" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Pie Chart Section */}
                <div className="bg-white p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-8 text-xs sm:text-base">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Status Distribution</h3>
                      <p className="text-sm text-gray-500">Percentage breakdown</p>
                    </div>
                  </div>

                  <div className="h-[250px] sm:h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity Mini-Panel */}
                <div className="lg:col-span-1 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
                    <Activity className="h-5 w-5 text-blue-500" />
                  </div>

                  <div className="flex-grow space-y-6">
                    {recentActivity.length > 0 ? (
                      recentActivity.map((activity, i) => (
                        <div key={activity.id} className="flex gap-4 group">
                          <div className="relative">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center relative z-10 transition-transform group-hover:scale-110 ${activity.type === 'leave_request' ? 'bg-amber-50 text-amber-600' :
                              activity.type === 'student_registration' ? 'bg-blue-50 text-blue-600' :
                                'bg-emerald-50 text-emerald-600'
                              }`}>
                              {activity.type === 'leave_request' ? <Clock className="h-5 w-5" /> :
                                activity.type === 'student_registration' ? <User className="h-5 w-5" /> :
                                  <UserCheck className="h-5 w-5" />}
                            </div>
                            {i !== recentActivity.length - 1 && (
                              <div className="absolute top-10 left-1/2 bottom-[-24px] w-px bg-gray-100 -ml-[0.5px]" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900 leading-tight">{activity.message}</p>
                            <p className="text-xs text-gray-500 mt-1">{new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
                        <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mb-2">
                          <Activity className="h-8 w-8 text-gray-200" />
                        </div>
                        <p className="text-sm">No recent notifications</p>
                      </div>
                    )}
                  </div>

                  <button className="mt-6 w-full py-3 text-center text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition border border-dashed border-blue-200">
                    View Full Audit Log
                  </button>
                </div>

                {/* Quick Actions Card */}
                <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">System Management</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Register New Student', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50' },
                      { label: 'Manage Faculty', icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                      { label: 'Institution Settings', icon: Filter, color: 'text-slate-600', bg: 'bg-slate-50' },
                      { label: 'Generate Reports', icon: Download, color: 'text-purple-600', bg: 'bg-purple-50' },
                    ].map((action, i) => (
                      <button
                        key={i}
                        className="flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition border border-transparent hover:border-gray-100 group text-left"
                      >
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 ${action.bg} ${action.color}`}>
                          <action.icon className="h-6 w-6" />
                        </div>
                        <span className="font-semibold text-gray-700">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'leaves' && (
            <motion.div
              key="leaves"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Pending Leave Requests</h2>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  {pendingLeaves.length} requests awaiting your review
                </div>
              </div>

              <div className="grid gap-4">
                {pendingLeaves.length > 0 ? (
                  pendingLeaves.map((leave) => (
                    <motion.div
                      layout
                      key={leave.id}
                      className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group focus:outline-none"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                        <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform text-blue-600">
                          <User className="h-7 w-7" />
                        </div>

                        <div className="flex-grow">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h4 className="text-lg font-bold text-gray-900">{leave.user.name}</h4>
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-tight">
                              ID: {leave.user.rollNumber || leave.user.id.slice(0, 8)}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1.5 capitalize"><BookOpen className="h-4 w-4" /> {leave.leaveType} Leave</span>
                            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}</span>
                          </div>
                          <p className="mt-3 text-sm text-gray-600 line-clamp-2 italic bg-slate-50 p-3 rounded-xl">
                            "{leave.reason}"
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row lg:flex-col gap-2 w-full lg:w-32">
                          <button
                            onClick={() => {
                              setSelectedLeave(leave);
                              setShowLeaveModal(true);
                            }}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-gray-50 text-gray-700 font-bold text-sm hover:bg-gray-100 transition flex items-center justify-center gap-2"
                          >
                            <Eye className="h-4 w-4" /> View
                          </button>
                          <button
                            onClick={() => handleLeaveAction(leave.id, 'approve')}
                            disabled={refreshing}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition shadow-lg shadow-emerald-100 disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            <ThumbsUp className="h-4 w-4" /> Approve
                          </button>
                          <button
                            onClick={() => handleLeaveAction(leave.id, 'reject')}
                            disabled={refreshing}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 transition shadow-lg shadow-rose-100 disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            <ThumbsDown className="h-4 w-4" /> Reject
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <div className="h-20 w-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-10 w-10 text-green-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">All Caught Up!</h3>
                    <p className="text-gray-500">No pending leave requests at this time.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'students' && (
            <motion.div
              key="students"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-900">Student Directory</h2>
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, ID, or dept..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 active:ring-blue-500/20 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <motion.div
                      key={student.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
                    >
                      <div className="flex items-center gap-4 mb-6">
                        <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                          <GraduationCap className="h-8 w-8" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-lg font-bold text-gray-900 truncate">{student.name}</h4>
                          <span className="text-sm font-medium text-gray-500">{student.rollNumber}</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between text-sm py-2 border-b border-gray-50">
                          <span className="text-gray-500">Department</span>
                          <span className="font-bold text-gray-900">{student.department || 'General'}</span>
                        </div>
                        <div className="flex justify-between text-sm py-2 border-b border-gray-50">
                          <span className="text-gray-500">Year / Class</span>
                          <span className="font-bold text-gray-900">{student.year || student.class || '-'}</span>
                        </div>
                        {student.attendance !== undefined && (
                          <div className="pt-2">
                            <div className="flex justify-between text-xs mb-1.5">
                              <span className="text-gray-500 uppercase font-black tracking-wider">Attendance</span>
                              <span className={`font-bold ${student.attendance >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {student.attendance}%
                              </span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${student.attendance}%` }}
                                className={`h-full rounded-full ${student.attendance >= 75 ? 'bg-emerald-500' :
                                  student.attendance >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <button className="mt-6 w-full py-3 flex items-center justify-center gap-2 rounded-xl bg-slate-50 text-slate-600 font-bold text-sm hover:bg-slate-100 transition group-hover:bg-blue-50 group-hover:text-blue-600">
                        View Complete Profile <ChevronRight className="h-4 w-4" />
                      </button>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center">
                    <p className="text-gray-500">No students matching your search.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'teachers' && (
            <motion.div
              key="teachers"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-900">Faculty Management</h2>
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, email, or dept..."
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 active:ring-emerald-500/20 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTeachers.length > 0 ? (
                  filteredTeachers.map((teacher) => (
                    <motion.div
                      key={teacher.id}
                      whileHover={{ y: -5 }}
                      whileTap={{ scale: 0.98 }}
                      className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 p-4">
                        <MoreVertical className="h-5 w-5 text-gray-300 hover:text-gray-600 cursor-pointer" />
                      </div>

                      <div className="flex flex-col items-center text-center">
                        <div className="h-20 w-20 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
                          <UserCheck className="h-10 w-10" />
                        </div>
                        <h4 className="text-xl font-bold text-gray-900">{teacher.name}</h4>
                        <p className="text-sm text-emerald-600 font-semibold uppercase tracking-widest mt-1">
                          {teacher.department || 'Faculty'}
                        </p>

                        <div className="mt-8 grid grid-cols-2 w-full gap-4">
                          <div className="p-3 bg-gray-50 rounded-2xl">
                            <span className="block text-[10px] uppercase font-black text-gray-400 tracking-tighter">Availability</span>
                            <span className="text-xs font-bold text-emerald-600">Active</span>
                          </div>
                          <div className="p-3 bg-gray-50 rounded-2xl">
                            <span className="block text-[10px] uppercase font-black text-gray-400 tracking-tighter">Subject</span>
                            <span className="text-xs font-bold text-gray-700 truncate block">{teacher.subject || 'All General'}</span>
                          </div>
                        </div>

                        <div className="flex gap-2 w-full mt-6">
                          <button className="flex-1 p-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition">
                            Message
                          </button>
                          <button className="flex-1 p-3 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 transition flex items-center justify-center gap-1.5">
                            <Mail className="h-3 w-3" /> Email
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center text-gray-500">
                    No faculty records matching your criteria.
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Leave Detail Modal */}
        <AnimatePresence>
          {showLeaveModal && selectedLeave && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => { setShowLeaveModal(false); setSelectedLeave(null); }}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative z-10"
              >
                {/* Modal Header */}
                <div className="p-8 bg-slate-900 text-white flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">Review Leave Request</h3>
                    <p className="text-slate-400 text-sm mt-1">Request ID: {selectedLeave.id}</p>
                  </div>
                  <button
                    onClick={() => { setShowLeaveModal(false); setSelectedLeave(null); }}
                    className="p-2 hover:bg-white/10 rounded-full transition"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <div className="p-8 space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                    <div className="flex gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="block text-xs font-black text-gray-400 uppercase tracking-widest">Student</span>
                        <p className="font-bold text-gray-900">{selectedLeave.user.name}</p>
                        <p className="text-xs text-gray-500">{selectedLeave.user.rollNumber || 'No ID'}</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                        <BookOpen className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="block text-xs font-black text-gray-400 uppercase tracking-widest">Type</span>
                        <p className="font-bold text-gray-900 capitalize">{selectedLeave.leaveType} Leave</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Timeline</span>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{new Date(selectedLeave.startDate).toLocaleDateString()}</p>
                        <span className="text-[10px] text-slate-400">START DATE</span>
                      </div>
                      <ChevronRight className="h-5 w-5 text-slate-300" />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{new Date(selectedLeave.endDate).toLocaleDateString()}</p>
                        <span className="text-[10px] text-slate-400">END DATE</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Statement of Reason</span>
                    <p className="text-gray-700 leading-relaxed bg-white p-6 rounded-2xl border border-gray-100 shadow-sm italic">
                      "{selectedLeave.reason}"
                    </p>
                  </div>

                  {selectedLeave.currentStep && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-400 uppercase">Workflow Position:</span>
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-black rounded-lg border border-indigo-100">
                        {selectedLeave.currentStep.toUpperCase()}
                      </span>
                    </div>
                  )}

                  {selectedLeave.status === 'pending' && (
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                      <button
                        onClick={() => handleLeaveAction(selectedLeave.id, 'reject')}
                        disabled={refreshing}
                        className="w-full sm:flex-1 py-4 px-6 bg-rose-50 text-rose-600 font-black rounded-2xl hover:bg-rose-100 transition border border-rose-200 flex items-center justify-center gap-2"
                      >
                        <ThumbsDown className="h-5 w-5" /> REJECT
                      </button>
                      <button
                        onClick={() => handleLeaveAction(selectedLeave.id, 'approve')}
                        disabled={refreshing}
                        className="w-full sm:flex-[2] py-4 px-6 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition shadow-xl shadow-slate-200 flex items-center justify-center gap-2"
                      >
                        <ThumbsUp className="h-5 w-5" /> APPROVE LEAVE
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </AppLayout>
  );
};

export default PrincipalDashboard;
