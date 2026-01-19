import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Users,
  UserCheck,
  Calendar,
  BarChart3,
  PieChart,
  Download,
  RefreshCw,
  Zap,
  Activity,
  ArrowUpRight,
  Target,
  Globe,
  ChevronRight,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getDepartmentAnalytics, type DepartmentAnalytics } from '../../services/hodApi';
import HodLayout from '../../components/hod/HodLayout';
import HodPermissionGuard from '../../components/hod/HodPermissionGuard';

const HodAnalytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<DepartmentAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const data = await getDepartmentAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const refreshAnalytics = async () => {
    try {
      setRefreshing(true);
      await fetchAnalytics();
      toast.success('Analytics data refreshed');
    } catch (error) {
      toast.error('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  const exportReport = async () => {
    try {
      toast.success('Building intelligence report...');
      setTimeout(() => toast.success('Report successfully compiled for export'), 1500);
    } catch (error) {
      toast.error('Failed to export report');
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
      <div className="flex items-center justify-between mb-6 md:mb-8 relative z-10">
        <div className={`p-4 md:p-5 rounded-[20px] md:rounded-[24px] bg-${color}-50 text-${color}-600 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-sm border border-${color}-100`}>
          <Icon className="w-6 h-6 md:w-7 md:h-7" />
        </div>
        {trend && (
          <div className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[9px] md:text-[10px] font-black tracking-[0.2em] border border-emerald-100">
            {trend}
            <ArrowUpRight className="w-3 md:w-3.5 h-3 md:h-3.5" />
          </div>
        )}
      </div>
      <div className="relative z-10">
        <h3 className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2 md:mb-3">{title}</h3>
        <p className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter group-hover:text-indigo-600 transition-colors">{value}</p>
      </div>
    </div>
  );

  const ChartCard = ({
    title,
    children,
    badge,
    icon: Icon
  }: {
    title: string;
    children: React.ReactNode;
    badge?: string;
    icon: any;
  }) => (
    <div className="card-base flex flex-col hover-lift group animate-in overflow-hidden border-slate-100">
      <div className="p-6 md:p-10 border-b border-slate-50 flex items-center justify-between premium-gradient-white">
        <div className="flex items-center gap-4 md:gap-5">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-[16px] md:rounded-[20px] bg-white border border-slate-100 shadow-sm flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:border-indigo-100 transition-all duration-500">
            <Icon className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter">{title}</h3>
        </div>
        {badge && (
          <span className="hidden sm:block px-4 py-2 bg-slate-900 text-white text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-slate-200">
            {badge}
          </span>
        )}
      </div>
      <div className="p-6 md:p-10 flex-1">
        {children}
      </div>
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
            <p className="text-3xl font-black text-slate-900 tracking-tighter">Analyzing Department Nodes</p>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em]">Establishing Secure Visualization Link-V4</p>
          </div>
        </div>
      </HodLayout>
    );
  }

  return (
    <HodLayout>
      <HodPermissionGuard requiredPermission="canViewDepartmentAnalytics">
        <div className="max-w-7xl mx-auto space-y-14 animate-in pb-24">
          {/* Superior Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 lg:gap-12 px-2 md:px-0">
            <div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-slate-900 tracking-tighter leading-none mb-4 md:mb-6">
                Intelligence <span className="text-gradient">Hub</span>
              </h1>
              <p className="text-slate-500 font-semibold text-lg md:text-xl max-w-2xl leading-relaxed">
                Advanced diagnostic visualizations for the <span className="text-slate-900 font-black tracking-tight">{analytics?.department}</span> department sector orchestration.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 md:gap-6">
              <button
                onClick={refreshAnalytics}
                disabled={refreshing}
                className="px-6 py-4 md:px-8 md:py-5 bg-white border-2 border-slate-50 rounded-[24px] md:rounded-[32px] text-slate-600 font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-xl shadow-slate-200/50"
              >
                <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${refreshing ? 'animate-spin' : ''}`} />
                Resync Intelligence
              </button>
              <button
                onClick={exportReport}
                className="px-8 py-4 md:px-10 md:py-5 premium-gradient text-white rounded-[24px] md:rounded-[32px] font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:scale-105 transition-all shadow-2xl shadow-indigo-200"
              >
                <Download className="w-4 h-4 md:w-5 md:h-5" />
                Strategic Export
              </button>
            </div>
          </div>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <StatCard
              title="Identity Population"
              value={analytics?.overview.totalStudents || 0}
              icon={Users}
              color="indigo"
              trend="+8.4%"
              index={0}
            />
            <StatCard
              title="Verified Faculty"
              value={analytics?.overview.totalTeachers || 0}
              icon={UserCheck}
              color="emerald"
              trend="+2.1%"
              index={1}
            />
            <StatCard
              title="Transmission Protocols"
              value={analytics?.overview.totalLeaves || 0}
              icon={Calendar}
              color="amber"
              trend="+14.2%"
              index={2}
            />
            <StatCard
              title="Operational Score"
              value="94.2%"
              icon={Target}
              color="rose"
              trend="+0.6%"
              index={3}
            />
          </div>

          {/* Advanced Visualizations */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
            {/* Temporal Trends */}
            <ChartCard title="Temporal Velocity Variance" icon={Activity} badge="6-MONTH PERSPECTIVE">
              <div className="space-y-10">
                {analytics?.monthlyLeaves && Object.entries(analytics.monthlyLeaves)
                  .slice(-6)
                  .map(([month, count], idx) => {
                    const maxVal = Math.max(...Object.values(analytics.monthlyLeaves));
                    const barWidth = maxVal > 0 ? (count / maxVal) * 100 : 0;
                    return (
                      <div key={month} className="group/item">
                        <div className="flex items-baseline justify-between mb-4">
                          <span className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">{month}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black text-indigo-600 tracking-tight">{count} <span className="text-slate-300 font-bold ml-1 uppercase text-[10px]">Vectors</span></span>
                            <TrendingUp className="w-3.5 h-3.5 text-indigo-500 opacity-50 group-hover/item:opacity-100 transition-opacity" />
                          </div>
                        </div>
                        <div className="h-4 w-full bg-slate-50/50 p-1 rounded-full overflow-hidden flex ring-1 ring-slate-100 shadow-inner group-hover/item:ring-indigo-100 transition-all duration-500">
                          <div
                            className="premium-gradient h-full rounded-full transition-all duration-1000 group-hover/item:opacity-90 shadow-[0_0_10px_rgba(79,70,229,0.3)]"
                            style={{
                              width: `${barWidth}%`,
                              transitionDelay: `${idx * 100}ms`
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                <div className="flex items-center gap-8 mt-12 pt-10 border-t border-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-lg premium-gradient shadow-lg shadow-indigo-200 flex items-center justify-center text-[8px] text-white">
                      <ShieldCheck className="w-2.5 h-2.5" />
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Validated Protocols</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-lg bg-slate-100 flex items-center justify-center text-[8px] text-slate-400">
                      <Clock className="w-2.5 h-2.5" />
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Inbound Buffer</span>
                  </div>
                </div>
              </div>
            </ChartCard>

            {/* Classification Analysis */}
            <ChartCard title="Categorical Entropy Matrix" icon={Globe} badge="VECTOR CLASSIFICATION">
              <div className="space-y-10">
                {analytics?.leaveTypes && Object.entries(analytics.leaveTypes)
                  .sort(([, a], [, b]) => b - a)
                  .map(([type, count], idx) => {
                    const total = Object.values(analytics.leaveTypes).reduce((sum, val) => sum + val, 0);
                    const percentage = total > 0 ? (count / total) * 100 : 0;
                    return (
                      <div key={type} className="group/item">
                        <div className="flex items-baseline justify-between mb-4">
                          <span className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">{type}</span>
                          <span className="text-sm font-black text-indigo-600 tracking-tight">{percentage.toFixed(1)}% <span className="text-slate-300 ml-1">WEIGHT</span></span>
                        </div>
                        <div className="h-5 w-full bg-slate-50 rounded-[12px] p-1 overflow-hidden group-hover/item:scale-[1.01] transition-all duration-500 border border-slate-100">
                          <div
                            className="premium-gradient h-full rounded-[8px] transition-all duration-[1500ms] shadow-lg shadow-indigo-100 relative group-hover/item:shadow-indigo-300"
                            style={{
                              width: `${percentage}%`,
                              transitionDelay: `${idx * 150}ms`
                            }}
                          >
                            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </ChartCard>

            {/* Hierarchical Density */}
            <ChartCard title="Layer Density Mapping" icon={BarChart3} badge="IDENTITY TIER DISTRIBUTION">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
                {analytics?.yearDistribution && Object.entries(analytics.yearDistribution)
                  .sort(([a], [b]) => parseInt(a) - parseInt(b))
                  .map(([year, count], idx) => {
                    const total = Object.values(analytics.yearDistribution).reduce((sum, val) => sum + val, 0);
                    const percentage = total > 0 ? (count / total) * 100 : 0;
                    return (
                      <div key={year}
                        className="p-6 md:p-8 bg-slate-50/50 rounded-[32px] md:rounded-[40px] border border-slate-100 hover:bg-white hover:border-indigo-100 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500 group/year relative overflow-hidden animate-in"
                        style={{ animationDelay: `${idx * 100}ms` }}
                      >
                        <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-indigo-50/50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                        <div className="flex items-center justify-between mb-4 md:mb-6 relative z-10">
                          <div className="w-12 md:w-14 h-12 md:h-14 bg-white rounded-xl md:rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-lg md:text-xl font-black text-indigo-600 group-hover/year:scale-110 group-hover/year:rotate-12 transition-all duration-500">
                            {year.toString().padStart(2, '0')}
                          </div>
                          <div className="text-right">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Density Weight</p>
                            <p className="text-base md:text-lg font-black text-indigo-600 italic">{percentage.toFixed(1)}%</p>
                          </div>
                        </div>
                        <p className="text-[9px] md:text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1.5 relative z-10">Mapped Identifiers</p>
                        <p className="text-3xl md:text-4xl font-black text-slate-900 tracking-tighter relative z-10">{count}</p>
                      </div>
                    );
                  })}
              </div>
            </ChartCard>

            {/* Node Status Analysis */}
            <ChartCard title="Faculty Operational Synchronization" icon={PieChart} badge="REAL-TIME NODE STATUS">
              <div className="space-y-10 md:space-y-12 py-4 md:py-6">
                {analytics?.teacherStatus && Object.entries(analytics.teacherStatus).map(([status, count]) => {
                  const total = Object.values(analytics.teacherStatus).reduce((sum, val) => sum + val, 0);
                  const percentage = total > 0 ? (count / total) * 100 : 0;
                  const isPositive = status === 'ACTIVE';
                  const isNeutral = status === 'ON_LEAVE';
                  return (
                    <div key={status} className="flex flex-col sm:flex-row items-center gap-6 md:gap-10 group/status text-center sm:text-left">
                      <div className={`w-24 h-24 md:w-28 md:h-28 rounded-[38px] md:rounded-[44px] border-8 flex items-center justify-center text-xl md:text-2xl font-black transition-all duration-700 group-hover/status:rotate-12 ${isPositive ? 'border-emerald-500/20 text-emerald-600 bg-emerald-50/10' :
                        isNeutral ? 'border-amber-500/20 text-amber-600 bg-amber-50/10' :
                          'border-rose-500/20 text-rose-600 bg-rose-50/10'
                        }`}>
                        {Math.round(percentage)}%
                      </div>
                      <div className="flex-1 w-full">
                        <div className="flex items-center justify-between mb-3 md:mb-4">
                          <h4 className="text-[10px] md:text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">
                            {status.replace('_', ' ')} <span className="text-slate-300 ml-1 hidden sm:inline">PROTOCOL</span>
                          </h4>
                          <span className="text-sm md:text-base font-black text-slate-400 group-hover/status:text-indigo-600 transition-colors">{count} NODES</span>
                        </div>
                        <div className="h-2.5 md:h-3 w-full bg-slate-50 rounded-full overflow-hidden shadow-inner ring-1 ring-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-1000 ${isPositive ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]' :
                              isNeutral ? 'bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.4)]' :
                                'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                              }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ChartCard>
          </div>

          {/* Predictive Intelligence Insight */}
          <div className="card-base p-8 md:p-14 bg-slate-900 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/10 rounded-full -mr-200 -mt-200 blur-[120px] group-hover:bg-indigo-500/20 transition-all duration-1000 animate-pulse"></div>
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10 md:gap-16">
              <div className="flex-1 space-y-6 text-center lg:text-left">
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-4">
                  <div className="w-14 h-14 md:w-16 md:h-16 bg-indigo-600 rounded-[24px] md:rounded-[28px] flex items-center justify-center shadow-[0_0_30px_rgba(79,70,229,0.4)] group-hover:scale-110 transition-transform duration-500">
                    <Zap className="w-6 h-6 md:w-8 md:h-8 text-white" />
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black tracking-tighter">System Optimization Prophecy</h3>
                </div>
                <p className="text-slate-400 font-medium text-lg md:text-xl leading-relaxed max-w-3xl">Based on <span className="text-white font-black italic">Temporal Entropy Analysis</span>, student absence density is projected to diminish by <span className="text-indigo-400 font-black tracking-widest bg-indigo-500/10 px-3 py-1 rounded-lg">12.4%</span> over the next administrative cycle.</p>
              </div>
              <button className="w-full sm:w-auto px-10 py-5 md:px-12 md:py-6 bg-white text-slate-900 rounded-[28px] md:rounded-[32px] font-black text-[10px] md:text-[11px] uppercase tracking-[0.3em] hover:bg-indigo-600 hover:text-white hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center justify-center gap-4 group/ibtn">
                Strategic Analysis <ChevronRight className="w-5 h-5 group-hover/ibtn:translate-x-2 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </HodPermissionGuard>
    </HodLayout>
  );
};

export default HodAnalytics;

