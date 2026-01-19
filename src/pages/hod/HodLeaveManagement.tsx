import React, { useState, useEffect } from 'react';
import {
  Clock,
  Eye,
  Filter,
  Search,
  Calendar,
  User,
  FileText,
  Globe,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  MoreVertical,
  ArrowRight,
  X,
  Zap,
  LayoutGrid,
  ShieldAlert,
  ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import {
  getAllLeaves,
  approveLeave,
  rejectLeave,
  type LeaveRequest
} from '../../services/hodApi';
import HodLayout from '../../components/hod/HodLayout';
import HodPermissionGuard from '../../components/hod/HodPermissionGuard';

const HodLeaveManagement: React.FC = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, [currentPage, statusFilter, yearFilter, searchTerm]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 12,
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(yearFilter !== 'all' && { year: yearFilter }),
        ...(searchTerm && { search: searchTerm })
      };

      const data = await getAllLeaves(params);
      setLeaves(data.leaves || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching leaves:', error);
      toast.error('Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveAction = async (leaveId: string, action: 'approve' | 'reject', comments?: string) => {
    try {
      setActionLoading(true);
      if (action === 'approve') {
        const result = await approveLeave(leaveId, comments);
        const updatedLeave = result.data?.leave;
        if (updatedLeave?.status === 'pending' && updatedLeave?.principalApprovalRequired) {
          toast.success('Approved and forwarded to Principal');
        } else {
          toast.success('Leave request approved successfully');
        }
      } else {
        await rejectLeave(leaveId, comments);
        toast.success('Leave request rejected successfully');
      }
      setShowModal(false);
      setSelectedLeave(null);
      fetchLeaves();
    } catch (error) {
      console.error(`Error ${action}ing leave:`, error);
      toast.error(`Failed to ${action} leave request`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending': return { icon: Clock, color: 'bg-amber-50 text-amber-600 border-amber-100 ring-amber-500/10', label: 'REVIEW PENDING' };
      case 'approved': return { icon: ShieldCheck, color: 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10', label: 'GRANTED' };
      case 'rejected': return { icon: ShieldAlert, color: 'bg-rose-50 text-rose-600 border-rose-100 ring-rose-500/10', label: 'DENIED' };
      default: return { icon: Clock, color: 'bg-slate-50 text-slate-400 border-slate-100 ring-slate-400/10', label: 'UNKNOWN' };
    }
  };

  const LeaveModal = () => {
    const [comments, setComments] = useState('');
    if (!showModal || !selectedLeave) return null;
    const config = getStatusConfig(selectedLeave.status);

    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[100] p-4 animate-in">
        <div className="bg-white rounded-[48px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-white/20">
          <div className="p-10 border-b border-slate-50 flex items-center justify-between premium-gradient relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <div className="relative z-10">
              <h3 className="text-3xl font-black text-white tracking-tighter">Request Protocol Review</h3>
              <p className="text-white/80 text-[10px] font-black uppercase tracking-[0.4em] mt-2">SECURE CLEARANCE MODULE NODE-7A</p>
            </div>
            <button
              onClick={() => { setShowModal(false); setSelectedLeave(null); }}
              className="w-14 h-14 bg-white/20 hover:bg-white/30 rounded-2xl flex items-center justify-center transition-all text-white relative z-10 group"
            >
              <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-12 space-y-12">
            <div className="flex items-center gap-8">
              <div className="relative">
                <div className="w-24 h-24 bg-slate-50 rounded-[40px] flex items-center justify-center shadow-inner border border-slate-100">
                  <User className="w-10 h-10 text-slate-200" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 premium-gradient rounded-2xl flex items-center justify-center shadow-lg border-4 border-white text-white">
                  <Zap className="w-5 h-5" />
                </div>
              </div>
              <div className="flex-1">
                <h4 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-3">{selectedLeave.user.name}</h4>
                <div className="flex items-center gap-4">
                  <span className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">{selectedLeave.user.rollNumber}</span>
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="w-3.5 h-3.5 text-slate-300" />
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">LAYER {selectedLeave.user.year}</span>
                  </div>
                </div>
              </div>
              <div className={`px-5 py-2.5 rounded-2xl border ring-4 ${config.color} text-[10px] font-black uppercase tracking-[0.2em]`}>
                {config.label}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100/50 group hover:border-indigo-100 transition-all duration-500">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Temporal Range</p>
                <div className="flex items-center gap-5">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-indigo-500 shadow-sm">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-slate-700 tracking-tight">
                    {new Date(selectedLeave.startDate).toLocaleDateString()}
                    <ArrowRight className="w-4 h-4 inline mx-3 text-slate-300" />
                    {new Date(selectedLeave.endDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100/50 group hover:border-indigo-100 transition-all duration-500">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Protocol Type</p>
                <div className="flex items-center gap-5">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-indigo-500 shadow-sm">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-black text-indigo-600 uppercase tracking-[0.3em]">
                    {selectedLeave.leaveType}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between ml-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Rationale Transcript</label>
                <ArrowUpRight className="w-4 h-4 text-slate-300" />
              </div>
              <div className="p-10 bg-slate-50 border-2 border-slate-100 rounded-[40px] text-base font-semibold text-slate-700 leading-relaxed italic shadow-inner relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <FileText className="w-20 h-20" />
                </div>
                "{selectedLeave.reason}"
              </div>
            </div>

            {selectedLeave.status === 'pending' && (
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] ml-2">Reviewer Executive Comments</label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  className="w-full bg-white border-2 border-slate-100 rounded-[40px] px-10 py-8 focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all text-base font-bold min-h-[140px] placeholder:font-medium placeholder:text-slate-300"
                  placeholder="Input decision logic or additional contingency requirements..."
                />
              </div>
            )}
          </div>

          <div className="p-10 border-t border-slate-50 bg-slate-50/50 flex gap-5">
            {selectedLeave.status === 'pending' ? (
              <>
                <button
                  onClick={() => selectedLeave.id && handleLeaveAction(selectedLeave.id, 'reject', comments)}
                  disabled={actionLoading}
                  className="flex-1 bg-white border-2 border-rose-100 text-rose-600 py-6 rounded-[32px] text-[11px] font-black uppercase tracking-[0.3em] hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all duration-500 flex items-center justify-center gap-3 shadow-xl shadow-rose-100 group"
                >
                  <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                  {actionLoading ? 'DEPLOYING...' : 'DENY CLEARANCE'}
                </button>
                <button
                  onClick={() => selectedLeave.id && handleLeaveAction(selectedLeave.id, 'approve', comments)}
                  disabled={actionLoading}
                  className="flex-[1.5] premium-gradient text-white py-6 rounded-[32px] text-[11px] font-black uppercase tracking-[0.3em] hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-indigo-200 flex items-center justify-center gap-3 group"
                >
                  <ShieldCheck className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  {actionLoading ? 'DEPLOYING...' : 'GRANT AUTHORIZATION'}
                </button>
              </>
            ) : (
              <button
                onClick={() => { setShowModal(false); setSelectedLeave(null); }}
                className="w-full bg-slate-900 text-white py-6 rounded-[32px] text-[11px] font-black uppercase tracking-[0.4em] hover:bg-indigo-600 transition-all shadow-2xl shadow-slate-200"
              >
                PROXIMITY TERMINATE
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const LeaveCard = ({ leave, index }: { leave: LeaveRequest, index: number }) => {
    const config = getStatusConfig(leave.status);
    return (
      <div
        className="card-base p-8 hover-lift group relative overflow-hidden animate-in"
        style={{ animationDelay: `${index * 50}ms` }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/10 rounded-bl-[60px] -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>

        <div className="flex justify-between items-start mb-8 relative z-10">
          <div>
            <h4 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-3 group-hover:text-indigo-600 transition-colors">{leave.user.name}</h4>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">{leave.user.rollNumber}</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">LAYER {leave.user.year}</span>
            </div>
          </div>
          <div className={`px-3 py-1.5 rounded-xl border ring-4 ${config.color} text-[9px] font-black uppercase tracking-widest`}>
            {config.label}
          </div>
        </div>

        <div className="space-y-6 mb-8 relative z-10">
          <div className="flex items-center gap-5 p-5 bg-slate-50/50 rounded-[28px] border border-white hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500 group/item">
            <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-indigo-500 shadow-sm border border-indigo-50 group-hover/item:scale-110 transition-transform">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">Temporal Duration</p>
              <div className="text-[11px] font-bold text-slate-700 tracking-tight">
                {new Date(leave.startDate).toLocaleDateString()}
                <ArrowRight className="w-4 h-4 inline mx-3 text-slate-300" />
                {new Date(leave.endDate).toLocaleDateString()}
              </div>
            </div>
          </div>

          <div className="bg-slate-50/50 rounded-[28px] p-6 border border-slate-100 italic text-sm font-semibold text-slate-500 line-clamp-2 leading-relaxed relative">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/10 rounded-full"></div>
            "{leave.reason}"
          </div>
        </div>

        <div className="flex gap-4 relative z-10">
          <button
            onClick={() => { setSelectedLeave(leave); setShowModal(true); }}
            className="flex-1 premium-gradient-alt text-white px-6 py-4 rounded-[24px] text-[10px] font-black uppercase tracking-[0.3em] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 group/btn"
          >
            <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
            Inspect
          </button>
          <button className="flex-none w-14 h-14 bg-slate-50 text-slate-400 rounded-[24px] hover:text-indigo-600 hover:bg-white transition-all flex items-center justify-center border border-transparent hover:border-indigo-100 hover:shadow-lg">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <HodLayout>
      <HodPermissionGuard requiredPermission="canApproveLeaves">
        <div className="max-w-7xl mx-auto space-y-12 animate-in pb-20">
          {/* Superior Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div>
              <h1 className="text-6xl font-black text-slate-900 tracking-[calc(-0.05em)] leading-none mb-6">
                Leave <span className="text-gradient">Registry</span>
              </h1>
              <p className="text-slate-500 font-semibold text-xl max-w-2xl leading-relaxed">
                Monitoring clearance protocols for the <span className="text-slate-900 font-black tracking-tight">{user?.department}</span> department sector identifiers.
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex -space-x-4 overflow-hidden">
                {[1, 2, 3, 4].map(idx => (
                  <div key={idx} className="inline-block h-12 w-12 rounded-[20px] ring-4 ring-white bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 border border-slate-200 shadow-sm">
                    U{idx}
                  </div>
                ))}
                <div className="flex items-center justify-center h-12 w-12 rounded-[20px] ring-4 ring-white bg-slate-900 text-[10px] font-black text-white border border-slate-800 shadow-xl">
                  +{leaves.length}
                </div>
              </div>
              <button onClick={fetchLeaves} className="w-14 h-14 bg-white rounded-[24px] border-2 border-slate-50 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-xl shadow-slate-200 group">
                <Zap className={`w-6 h-6 text-indigo-500 group-hover:text-indigo-400 ${loading ? 'animate-pulse' : ''}`} />
              </button>
            </div>
          </div>

          {/* Tactical Control Console */}
          <div className="bg-white rounded-[44px] border border-slate-100 p-10 shadow-sm">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              <div className="xl:col-span-5 relative group">
                <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-200 group-focus-within:text-indigo-600 transition-all w-6 h-6" />
                <input
                  type="text"
                  placeholder="Scan identifiers by name or serial..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-20 pr-8 py-6 bg-slate-50 border-none rounded-[32px] focus:ring-4 focus:ring-indigo-500/10 text-base font-bold transition-all placeholder:text-slate-400 placeholder:font-medium"
                />
              </div>

              <div className="xl:col-span-7 flex flex-wrap lg:flex-nowrap gap-6">
                <div className="flex-1 bg-slate-50 rounded-[32px] flex items-center px-8 border border-transparent focus-within:border-indigo-100 transition-all">
                  <Filter className="w-5 h-5 text-slate-400 mr-4" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-transparent border-none py-5 text-[11px] font-black uppercase tracking-[0.3em] text-slate-600 focus:ring-0 cursor-pointer"
                  >
                    <option value="all">Global Stream</option>
                    <option value="pending">Review Protocol</option>
                    <option value="approved">Granted Hub</option>
                    <option value="rejected">Denied Sector</option>
                  </select>
                </div>

                <div className="flex-1 bg-slate-50 rounded-[32px] flex items-center px-8 border border-transparent focus-within:border-indigo-100 transition-all">
                  <Calendar className="w-5 h-5 text-slate-400 mr-4" />
                  <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="w-full bg-transparent border-none py-5 text-[11px] font-black uppercase tracking-[0.3em] text-slate-600 focus:ring-0 cursor-pointer"
                  >
                    <option value="all">Global Layers</option>
                    <option value="1">Layer 01 - Fresh</option>
                    <option value="2">Layer 02 - Soph</option>
                    <option value="3">Layer 03 - Jun</option>
                    <option value="4">Layer 04 - Sen</option>
                  </select>
                </div>

                <button
                  onClick={fetchLeaves}
                  className="px-10 py-5 bg-slate-900 text-white rounded-[32px] text-[11px] font-black uppercase tracking-[0.3em] hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200"
                >
                  Sync Registry
                </button>
              </div>
            </div>
          </div>

          {/* Registry Grid */}
          {loading ? (
            <div className="min-h-[50vh] flex flex-col items-center justify-center gap-8 bg-white rounded-[44px] border border-slate-100">
              <div className="relative">
                <div className="w-24 h-24 bg-indigo-50 rounded-[44px] flex items-center justify-center animate-spin-slow">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full shadow-lg"></div>
                </div>
              </div>
              <div className="text-center space-y-2">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em] animate-pulse">Synchronizing Grid Protocols</p>
                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Establishing Secure Interface</p>
              </div>
            </div>
          ) : leaves.length > 0 ? (
            <div className="space-y-16">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {leaves.map((leave, idx) => (
                  <LeaveCard key={leave.id} leave={leave} index={idx} />
                ))}
              </div>

              {/* Tactical Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-6 pt-10 border-t border-slate-50">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="w-16 h-16 rounded-[28px] border-2 border-slate-50 bg-white flex items-center justify-center text-slate-400 hover:border-indigo-600 hover:text-indigo-600 disabled:opacity-20 transition-all shadow-sm"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>

                  <div className="flex gap-3">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`w-16 h-16 rounded-[28px] text-xs font-black transition-all duration-500 ${currentPage === page
                            ? 'premium-gradient text-white shadow-2xl shadow-indigo-200 scale-110'
                            : 'bg-white border-2 border-slate-50 text-slate-500 hover:border-indigo-600 hover:text-indigo-600'
                            }`}
                        >
                          {page.toString().padStart(2, '0')}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="w-16 h-16 rounded-[28px] border-2 border-slate-50 bg-white flex items-center justify-center text-slate-400 hover:border-indigo-600 hover:text-indigo-600 disabled:opacity-20 transition-all shadow-sm"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="card-base py-40 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-slate-50 rounded-[44px] flex items-center justify-center mb-10">
                <Globe className="w-10 h-10 text-slate-200" />
              </div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tight">Registry Clean</h3>
              <p className="text-slate-400 font-semibold text-lg max-w-sm mx-auto mt-4 leading-relaxed">No clearance requests matched your current synchronization parameters in the department registry.</p>
              <button
                onClick={() => { setSearchTerm(''); setStatusFilter('all'); setYearFilter('all'); }}
                className="mt-10 px-10 py-5 bg-indigo-50 text-indigo-600 rounded-[32px] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-100 transition-all"
              >
                Reset Sync Logic
              </button>
            </div>
          )}
        </div>

        <LeaveModal />
      </HodPermissionGuard>
    </HodLayout>
  );
};

export default HodLeaveManagement;

