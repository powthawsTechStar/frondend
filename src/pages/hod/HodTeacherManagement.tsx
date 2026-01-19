import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Mail,
  Search,
  Download,
  RefreshCw,
  MoreVertical,
  Activity,
  Heart,
  TrendingUp,
  Zap,
  Globe,
  ChevronRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { getDepartmentTeachers, type Teacher } from '../../services/hodApi';
import HodLayout from '../../components/hod/HodLayout';

const HodTeacherManagement: React.FC = () => {
  const { user } = useAuth();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const data = await getDepartmentTeachers();
      setTeachers(data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
      toast.error('Failed to load teachers');
    } finally {
      setLoading(false);
    }
  };

  const filteredTeachers = teachers.filter(teacher =>
    teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10';
      case 'ON_LEAVE': return 'bg-amber-50 text-amber-600 border-amber-100 ring-amber-500/10';
      case 'INACTIVE': return 'bg-rose-50 text-rose-600 border-rose-100 ring-rose-500/10';
      default: return 'bg-slate-50 text-slate-500 border-slate-100 ring-slate-500/10';
    }
  };

  const TeacherCard = ({ teacher, index }: { teacher: Teacher, index: number }) => (
    <div
      className="card-base p-8 hover-lift group relative overflow-hidden animate-in"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/10 rounded-bl-[60px] -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>

      <div className="flex items-start justify-between relative z-10 mb-8">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-20 h-20 premium-gradient rounded-[32px] flex items-center justify-center text-white font-black text-3xl italic shadow-2xl transition-all duration-500 group-hover:rotate-6 group-hover:scale-110">
              {teacher.name.charAt(0)}
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-2xl flex items-center justify-center shadow-lg border-4 border-white">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
            </div>
          </div>
          <div>
            <h3 className="font-black text-slate-900 tracking-tighter text-2xl leading-none transition-colors group-hover:text-indigo-600">{teacher.name}</h3>
            <div className={`mt-3 inline-flex px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.15em] border ring-4 ${getStatusStyle(teacher.teacherStatus)}`}>
              {teacher.teacherStatus}
            </div>
          </div>
        </div>
        <button className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl hover:text-indigo-600 hover:bg-white transition-all flex items-center justify-center border border-transparent hover:border-indigo-100 hover:shadow-lg">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-6 relative z-10">
        <div className="flex items-center gap-5 p-5 bg-slate-50/50 rounded-[28px] border border-white hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500 group/item">
          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-slate-400 group-hover/item:text-indigo-600 shadow-sm border border-slate-100 transition-colors">
            <Mail className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0.5">Communication Node</p>
            <p className="text-sm font-bold text-slate-700 truncate">{teacher.email}</p>
          </div>
        </div>

        {teacher.subjects && teacher.subjects.length > 0 && (
          <div className="px-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
              <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Knowledge Tracks</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {teacher.subjects.slice(0, 3).map((subject, idx) => (
                <span key={idx} className="bg-white border border-slate-100 text-slate-600 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-wider shadow-sm hover:border-indigo-200 hover:text-indigo-600 transition-all cursor-default">
                  {subject}
                </span>
              ))}
              {teacher.subjects.length > 3 && (
                <span className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-2xl text-[10px] font-black hover:bg-indigo-600 hover:text-white transition-all cursor-pointer">
                  +{teacher.subjects.length - 3} MORE
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between px-2 pt-4 border-t border-slate-50">
          <div className="flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full ${teacher.lastLogin ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]' : 'bg-slate-300'}`} />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              {teacher.lastLogin ? 'SYNC ACTIVE' : 'NODE OFFLINE'}
            </span>
          </div>
          <button className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] hover:translate-x-2 transition-transform group/link">
            Intelligence <ChevronRight className="w-3.5 h-3.5 group-hover/link:animate-bounce-x" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <HodLayout>
      <div className="max-w-7xl mx-auto space-y-12 animate-in pb-20">
        {/* Elite Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div>
            <h1 className="text-6xl font-black text-slate-900 tracking-[calc(-0.05em)] leading-none mb-6">
              Teacher <span className="text-gradient">Force</span>
            </h1>
            <p className="text-slate-500 font-semibold text-xl max-w-2xl leading-relaxed">
              Orchestrating the academic vanguard of the <span className="text-slate-900 font-black tracking-tight">{user?.department}</span> department sector.
            </p>
          </div>
          <div className="flex items-center gap-5">
            <button
              onClick={fetchTeachers}
              className="px-8 py-5 bg-white border-2 border-slate-50 rounded-[32px] text-slate-600 font-black text-[11px] uppercase tracking-[0.2em] flex items-center gap-4 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-xl shadow-slate-200/50"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              Resync Nodes
            </button>
            <button className="px-10 py-5 premium-gradient text-white rounded-[32px] font-black text-[11px] uppercase tracking-[0.2em] flex items-center gap-4 hover:scale-105 transition-all shadow-2xl shadow-indigo-200">
              <Download className="w-5 h-5" />
              Dataset Export
            </button>
          </div>
        </div>

        {/* Global Control Center */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          <div className="xl:col-span-8 space-y-10">
            {/* Tactical Search */}
            <div className="bg-white rounded-[44px] border border-slate-100 p-10 shadow-sm group">
              <div className="relative">
                <Search className="absolute left-8 top-1/2 -translate-y-1/2 w-7 h-7 text-slate-200 group-focus-within:text-indigo-600 transition-all duration-500" />
                <input
                  type="text"
                  placeholder="Scan teacher identifiers by name or communication node..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-20 pr-10 py-6 bg-slate-50 border-none rounded-[32px] focus:ring-4 focus:ring-indigo-500/10 text-base font-bold transition-all placeholder:text-slate-400 placeholder:font-medium"
                />
              </div>
            </div>

            {/* Data Grid */}
            {loading ? (
              <div className="min-h-[50vh] flex flex-col items-center justify-center gap-8 bg-white rounded-[44px] border border-slate-100">
                <div className="relative">
                  <div className="w-24 h-24 bg-indigo-50 rounded-[44px] flex items-center justify-center animate-pulse">
                    <Zap className="w-10 h-10 text-indigo-600" />
                  </div>
                  <div className="absolute inset-0 border-4 border-indigo-200 rounded-[44px] animate-ping opacity-20"></div>
                </div>
                <div className="text-center space-y-2">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em] animate-pulse">Initializing Data Stream</p>
                  <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Populating Force Grid...</p>
                </div>
              </div>
            ) : filteredTeachers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredTeachers.map((teacher, idx) => (
                  <TeacherCard key={teacher.id} teacher={teacher} index={idx} />
                ))}
              </div>
            ) : (
              <div className="card-base py-40 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 bg-slate-50 rounded-[44px] flex items-center justify-center mb-10">
                  <Globe className="w-10 h-10 text-slate-200" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">No Matched Nodes</h3>
                <p className="text-slate-400 font-semibold text-lg max-w-sm mx-auto mt-4 leading-relaxed">Adjust your scanning parameters to find faculty identifiers within the department sector.</p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-10 px-10 py-5 bg-indigo-50 text-indigo-600 rounded-[32px] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-100 transition-all"
                >
                  Clear Scanning Filters
                </button>
              </div>
            )}
          </div>

          {/* Metrics Node */}
          <div className="xl:col-span-4 space-y-10">
            <div className="card-base p-12 bg-slate-900 text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/20 rounded-full -mr-40 -mt-40 blur-[100px] transition-transform duration-1000 group-hover:scale-125"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-12">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-indigo-400">Sector Analytics</h3>
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-indigo-400" />
                  </div>
                </div>

                <div className="space-y-12">
                  {[
                    { label: 'Total Force', val: teachers.length, icon: UserCheck, color: 'bg-white/10 text-indigo-400' },
                    { label: 'Active Deployment', val: teachers.filter(t => t.teacherStatus === 'ACTIVE').length, icon: TrendingUp, color: 'bg-emerald-500/20 text-emerald-400' },
                    { label: 'Recovery Status', val: teachers.filter(t => t.teacherStatus === 'ON_LEAVE').length, icon: Heart, color: 'bg-amber-400/20 text-amber-400' }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between group/metric cursor-default">
                      <div className="flex items-center gap-6">
                        <div className={`w-16 h-16 rounded-[44px] flex items-center justify-center shadow-2xl transition-all duration-500 group-hover/metric:scale-110 group-hover/metric:rotate-12 ${item.color}`}>
                          <item.icon className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="text-4xl font-black tracking-tighter leading-none mb-1">{item.val.toString().padStart(2, '0')}</p>
                          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover/metric:text-white transition-colors">{item.label}</p>
                        </div>
                      </div>
                      <MoreVertical className="w-5 h-5 text-slate-800" />
                    </div>
                  ))}
                </div>

                <div className="mt-16 pt-12 border-t border-white/5">
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">Unit Productivity</span>
                    <span className="text-xs font-black text-emerald-400 tracking-widest">UP 12.4%</span>
                  </div>
                  <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden p-0.5">
                    <div className="h-full w-[94%] bg-gradient-to-r from-emerald-500 via-indigo-500 to-purple-500 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[44px] border border-slate-100 p-12 shadow-sm text-center group hover:border-indigo-100 transition-all duration-500">
              <div className="w-24 h-24 bg-indigo-50 rounded-[44px] flex items-center justify-center mx-auto mb-8 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                <Award className="w-10 h-10 text-indigo-600" />
              </div>
              <h4 className="text-2xl font-black text-slate-900 tracking-tight mb-3">Elite Recruitment</h4>
              <p className="text-sm font-semibold text-slate-400 leading-relaxed max-w-[240px] mx-auto mb-10">Initialize new faculty on-boarding protocols for the upcoming term.</p>
              <button className="w-full py-6 bg-slate-900 text-white rounded-[32px] text-[11px] font-black uppercase tracking-[0.3em] hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200">
                New On-boarding
              </button>
            </div>
          </div>
        </div>
      </div>
    </HodLayout>
  );
};

export default HodTeacherManagement;
