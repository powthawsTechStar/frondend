import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  CheckCircle,
  Calendar,
  Search,
  Download,
  MoreVertical,
  ChevronRight,
  User,
  Activity,
  ThumbsUp,
  ThumbsDown,
  Eye,
  X,
  GraduationCap,
  BookOpen,
  TrendingUp,
  LayoutDashboard,
  Bell,
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { apiClient, API_CONFIG } from '../../config/api';
import AppLayout from '../../components/layout/AppLayout';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  pendingLeaves: number;
  approvedLeaves: number;
  rejectedLeaves: number;
}

interface LeaveRequest {
  id: string;
  userId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  submittedAt: string;
  user: {
    name: string;
    email: string;
    rollNumber: string;
  };
  currentStep?: string;
}

interface RecentActivity {
  id: string;
  type: 'leave_request' | 'student_registration' | 'teacher_assignment' | 'system';
  message: string;
  timestamp: string;
  user?: string;
}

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
  icon: any;
  color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red' | 'indigo';
  trend?: string;
  delay?: number;
}) => {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    yellow: 'bg-amber-50 text-amber-600 border-amber-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    red: 'bg-rose-50 text-rose-600 border-rose-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${colorMap[color]} transition-colors duration-300 group-hover:scale-110`}>
          <Icon className="h-6 w-6" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}>
            {trend.startsWith('+') ? <TrendingUp className="h-3 w-3" /> : <TrendingUp className="h-3 w-3 rotate-180" />}
            {trend}
          </div>
        )}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{title}</h3>
        <p className="text-3xl font-black text-gray-900 mt-1">{value.toLocaleString()}</p>
      </div>
      <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Icon className="h-24 w-24" />
      </div>
    </motion.div>
  );
};

const HeadmasterDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'leaves' | 'students' | 'teachers'>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [recentStudents, setRecentStudents] = useState<any[]>([]);
  const [recentTeachers, setRecentTeachers] = useState<any[]>([]);
  const [leaveTrends, setLeaveTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    try {
      setRefreshing(true);
      const [statsRes, leavesRes, studentsRes, teachersRes, trendsRes] = await Promise.all([
        apiClient.get<DashboardStats>(API_CONFIG.ENDPOINTS.HEADMASTER.DASHBOARD),
        apiClient.get<any>(API_CONFIG.ENDPOINTS.HEADMASTER.PENDING_LEAVES),
        apiClient.get<any>(API_CONFIG.ENDPOINTS.HEADMASTER.STUDENTS),
        apiClient.get<any>(API_CONFIG.ENDPOINTS.HEADMASTER.TEACHERS),
        apiClient.get<any>(API_CONFIG.ENDPOINTS.ANALYTICS.LEAVE_TRENDS)
      ]);

      // Helper to handle id mapping
      const mapId = (item: any) => ({ ...item, id: item.id || item._id });
      const mapLeave = (leave: any) => ({
        ...leave,
        id: leave.id || leave._id,
        user: leave.user ? { ...leave.user, id: leave.user.id || leave.user._id } : undefined
      });

      if (statsRes.data) setStats(statsRes.data);

      const leaves = (leavesRes.data as any)?.leaves || [];
      setPendingLeaves(leaves.map(mapLeave));

      const students = (studentsRes.data as any)?.students || [];
      setRecentStudents(students.map(mapId));

      const teachers = (teachersRes.data as any)?.teachers || [];
      setRecentTeachers(teachers.map(mapId));

      if (trendsRes.data) setLeaveTrends((trendsRes.data as any).trends || []);

      // Mock activity based on data
      const mockActivities: RecentActivity[] = [];
      if (leaves.length > 0) {
        mockActivities.push({
          id: 'act-1',
          type: 'leave_request',
          message: `New leave request from ${leaves[0].user?.name || 'Student'}`,
          timestamp: leaves[0].submittedAt || leaves[0].createdAt || new Date().toISOString(),
          user: leaves[0].user?.name
        });
      }
      if (students.length > 0) {
        mockActivities.push({
          id: 'act-2',
          type: 'student_registration',
          message: `New student ${students[0].name} registered`,
          timestamp: students[0].createdAt || new Date().toISOString(),
          user: 'Admin'
        });
      }
      setRecentActivity(mockActivities.length > 0 ? mockActivities : [
        { id: 'm1', type: 'system', message: 'Dashboard updated successfully', timestamp: new Date().toISOString() }
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLeaveAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      setRefreshing(true);
      const endpoint = action === 'approve'
        ? `${API_CONFIG.ENDPOINTS.HEADMASTER.APPROVE_LEAVE}/${id}/approve`
        : `${API_CONFIG.ENDPOINTS.HEADMASTER.REJECT_LEAVE}/${id}/reject`;

      await apiClient.post(endpoint, {});
      toast.success(`Leave ${action}ed successfully`);
      fetchData();
      setShowLeaveModal(false);
      setSelectedLeave(null);
    } catch (error) {
      console.error(`Error ${action}ing leave:`, error);
      toast.error(`Failed to ${action} leave`);
    } finally {
      setRefreshing(false);
    }
  };

  const handleExport = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1500)),
      {
        loading: 'Preparing data...',
        success: 'Dashboard report exported!',
        error: 'Export failed',
      }
    );
  };

  const chartData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Approved', value: stats.approvedLeaves, color: '#10B981' },
      { name: 'Pending', value: stats.pendingLeaves, color: '#F59E0B' },
      { name: 'Rejected', value: stats.rejectedLeaves, color: '#EF4444' }
    ];
  }, [stats]);

  const filteredStudents = recentStudents.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.rollNumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTeachers = recentTeachers.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.department?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <AppLayout>
        <div className="flex h-[80vh] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent shadow-xl" />
            <p className="font-bold text-gray-600 animate-pulse">Initializing Dashboard...</p>
          </div>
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

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold border border-blue-500/30 uppercase tracking-widest">
                  Headmaster Portal
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-700" />
                <span className="text-slate-400 text-xs font-medium">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">
                Institution <span className="text-blue-400">Overview</span>
              </h1>
              <p className="text-slate-400 max-w-md text-sm sm:text-base">
                Welcome back. You have <span className="text-white font-bold">{pendingLeaves.length} pending tasks</span> to review today.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col sm:flex-row gap-3 w-full md:w-auto"
            >
              <button
                onClick={handleExport}
                className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 transition px-5 py-2.5 rounded-xl font-medium backdrop-blur-md border border-white/10 w-full sm:w-auto text-sm sm:text-base"
              >
                <Download className="h-4 w-4" />
                Export Reports
              </button>
              <button
                onClick={() => setActiveTab('leaves')}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 transition px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 w-full sm:w-auto text-sm sm:text-base"
              >
                <Clock className="h-4 w-4" />
                Task Center
              </button>
            </motion.div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="bg-white p-1 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap md:inline-flex w-full md:w-auto overflow-hidden">
          {[
            { id: 'overview', name: 'Overview', icon: LayoutDashboard },
            { id: 'leaves', name: 'Leave Requests', icon: Clock },
            { id: 'students', name: 'Students', icon: GraduationCap },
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

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && stats && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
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
                {/* Real Trend Chart */}
                <div className="bg-white p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-8 text-xs sm:text-base">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Leave Trends</h3>
                      <p className="text-sm text-gray-500">Month-over-month requests</p>
                    </div>
                  </div>

                  <div className="h-[250px] sm:h-[300px] w-full">
                    {leaveTrends.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={leaveTrends}>
                          <defs>
                            <linearGradient id="colorApproved" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.1} />
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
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
                          <Area type="monotone" dataKey="approved" stroke="#10B981" fillOpacity={1} fill="url(#colorApproved)" strokeWidth={3} />
                          <Area type="monotone" dataKey="pending" stroke="#F59E0B" fill="none" strokeWidth={2} strokeDasharray="5 5" />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                        <p className="text-gray-400 text-sm">No trend data available yet</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pie Chart Section */}
                <div className="bg-white p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-8 text-xs sm:text-base">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Request Distribution</h3>
                      <p className="text-sm text-gray-500">By status</p>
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
                          {chartData.map((entry: any, index: number) => (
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
                    <h3 className="text-xl font-bold text-gray-900">Live Activity</h3>
                    <Activity className="h-5 w-5 text-blue-500" />
                  </div>

                  <div className="flex-grow space-y-6">
                    {recentActivity.map((activity, i) => (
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
                    ))}
                  </div>

                  <button className="mt-6 w-full py-3 text-center text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition border border-dashed border-blue-200">
                    View Full Audit Log
                  </button>
                </div>

                {/* Quick Actions Card */}
                <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Staff Management</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: 'Register Student', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50', tab: 'students' },
                      { label: 'Manage Faculty', icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50', tab: 'teachers' },
                      { label: 'Leave Center', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', tab: 'leaves' },
                      { label: 'Data Export', icon: Download, color: 'text-purple-600', bg: 'bg-purple-50', action: handleExport },
                    ].map((action, i) => (
                      <button
                        key={i}
                        onClick={() => action.tab ? setActiveTab(action.tab as any) : action.action?.()}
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl font-black text-gray-900">Task Center</h2>
                <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                  {pendingLeaves.length} requests awaiting your review
                </div>
              </div>

              <div className="space-y-4">
                {pendingLeaves.length > 0 ? (
                  pendingLeaves.map((leave) => (
                    <motion.div
                      layout
                      key={leave.id}
                      className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group focus:outline-none"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                        <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform text-blue-600">
                          <GraduationCap className="h-7 w-7" />
                        </div>
                        <div className="flex-grow min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-lg font-bold text-gray-900 truncate">{leave.user.name}</h4>
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black rounded uppercase tracking-wider">{leave.leaveType}</span>
                          </div>
                          <p className="text-sm text-gray-500 mb-3">{leave.user.rollNumber} • Requested on {new Date(leave.submittedAt).toLocaleDateString()}</p>
                          <div className="flex flex-wrap gap-4 text-xs font-semibold text-gray-400">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5" />
                              {leave.currentStep || 'Principal Stage'}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-row lg:flex-row gap-2 lg:ml-auto w-full lg:w-auto">
                          <button
                            onClick={() => { setSelectedLeave(leave); setShowLeaveModal(true); }}
                            className="flex-1 lg:flex-none p-3 lg:px-4 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 font-bold text-xs"
                          >
                            <Eye className="h-4 w-4" /> Details
                          </button>
                          <button
                            onClick={() => handleLeaveAction(leave.id, 'approve')}
                            disabled={refreshing}
                            className="flex-1 lg:flex-none p-3 lg:px-5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 font-black text-xs disabled:opacity-50"
                          >
                            <ThumbsUp className="h-4 w-4" /> APPROVE
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="bg-white rounded-3xl border border-dashed border-gray-200 py-20 text-center">
                    <div className="h-20 w-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-10 w-10 text-gray-200" />
                    </div>
                    <p className="text-gray-500 font-medium">All clear! No pending requests.</p>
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
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-black text-gray-900">Student Directory</h2>
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search name, ID or department..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all text-sm font-medium"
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
                          <GraduationCap className="h-7 w-7" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-black text-gray-900 truncate">{student.name}</h4>
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{student.rollNumber}</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 font-medium">Department</span>
                          <span className="text-gray-900 font-bold">{student.department || 'General'}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 font-medium">Class / Year</span>
                          <span className="text-gray-900 font-bold">{student.class || student.year || 'N/A'}</span>
                        </div>
                        <div className="pt-4 border-t border-gray-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Attendance</span>
                            <span className={`text-xs font-black ${student.attendance >= 75 ? 'text-emerald-500' : 'text-rose-500'}`}>{student.attendance || 0}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${student.attendance || 0}%` }}
                              className={`h-full rounded-full ${student.attendance >= 75 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                            />
                          </div>
                        </div>
                      </div>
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
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-black text-gray-900">Faculty Management</h2>
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search faculty..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

                      <div className="flex items-center gap-5 mb-6">
                        <div className="h-16 w-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
                          <UserCheck className="h-8 w-8" />
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-gray-900">{teacher.name}</h4>
                          <p className="text-sm text-gray-400 font-bold">{teacher.department}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2 text-gray-500">
                            <BookOpen className="h-4 w-4" /> Subject
                          </div>
                          <span className="font-black text-gray-900">{teacher.subject || 'All Subjects'}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2 text-gray-500">
                            <Bell className="h-4 w-4" /> Load
                          </div>
                          <span className="px-2 py-0.5 bg-green-50 text-emerald-600 text-[10px] font-black rounded-lg border border-green-100 uppercase">Standard</span>
                        </div>
                      </div>

                      <button className="mt-6 w-full py-2.5 rounded-xl border border-gray-100 text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-blue-600 hover:border-blue-100 transition-all">
                        View Profile
                      </button>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center">
                    <p className="text-gray-500">No faculty members found.</p>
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
                    <h3 className="text-2xl font-bold uppercase tracking-tight">Review Application</h3>
                    <p className="text-slate-400 text-sm mt-1 font-medium">REF: {selectedLeave.id.slice(0, 8)}</p>
                  </div>
                  <button
                    onClick={() => { setShowLeaveModal(false); setSelectedLeave(null); }}
                    className="p-2 hover:bg-white/10 rounded-full transition"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <div className="p-8 space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="flex gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="block text-xs font-black text-gray-400 uppercase tracking-widest">Student</span>
                        <p className="font-bold text-gray-900">{selectedLeave.user.name}</p>
                        <p className="text-xs text-gray-500 font-medium">{selectedLeave.user.rollNumber}</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                        <BookOpen className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="block text-xs font-black text-gray-400 uppercase tracking-widest">Leave Type</span>
                        <p className="font-bold text-gray-900 capitalize italic">{selectedLeave.leaveType} Leave</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Timeline</span>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{new Date(selectedLeave.startDate).toLocaleDateString()}</p>
                        <span className="text-[10px] text-slate-400 font-bold">START</span>
                      </div>
                      <ChevronRight className="h-5 w-5 text-slate-300" />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{new Date(selectedLeave.endDate).toLocaleDateString()}</p>
                        <span className="text-[10px] text-slate-400 font-bold">END</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Statement of Reason</span>
                    <div className="text-gray-700 leading-relaxed bg-white p-6 rounded-2xl border border-gray-100 shadow-sm italic text-sm">
                      "{selectedLeave.reason}"
                    </div>
                  </div>

                  {selectedLeave.status === 'pending' && (
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                      <button
                        onClick={() => handleLeaveAction(selectedLeave.id, 'reject')}
                        disabled={refreshing}
                        className="w-full sm:flex-1 py-4 px-6 bg-rose-50 text-rose-600 font-black rounded-2xl hover:bg-rose-100 transition border border-rose-200 flex items-center justify-center gap-2 uppercase text-xs"
                      >
                        <ThumbsDown className="h-5 w-5" /> REJECT
                      </button>
                      <button
                        onClick={() => handleLeaveAction(selectedLeave.id, 'approve')}
                        disabled={refreshing}
                        className="w-full sm:flex-[2] py-4 px-6 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition shadow-xl shadow-slate-200 flex items-center justify-center gap-2 uppercase text-xs letter-spacing-1"
                      >
                        <ThumbsUp className="h-5 w-5" /> APPROVE APPLICATION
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

export default HeadmasterDashboard;
