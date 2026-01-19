import React, { useState } from 'react';
import {
  TrendingUp,
  Users,
  Clock,
  AlertTriangle,
  BookOpen,
  Award,
  Target,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Star,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

interface WidgetProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  badge?: string;
}

const Widget: React.FC<WidgetProps> = ({ title, children, className = '', badge }) => (
  <div className={`card-base p-8 hover-lift group relative overflow-hidden ${className}`}>
    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/20 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
    <div className="flex items-center justify-between mb-8 relative z-10">
      <h3 className="text-xl font-black text-slate-900 tracking-tight">{title}</h3>
      {badge && (
        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full">
          {badge}
        </span>
      )}
    </div>
    <div className="relative z-10">{children}</div>
  </div>
);

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon: any;
  color: string;
  subtitle?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  color,
  subtitle
}) => (
  <div className="bg-white rounded-[32px] p-8 border border-slate-100 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500 group">
    <div className="flex items-start justify-between">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color} shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      {change !== undefined && (
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-wider ${changeType === 'increase' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
          }`}>
          {changeType === 'increase' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
          {Math.abs(change)}%
        </div>
      )}
    </div>
    <div className="mt-6">
      <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</p>
      <p className="text-3xl font-black text-slate-900 mt-1 tracking-tighter">{value}</p>
      {subtitle && <p className="text-xs font-semibold text-slate-400 mt-2 italic">{subtitle}</p>}
    </div>
  </div>
);

interface HodDashboardWidgetsProps {
  stats: any;
}

const HodDashboardWidgets: React.FC<HodDashboardWidgetsProps> = ({ stats }) => {
  const [recentActivities] = useState([
    { id: 1, type: 'leave_approved', message: 'System confirmed leave grant for Final Year batch.', time: '2m ago', icon: ShieldCheck, color: 'bg-emerald-50 text-emerald-600' },
    { id: 2, type: 'student_enrolled', message: 'Intelligence Node: 12 New Student Identifiers synced.', time: '14m ago', icon: Zap, color: 'bg-indigo-50 text-indigo-600' },
    { id: 3, type: 'deadline_approaching', message: 'Critical Alert: Faculty Grade Entry window closing.', time: '1h ago', icon: AlertTriangle, color: 'bg-rose-50 text-rose-600' },
    { id: 4, type: 'meeting_scheduled', message: 'Council: HOD Sync scheduled for Tomorrow 09:00.', time: '3h ago', icon: Star, color: 'bg-amber-50 text-amber-600' }
  ]);

  const [topPerformers] = useState([
    { name: 'Dr. Sarah Connor', score: 98, trend: 'up', expertise: 'Quantum Computing' },
    { name: 'Prof. James Hook', score: 94, trend: 'up', expertise: 'Structural Engine' },
    { name: 'Dr. Elena Gilbert', score: 91, trend: 'down', expertise: 'Biotechnology' },
    { name: 'Prof. Robert Ford', score: 88, trend: 'up', expertise: 'Neural Nets' }
  ]);

  return (
    <div className="space-y-10">
      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <MetricCard
          title="Unit Velocity"
          value="94.2%"
          change={12}
          changeType="increase"
          icon={Target}
          color="premium-gradient"
          subtitle="Department efficiency index"
        />
        <MetricCard
          title="Active Tracks"
          value="24"
          change={8}
          changeType="increase"
          icon={Activity}
          color="bg-slate-900"
          subtitle="Ongoing academic research"
        />
        <MetricCard
          title="Task Compliance"
          value="89%"
          change={2}
          changeType="decrease"
          icon={Award}
          color="bg-indigo-600"
          subtitle="Assignment delivery rate"
        />
        <MetricCard
          title="Sync Status"
          value="Online"
          icon={Zap}
          color="bg-emerald-500"
          subtitle="Real-time faculty connection"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Performance Trends */}
        <Widget title="Growth Matrix" className="lg:col-span-12 xl:col-span-7" badge="LIVE TREND">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-8">
              {[
                { label: 'Student Acquisition', val: 78, color: 'from-indigo-500 to-blue-500', trend: '+14%' },
                { label: 'Faculty Retention', val: 92, color: 'from-emerald-500 to-teal-500', trend: '+5%' },
                { label: 'Curriculum Depth', val: 64, color: 'from-amber-500 to-orange-500', trend: '-2%' },
                { label: 'Industry Connect', val: 85, color: 'from-violet-500 to-purple-500', trend: '+22%' },
              ].map((item, idx) => (
                <div key={idx} className="group cursor-default">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-900 transition-colors">{item.label}</span>
                    <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-lg">{item.trend}</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-50 rounded-full overflow-hidden shadow-inner relative">
                    <div
                      className={`h-full rounded-full transition-all duration-[1.5s] ease-out bg-gradient-to-r ${item.color}`}
                      style={{ width: `${item.val}%` }}
                    >
                      <div className="absolute top-0 right-0 h-full w-2 bg-white/20 animate-pulse"></div>
                    </div>
                  </div>
                  <div className="flex justify-end mt-2">
                    <span className="text-[10px] font-black text-slate-900 tracking-tighter">{item.val}/100</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-50/50 rounded-[32px] p-8 border border-white flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl mb-6 relative group">
                <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-10"></div>
                <TrendingUp className="w-8 h-8 text-indigo-600 relative z-10 transition-transform group-hover:scale-125" />
              </div>
              <h4 className="text-2xl font-black text-slate-900 mb-2">Predictive Success</h4>
              <p className="text-xs font-semibold text-slate-400 leading-relaxed max-w-[200px]">Department trajectory shows a 12% improvement by next quarter.</p>
              <button className="mt-8 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-indigo-600 transition-all shadow-sm">
                View Data Pool
              </button>
            </div>
          </div>
        </Widget>

        {/* Global Activity Feed */}
        <Widget title="Global Pulse" className="lg:col-span-12 xl:col-span-5">
          <div className="space-y-6">
            {recentActivities.map((activity) => {
              const Icon = activity.icon;
              return (
                <div key={activity.id} className="flex items-center gap-5 group cursor-default">
                  <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center transition-all group-hover:scale-110 ${activity.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">{activity.message}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{activity.time}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-200 group-hover:text-indigo-400 transition-all group-hover:translate-x-1" />
                </div>
              );
            })}
          </div>
          <button className="w-full mt-10 p-4 border-2 border-dashed border-slate-100 rounded-3xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 hover:border-indigo-100 hover:text-indigo-400 transition-all">
            Initialize Full Trace
          </button>
        </Widget>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Elite Faculty */}
        <Widget title="Elite Faculty">
          <div className="space-y-5">
            {topPerformers.map((performer, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-white hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center text-white font-black text-xs italic shadow-lg">
                    {performer.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900 tracking-tight">{performer.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{performer.expertise}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-sm font-black text-slate-900 leading-none">{performer.score}</span>
                  <span className="text-[8px] font-black uppercase tracking-tighter text-emerald-500">PTX INDEX</span>
                </div>
              </div>
            ))}
          </div>
        </Widget>

        {/* Sync Coverage */}
        <Widget title="Sync Coverage" className="lg:col-span-2">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Personnel', val: stats?.totalStudents || 0, icon: Users, color: 'from-blue-500 to-indigo-500' },
              { label: 'Courseware', val: 15, icon: BookOpen, color: 'from-emerald-500 to-teal-500' },
              { label: 'Protocol Queue', val: stats?.pendingApprovals || 0, icon: Clock, color: 'from-amber-500 to-orange-500' },
              { label: 'Elite Accords', val: 8, icon: Award, color: 'from-rose-500 to-pink-500' },
            ].map((stat, i) => (
              <div key={i} className="text-center p-6 bg-slate-50/30 rounded-3xl border border-white hover-lift">
                <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-100`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <p className="text-3xl font-black text-slate-900 tracking-tighter mb-1">{stat.val}</p>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              </div>
            ))}
          </div>
        </Widget>
      </div>
    </div>
  );
};

export default HodDashboardWidgets;
