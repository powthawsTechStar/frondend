import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  BookOpen,
  Calendar,
  Download,
  RefreshCw,
  ArrowUpRight,
  MoreVertical,
  Activity,
  UserPlus,
  BarChart3,
  ChevronRight,
  Zap,
  Target,
  ShieldCheck,
  LayoutGrid
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import {
  getDashboardStats,
  getPendingLeaves,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  type DashboardStats,
  type LeaveRequest
} from '../../services/hodApi';
import HodLayout from '../../components/hod/HodLayout';
import HodDashboardWidgets from '../../components/hod/HodDashboardWidgets';

const HodDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [teacherApprovedLeaves, setTeacherApprovedLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'viewOnly'>('pending');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, pendingLeavesData] = await Promise.all([
        getDashboardStats(),
        getPendingLeaves()
      ]);

      setStats(statsData);
      setPendingLeaves(pendingLeavesData.leaves || []);

      const viewOnlyData = await getAllLeaves({
        totalDays: 1,
        status: 'approved',
        teacherApprovalStatus: 'approved'
      });
      setTeacherApprovedLeaves(viewOnlyData.leaves || []);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveAction = async (leaveId: string, action: 'approve' | 'reject', comments?: string) => {
    try {
      if (action === 'approve') {
        await approveLeave(leaveId, comments);
      } else {
        await rejectLeave(leaveId, comments);
      }

      toast.success(`Leave request ${action}ed successfully`);
      fetchDashboardData();
    } catch (error) {
      console.error(`Error ${action}ing leave:`, error);
      toast.error(`Failed to ${action} leave request`);
    }
  };

  const StatCard = ({
    title,
    value,
    icon: Icon,
    color = 'indigo',
    trend,
    index
  }: {
    title: string;
    value: string | number;
    icon: any;
    color?: string;
    trend?: string;
    index: number;
  }) => (
    <div
      className="card-base p-6 md:p-10 hover-lift group relative overflow-hidden animate-in"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-500/5 rounded-bl-[60px] -mr-16 -mt-16 transition-transform group-hover:scale-110`}></div>
      <div className="flex items-start justify-between relative z-10">
        <div className={`p-4 md:p-5 rounded-[20px] md:rounded-[24px] bg-${color}-50 text-${color}-600 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-sm border border-${color}-100`}>
          <Icon className="w-6 h-6 md:w-7 md:h-7" />
        </div>
        {trend && (
          <div className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[9px] md:text-[10px] font-black tracking-[0.2em] border border-emerald-100">
            {trend.split(' ')[0]}
            <ArrowUpRight className="w-3 h-3 md:w-3.5 md:h-3.5" />
          </div>
        )}
      </div>
      <div className="mt-6 md:mt-8 relative z-10">
        <p className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter group-hover:text-indigo-600 transition-colors uppercase leading-none mb-3">{value}</p>
        <p className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">{title}</p>
      </div>
      <div className="mt-6 md:mt-8 h-1.5 w-full bg-slate-50/50 rounded-full overflow-hidden p-0.5">
        <div
          className={`h-full bg-${color}-500 rounded-full transition-all duration-[1500ms] shadow-[0_0_10px_rgba(var(--${color}-500-rgb),0.3)]`}
          style={{ width: '70%', transitionDelay: `${index * 200}ms` }}
        ></div>
      </div>
    </div>
  );

  const LeaveCard = ({ leave, index }: { leave: LeaveRequest, index: number }) => (
    <div
      className="card-base p-6 md:p-8 hover-lift group relative overflow-hidden animate-in border-slate-100/50"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="absolute top-0 right-0 w-48 h-48 bg-slate-50 opacity-0 group-hover:opacity-100 rounded-bl-[100px] -mr-16 -mt-16 transition-all duration-500"></div>

      <div className="flex flex-col sm:flex-row justify-between items-start mb-6 md:mb-8 relative z-10 gap-4">
        <div className="flex items-center gap-4 md:gap-5">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-white border border-slate-100 rounded-[20px] md:rounded-[24px] flex items-center justify-center text-xl md:text-2xl font-black text-slate-300 group-hover:border-indigo-100 group-hover:text-indigo-600 transition-all shadow-sm">
            {leave.user.name.charAt(0)}
          </div>
          <div>
            <h4 className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter group-hover:text-indigo-600 transition-colors">{leave.user.name}</h4>
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
              {leave.user.rollNumber} • LVL {leave.user.year}
            </p>
          </div>
        </div>
        <div className="flex items-center sm:flex-col sm:items-end gap-3 w-full sm:w-auto">
          <span className={`flex-1 sm:flex-none text-center px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] border ${leave.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
            leave.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
              'bg-rose-50 text-rose-600 border-rose-100'
            }`}>
            {leave.status}
          </span>
          {leave.status === 'pending' && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-[8px] md:text-[9px] font-black uppercase tracking-[0.2em] shadow-lg shadow-slate-200">
              <Zap className="w-2.5 h-2.5 md:w-3 md:h-3 text-amber-400 animate-pulse" />
              AT: {leave.currentStep}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8 relative z-10">
        <div className="p-4 md:p-5 bg-slate-50 rounded-[20px] md:rounded-[24px] border border-slate-100 group-hover:bg-white group-hover:border-indigo-50 transition-all">
          <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Transmission</p>
          <p className="text-xs md:text-sm font-black text-slate-900 uppercase tracking-tight">{leave.leaveType}</p>
        </div>
        <div className="p-4 md:p-5 bg-slate-50 rounded-[20px] md:rounded-[24px] border border-slate-100 group-hover:bg-white group-hover:border-indigo-50 transition-all">
          <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Duration</p>
          <p className="text-xs md:text-sm font-black text-slate-900 uppercase tracking-tight">
            {new Date(leave.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} — {new Date(leave.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="mb-6 md:mb-8 relative z-10">
        <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Rationale Sequence</p>
        <div className="bg-slate-50/50 p-4 md:p-6 rounded-[20px] md:rounded-[24px] border border-slate-100 italic transition-all group-hover:bg-white group-hover:shadow-inner text-xs md:text-sm text-slate-600 leading-relaxed font-medium">
          "{leave.reason}"
        </div>
      </div>

      {leave.status === 'pending' && (
        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 relative z-10 pt-2">
          <button
            onClick={() => handleLeaveAction((leave.id || leave._id) as string, 'approve')}
            className="flex-1 premium-gradient text-white px-6 py-3.5 md:px-8 md:py-4 rounded-[16px] md:rounded-[20px] text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] hover:scale-105 shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2 md:gap-3 group/btn"
          >
            <ShieldCheck className="w-4 h-4 md:w-5 md:h-5 group-hover/btn:rotate-12 transition-transform" />
            Validate
          </button>
          <button
            onClick={() => handleLeaveAction((leave.id || leave._id) as string, 'reject')}
            className="flex-1 bg-white text-rose-600 border-2 border-rose-50 px-6 py-3.5 md:px-8 md:py-4 rounded-[16px] md:rounded-[20px] text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] hover:bg-rose-50 hover:border-rose-100 transition-all flex items-center justify-center gap-2 md:gap-3"
          >
            <XCircle className="w-4 h-4 md:w-5 md:h-5" />
            Decline
          </button>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <HodLayout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-10 bg-white rounded-[48px] border border-slate-100 shadow-sm mx-auto max-w-7xl">
          <div className="relative">
            <div className="w-32 h-32 bg-indigo-50 rounded-[48px] flex items-center justify-center animate-spin-slow">
              <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full shadow-2xl"></div>
            </div>
            <Activity className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-indigo-600 animate-pulse" />
          </div>
          <div className="text-center space-y-3">
            <p className="text-3xl font-black text-slate-900 tracking-tighter">Synchronizing Department Nodes</p>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em]">ESTABLISHING SECURE VISUALIZATION LINK</p>
          </div>
        </div>
      </HodLayout>
    );
  }

  return (
    <HodLayout>
      <div className="max-w-7xl mx-auto space-y-14 animate-in pb-24">
        {/* Superior Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-12 px-2 md:px-0">
          <div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-slate-900 tracking-tighter leading-none mb-4 md:mb-6">
              Operations <span className="text-gradient">Command</span>
            </h1>
            <p className="text-slate-500 font-semibold text-lg md:text-xl max-w-2xl leading-relaxed">
              Welcome back, <span className="text-slate-900 font-black">{user?.name?.split(' ')[0]}</span>. Orchestrating the <span className="text-slate-900 font-black px-3 py-1 bg-slate-50 rounded-lg">{stats?.department}</span> division orchestration.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 md:gap-6">
            <button
              onClick={fetchDashboardData}
              className="px-6 py-4 md:px-8 md:py-5 bg-white border-2 border-slate-50 rounded-[24px] md:rounded-[32px] text-slate-600 font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-xl shadow-slate-200/50"
            >
              <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Pulse
            </button>
            <button className="px-8 py-4 md:px-10 md:py-5 premium-gradient text-white rounded-[24px] md:rounded-[32px] font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:scale-105 transition-all shadow-2xl shadow-indigo-200">
              <Download className="w-4 h-4 md:w-5 md:h-5" />
              Intelligence Report
            </button>
          </div>
        </div>

        {/* Enhanced Dashboard Widgets Integration */}
        <div className="animate-in" style={{ animationDelay: '100ms' }}>
          <HodDashboardWidgets stats={stats} />
        </div>

        {/* Core Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <StatCard
            index={0}
            title="Total Student Base"
            value={stats?.totalStudents || 0}
            icon={Users}
            color="indigo"
            trend="+5%"
          />
          <StatCard
            index={1}
            title="Faculty Strength"
            value={stats?.totalTeachers || 0}
            icon={UserPlus}
            color="emerald"
          />
          <StatCard
            index={2}
            title="Action Queue"
            value={stats?.pendingApprovals || 0}
            icon={Clock}
            color="amber"
          />
          <StatCard
            index={3}
            title="Compliance Level"
            value={stats?.leaveStats && stats.leaveStats.total > 0 ?
              `${Math.round((stats.leaveStats.approved / stats.leaveStats.total) * 100)}%` :
              '0%'
            }
            icon={TrendingUp}
            color="rose"
          />
        </div>

        {/* Main Work Area */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
          {/* Operations Center */}
          <div className="xl:col-span-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-2">
              <div className="flex items-center gap-4 md:gap-6">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-[16px] md:rounded-[20px] bg-slate-900 flex items-center justify-center text-white shadow-xl shadow-slate-200">
                  <Target className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter">Operations Hub</h2>
                <div className="hidden sm:flex h-4 bg-slate-100 rounded-full px-4 items-center">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse mr-2"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Live Stream</span>
                </div>
              </div>

              <div className="flex bg-slate-100 p-1.5 md:p-2 rounded-[20px] md:rounded-[24px] border border-slate-200/50 overflow-x-auto no-scrollbar">
                <button
                  onClick={() => setActiveTab('pending')}
                  className={`whitespace-nowrap px-4 py-2.5 md:px-8 md:py-3 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] rounded-[16px] md:rounded-[18px] transition-all duration-500 flex items-center gap-2 md:gap-3 ${activeTab === 'pending' ? 'bg-white text-indigo-600 shadow-xl shadow-indigo-100/50 scale-[1.05]' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <Activity className={`w-3 h-3 md:w-3.5 md:h-3.5 ${activeTab === 'pending' ? 'animate-pulse' : ''}`} />
                  Actionable ({pendingLeaves.length})
                </button>
                <button
                  onClick={() => setActiveTab('viewOnly')}
                  className={`whitespace-nowrap px-4 py-2.5 md:px-8 md:py-3 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] rounded-[16px] md:rounded-[18px] transition-all duration-500 flex items-center gap-2 md:gap-3 ${activeTab === 'viewOnly' ? 'bg-white text-indigo-600 shadow-xl shadow-indigo-100/50 scale-[1.05]' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <LayoutGrid className="w-3 h-3 md:w-3.5 md:h-3.5" />
                  Monitored
                </button>
              </div>
            </div>

            <div className="animate-in fade-in duration-700">
              {activeTab === 'pending' ? (
                pendingLeaves.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {pendingLeaves.map((leave, idx) => (
                      <LeaveCard key={(leave.id || leave._id) as string} leave={leave} index={idx} />
                    ))}
                  </div>
                ) : (
                  <div className="card-base py-32 flex flex-col items-center justify-center bg-slate-50/20 border-3 border-dashed border-slate-100 rounded-[48px]">
                    <div className="w-28 h-28 bg-white rounded-[44px] flex items-center justify-center shadow-2xl shadow-slate-200 mb-10 group hover:scale-110 transition-transform duration-500">
                      <CheckCircle className="w-14 h-14 text-emerald-500 group-hover:rotate-12 transition-transform" />
                    </div>
                    <p className="text-3xl font-black text-slate-900 tracking-tighter">Queue Terminated</p>
                    <p className="text-slate-400 font-black text-[11px] uppercase tracking-[0.4em] mt-3">Every protocol sequence has been addressed.</p>
                  </div>
                )
              ) : (
                teacherApprovedLeaves.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {teacherApprovedLeaves.map((leave, idx) => (
                      <div
                        key={(leave.id || leave._id) as string}
                        className="card-base p-8 hover-lift group relative overflow-hidden animate-in border-slate-100/50"
                        style={{ animationDelay: `${idx * 50}ms` }}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-bl-[60px] -mr-8 -mt-8 transition-all group-hover:scale-125 duration-700"></div>
                        <div className="relative z-10">
                          <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 text-lg font-black text-slate-300 group-hover:text-indigo-600 transition-colors">
                                {leave.user.name.charAt(0)}
                              </div>
                              <div>
                                <h4 className="text-xl font-black text-slate-900 tracking-tight leading-none mb-1">{leave.user.name}</h4>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Verified Placement • {leave.leaveType}</p>
                              </div>
                            </div>
                            <span className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 group-hover:rotate-12 transition-transform">
                              <ShieldCheck className="w-5 h-5" />
                            </span>
                          </div>
                          <p className="text-sm text-slate-500 leading-relaxed font-medium italic line-clamp-2 bg-slate-50/50 p-4 rounded-xl border border-slate-100 shadow-inner group-hover:bg-white transition-colors">"{leave.reason}"</p>
                          <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Calendar className="w-4 h-4 text-slate-300" />
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(leave.createdAt).toLocaleDateString()}</span>
                            </div>
                            <button className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-slate-200 active:scale-95 transition-all">Review Depth</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="card-base py-32 flex flex-col items-center justify-center text-center rounded-[48px] bg-slate-50/20 border-3 border-dashed border-slate-100">
                    <BookOpen className="w-20 h-20 text-slate-200 mb-8 animate-bounce" />
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em]">No active monitored instances</p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="xl:col-span-4 space-y-12">
            {/* Command Center Quick Access */}
            <div className="premium-gradient p-10 rounded-[48px] text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/20 transition-all duration-1000"></div>
              <h3 className="text-3xl font-black mb-10 tracking-tighter leading-none relative z-10 flex items-center gap-4">
                Command Center
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              </h3>
              <div className="grid grid-cols-1 gap-4 relative z-10">
                {[
                  { label: 'Intelligence Hub', icon: BarChart3, path: '/hod/analytics', color: 'bg-white/10 hover:bg-white/20' },
                  { label: 'Force Deployment', icon: Users, path: '/hod/students', color: 'bg-white/10 hover:bg-white/20' },
                  { label: 'Faculty Sector', icon: UserCheck, path: '/hod/teachers', color: 'bg-white/10 hover:bg-white/20' },
                  { label: 'Duty Scheduler', icon: Calendar, path: '/hod/leaves', color: 'bg-white/10 hover:bg-white/20' },
                ].map((btn, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(btn.path)}
                    className={`w-full ${btn.color} p-5 rounded-[24px] flex items-center justify-between group/action transition-all backdrop-blur-md border border-white/10 hover:translate-x-2`}
                  >
                    <div className="flex items-center gap-5">
                      <div className="p-3 bg-white/20 rounded-2xl group-hover/action:scale-110 group-hover/action:rotate-6 transition-all">
                        <btn.icon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-black tracking-tight uppercase tracking-[0.1em]">{btn.label}</span>
                    </div>
                    <ChevronRight className="w-5 h-5 opacity-0 group-hover/action:opacity-100 group-hover/action:translate-x-2 transition-all" />
                  </button>
                ))}
              </div>
            </div>

            {/* Department Ecosystem Visualization */}
            <div className="card-base p-10 rounded-[48px] border-slate-100/50">
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                    <LayoutGrid className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Ecosystem Depth</h3>
                </div>
                <MoreVertical className="w-5 h-5 text-slate-300 cursor-pointer hover:text-slate-600 transition-colors" />
              </div>
              <div className="space-y-10">
                {stats?.studentsByYear && Object.entries(stats.studentsByYear).map(([year, count], i) => (
                  <div key={year} className="group cursor-default">
                    <div className="flex justify-between items-end mb-4">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">Classification Pool</p>
                        <p className="text-lg font-black text-slate-700 tracking-tight">Deployment Tier-{year}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-slate-900 tracking-tighter">{count}</p>
                        <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest leading-none">Nodes</p>
                      </div>
                    </div>
                    <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden p-0.5 border border-slate-100">
                      <div
                        className="h-full rounded-full transition-all duration-[2000ms] premium-gradient shadow-lg shadow-indigo-100"
                        style={{
                          width: `${Math.min((count / (stats?.totalStudents || 1)) * 100, 100)}%`,
                          transitionDelay: `${i * 150}ms`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-14 p-10 bg-indigo-50/30 rounded-[32px] border border-indigo-100/50 text-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-white/40 translate-y-full group-hover:translate-y-0 transition-transform duration-700"></div>
                <div className="relative z-10">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-4">Operational Efficiency</p>
                  <p className="text-5xl font-black text-indigo-900 tracking-tighter leading-none mb-3">98.4%</p>
                  <p className="text-[11px] font-black text-indigo-600/60 uppercase tracking-widest flex items-center justify-center gap-2">
                    <Activity className="w-3.5 h-3.5 animate-pulse" />
                    System Health Optimized
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </HodLayout>
  );
};

export default HodDashboard;
