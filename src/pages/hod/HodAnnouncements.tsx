import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Plus,
  Edit3,
  Trash2,
  Calendar,
  CheckCircle,
  Send,
  Filter,
  Search,
  Zap,
  ShieldAlert,
  GraduationCap,
  Settings,
  Eye,
  X,
  Target,
  Clock,
  MessageSquare,
  Users,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import HodLayout from '../../components/hod/HodLayout';
import HodPermissionGuard from '../../components/hod/HodPermissionGuard';

interface Announcement {
  _id: string;
  title: string;
  content: string;
  type: 'general' | 'urgent' | 'academic' | 'administrative';
  targetAudience: 'all' | 'students' | 'teachers' | 'specific';
  specificTargets?: string[];
  priority: 'low' | 'medium' | 'high';
  status: 'draft' | 'published' | 'archived';
  publishDate: string;
  expiryDate?: string;
  createdBy: {
    name: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
  views: number;
  reactions: {
    likes: number;
    acknowledged: number;
  };
}

const HodAnnouncements: React.FC = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    type: 'general',
    targetAudience: 'all',
    priority: 'medium'
  });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const mockAnnouncements: Announcement[] = [
        {
          _id: '1',
          title: 'Mid-Semester Examination Schedule',
          content: 'The mid-semester examinations for all courses will be conducted from March 15-22, 2024. Please check the detailed schedule on the department notice board.',
          type: 'academic',
          targetAudience: 'students',
          priority: 'high',
          status: 'published',
          publishDate: '2024-03-01T09:00:00Z',
          expiryDate: '2024-03-25T23:59:59Z',
          createdBy: { name: user?.name || 'HOD', role: 'hod' },
          createdAt: '2024-03-01T09:00:00Z',
          updatedAt: '2024-03-01T09:00:00Z',
          views: 156,
          reactions: { likes: 23, acknowledged: 89 }
        },
        {
          _id: '2',
          title: 'Faculty Meeting - March 10',
          content: 'All faculty members are requested to attend the monthly department meeting on March 10, 2024, at 2:00 PM in Conference Room A.',
          type: 'administrative',
          targetAudience: 'teachers',
          priority: 'medium',
          status: 'published',
          publishDate: '2024-03-05T10:00:00Z',
          createdBy: { name: user?.name || 'HOD', role: 'hod' },
          createdAt: '2024-03-05T10:00:00Z',
          updatedAt: '2024-03-05T10:00:00Z',
          views: 45,
          reactions: { likes: 12, acknowledged: 34 }
        }
      ];
      setAnnouncements(mockAnnouncements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'urgent': return 'bg-rose-50 text-rose-600 border-rose-100 ring-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.1)]';
      case 'academic': return 'bg-indigo-50 text-indigo-600 border-indigo-100 ring-indigo-500/10 shadow-[0_0_15px_rgba(79,70,229,0.1)]';
      case 'administrative': return 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.1)]';
      default: return 'bg-slate-50 text-slate-500 border-slate-100 ring-slate-500/10';
    }
  };

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high': return { icon: ShieldAlert, color: 'text-rose-500', label: 'CRITICAL', bg: 'bg-rose-50' };
      case 'medium': return { icon: Zap, color: 'text-amber-500', label: 'ELEVATED', bg: 'bg-amber-50' };
      default: return { icon: CheckCircle, color: 'text-emerald-500', label: 'STABLE', bg: 'bg-emerald-50' };
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Transmission initialized successfully');
    setIsModalOpen(false);
    fetchAnnouncements();
  };

  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesType = filterType === 'all' || announcement.type === filterType;
    const matchesSearch = announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      announcement.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const AnnouncementModal = () => (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[100] p-4 animate-in">
      <div className="bg-white rounded-[48px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-white/20">
        <div className="p-10 border-b border-slate-50 premium-gradient-white flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-slate-900 rounded-[20px] shadow-2xl shadow-slate-200 flex items-center justify-center text-white">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Transmission Registry</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Sector Broadcasting Protocol</p>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(false)}
            className="w-12 h-12 bg-white rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-100 transition-all shadow-sm"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-10 flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Transmission Title</label>
              <input
                type="text"
                required
                value={newAnnouncement.title}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                className="w-full px-8 py-5 bg-slate-50 border-none rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 text-sm font-bold transition-all placeholder:text-slate-300"
                placeholder="Enter semantic identifier..."
              />
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Vector Protocol</label>
                <select
                  value={newAnnouncement.type}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, type: e.target.value })}
                  className="w-full px-8 py-5 bg-slate-50 border-none rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 text-[11px] font-black uppercase tracking-widest text-slate-600 appearance-none cursor-pointer shadow-sm"
                >
                  <option value="general">Standard</option>
                  <option value="urgent">Critical</option>
                  <option value="academic">Academic</option>
                  <option value="administrative">Administrative</option>
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Priority Level</label>
                <select
                  value={newAnnouncement.priority}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, priority: e.target.value })}
                  className="w-full px-8 py-5 bg-slate-50 border-none rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 text-[11px] font-black uppercase tracking-widest text-slate-600 appearance-none cursor-pointer shadow-sm"
                >
                  <option value="low">Stable</option>
                  <option value="medium">Elevated</option>
                  <option value="high">Critical</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Transmitted Payload</label>
              <textarea
                required
                rows={4}
                value={newAnnouncement.content}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                className="w-full px-8 py-5 bg-slate-50 border-none rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 text-sm font-semibold transition-all placeholder:text-slate-300 resize-none leading-relaxed"
                placeholder="Declare the intelligence sequence..."
              />
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Target Audience</label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: 'all', label: 'Global', icon: Globe },
                  { value: 'students', label: 'Students', icon: GraduationCap },
                  { value: 'teachers', label: 'Faculty', icon: Users }
                ].map((audience) => (
                  <button
                    key={audience.value}
                    type="button"
                    onClick={() => setNewAnnouncement({ ...newAnnouncement, targetAudience: audience.value })}
                    className={`p-6 rounded-[24px] border-2 flex flex-col items-center gap-3 transition-all duration-500 hover:scale-105 ${newAnnouncement.targetAudience === audience.value ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-200' : 'bg-white border-slate-100 text-slate-400'}`}
                  >
                    <audience.icon className="w-6 h-6" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{audience.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 relative">
              <button
                type="submit"
                className="w-full py-6 premium-gradient text-white rounded-[32px] font-black text-[11px] uppercase tracking-[0.4em] hover:scale-[1.02] shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-4 group/submit"
              >
                <Send className="w-5 h-5 group-hover/submit:translate-x-2 group-hover/submit:-translate-y-2 transition-transform" />
                Initialize Deployment Sequence
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <HodLayout>
      <HodPermissionGuard requiredPermission="canCreateAnnouncements">
        <div className="max-w-7xl mx-auto space-y-14 animate-in pb-24">
          {/* Superior Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
            <div>
              <h1 className="text-7xl font-black text-slate-900 tracking-[calc(-0.06em)] leading-none mb-6">
                Broadcasting <span className="text-gradient">Hub</span>
              </h1>
              <p className="text-slate-500 font-semibold text-xl max-w-2xl leading-relaxed">
                Deploy critical transmissions and academic bulletins to the <span className="text-slate-900 font-black tracking-tight">{user?.department}</span> department nodes.
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-10 py-6 premium-gradient text-white rounded-[32px] font-black text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 hover:scale-105 transition-all shadow-2xl shadow-indigo-200"
            >
              <Plus className="w-6 h-6 border-2 border-white rounded-lg p-0.5" />
              Initialize Transmission
            </button>
          </div>

          {/* Tactical Control Console */}
          <div className="bg-white rounded-[48px] border border-slate-100 p-12 shadow-sm flex flex-col lg:flex-row gap-8">
            <div className="flex-1 relative group">
              <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors w-7 h-7" />
              <input
                type="text"
                placeholder="Scan transmissions by keyword or identifier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-20 pr-10 py-6 bg-slate-50 border-none rounded-[32px] focus:ring-4 focus:ring-indigo-500/10 text-sm font-bold transition-all placeholder:text-slate-400"
              />
            </div>
            <div className="flex gap-6">
              <div className="bg-slate-50 rounded-[32px] px-10 flex items-center border-2 border-transparent focus-within:border-indigo-100 transition-all shadow-inner">
                <Filter className="w-6 h-6 text-slate-400 mr-5" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="bg-transparent border-none py-6 text-[11px] font-black uppercase tracking-[0.2em] text-slate-600 focus:ring-0 min-w-[180px] cursor-pointer"
                >
                  <option value="all">Global Stream</option>
                  <option value="general">Standard Node</option>
                  <option value="urgent">Critical Alert</option>
                  <option value="academic">Academic Vector</option>
                  <option value="administrative">Admin Protocol</option>
                </select>
              </div>
              <button className="w-20 h-20 bg-slate-900 text-white rounded-[32px] flex items-center justify-center hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200 hover:scale-105">
                <Settings className="w-7 h-7" />
              </button>
            </div>
          </div>

          {/* Transmissions Module */}
          {loading ? (
            <div className="min-h-[40vh] flex flex-col items-center justify-center gap-8">
              <div className="relative">
                <div className="w-24 h-24 bg-indigo-50 rounded-[44px] flex items-center justify-center animate-spin-slow">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full font-black text-indigo-600"></div>
                </div>
                <Megaphone className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-600 animate-pulse" />
              </div>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em] animate-pulse">Establishing Transmission Link...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-12">
              {filteredAnnouncements.map((announcement, idx) => {
                const priority = getPriorityConfig(announcement.priority);
                return (
                  <div
                    key={announcement._id}
                    className="card-base p-12 hover-lift group relative overflow-hidden animate-in"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 group-hover:bg-indigo-50 opacity-0 group-hover:opacity-100 rounded-bl-[120px] -mr-16 -mt-16 transition-all duration-700"></div>

                    <div className="flex flex-col xl:flex-row items-start justify-between gap-12 relative z-10">
                      <div className="flex-1 space-y-8">
                        <div className="flex flex-wrap items-center gap-5">
                          <div className={`px-6 py-2.5 rounded-2xl border ${getTypeStyles(announcement.type)} text-[10px] font-black uppercase tracking-[0.2em] relative overflow-hidden group/proto`}>
                            <div className="absolute inset-0 bg-white/40 translate-x-full group-hover/proto:translate-x-[-100%] transition-transform duration-[1500ms]"></div>
                            {announcement.type.toUpperCase()} PROTOCOL
                          </div>
                          <div className={`flex items-center gap-3 px-6 py-2.5 ${priority.bg} rounded-2xl text-[10px] font-black ${priority.color} uppercase tracking-[0.2em] border border-slate-100 shadow-sm transition-all duration-500`}>
                            <priority.icon className="w-4 h-4 animate-bounce" />
                            {priority.label}
                          </div>
                          <div className="flex items-center gap-3 text-[10px] font-black text-emerald-500 px-6 py-2.5 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            {announcement.status.toUpperCase()}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-5xl font-black text-slate-900 tracking-[calc(-0.04em)] mb-6 group-hover:text-indigo-600 transition-colors leading-[1.1]">{announcement.title}</h3>
                          <p className="text-slate-500 font-medium text-xl leading-relaxed max-w-5xl">{announcement.content}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-12 pt-6">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-[20px] bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm group-hover:text-indigo-600 transition-colors">
                              <Calendar className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Initialization</p>
                              <p className="text-base font-black text-slate-800 italic">{new Date(announcement.publishDate).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-[20px] bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm group-hover:text-amber-600 transition-colors">
                              <Target className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Vector Range</p>
                              <p className="text-base font-black text-slate-800 uppercase tracking-tight">{announcement.targetAudience}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-[20px] bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm group-hover:text-rose-600 transition-colors">
                              <Eye className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Nodes Reached</p>
                              <p className="text-base font-black text-slate-800">{announcement.views}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="xl:w-80 w-full flex flex-col gap-5">
                        <div className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100 flex flex-col items-center justify-center text-center space-y-3 group/metrics hover:bg-white hover:border-indigo-100 transition-all duration-500 relative overflow-hidden">
                          <div className="absolute inset-0 bg-indigo-50/30 translate-y-full group-hover/metrics:translate-y-0 transition-transform duration-[800ms]"></div>
                          <div className="relative z-10 w-full">
                            <p className="text-5xl font-black text-slate-900 tracking-tighter leading-none">{announcement.reactions.acknowledged}</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 group-hover/metrics:text-indigo-600 transition-colors">Confirmations Received</p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-3">
                          <button className="w-full py-5 premium-gradient text-white rounded-[24px] flex items-center justify-center gap-4 text-[11px] font-black uppercase tracking-[0.3em] hover:scale-[1.03] transition-all shadow-2xl shadow-indigo-200 group/btn">
                            <MessageSquare className="w-5 h-5 group-hover/btn:rotate-12 transition-transform" />
                            Analyze Analytics
                          </button>
                          <div className="flex gap-3">
                            <button className="flex-1 h-16 bg-white border border-slate-100 rounded-[24px] flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:bg-slate-50 transition-all shadow-sm">
                              <Edit3 className="w-5 h-5" />
                            </button>
                            <button className="flex-1 h-16 bg-white border border-slate-100 rounded-[24px] flex items-center justify-center text-slate-400 hover:text-rose-600 hover:border-rose-100 hover:bg-slate-50 transition-all shadow-sm">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredAnnouncements.length === 0 && (
                <div className="card-base py-48 flex flex-col items-center justify-center text-center bg-slate-50/20 border-3 border-dashed border-slate-100 rounded-[64px]">
                  <div className="relative mb-10">
                    <div className="w-32 h-32 bg-white rounded-[44px] shadow-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                      <Megaphone className="w-14 h-14 text-slate-200" />
                    </div>
                    <div className="absolute -top-4 -right-4 w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 animate-pulse border-4 border-white">
                      <ShieldAlert className="w-6 h-6" />
                    </div>
                  </div>
                  <h3 className="text-4xl font-black text-slate-900 tracking-tighter">Broadcasting Silence</h3>
                  <p className="text-lg font-medium text-slate-400 mt-4 max-w-[420px] mx-auto leading-relaxed">No transmissions matched your current scanning parameters in the broadcasting hub.</p>
                  <button
                    onClick={() => { setSearchTerm(''); setFilterType('all'); }}
                    className="mt-12 px-14 py-6 bg-slate-900 text-white rounded-[32px] text-[11px] font-black uppercase tracking-[0.4em] hover:bg-indigo-600 transition-all shadow-2xl hover:scale-105 active:scale-95"
                  >
                    Resync Transmission Log
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Transmission Registry Modal */}
        {isModalOpen && <AnnouncementModal />}
      </HodPermissionGuard>
    </HodLayout>
  );
};

export default HodAnnouncements;
