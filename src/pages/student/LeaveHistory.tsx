import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Calendar,
  ArrowUpDown
} from 'lucide-react';
import { leaveService } from '../../services/leaveService';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';

// TypeScript interfaces
interface LeaveRequest {
  _id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  duration?: number;
  currentStep: 'teacher' | 'hod' | 'principal' | 'completed';
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  createdAt: string;
  updatedAt?: string;
  approvedBy?: {
    _id: string;
    name: string;
    role: string;
  };
  user: {
    _id: string;
    name: string;
    email: string;
  };
  documents?: Array<{
    filename: string;
    originalName: string;
    path: string;
  }>;
  teacherApprovalStatus?: 'pending' | 'approved' | 'rejected';
  hodApprovalStatus?: 'pending' | 'approved' | 'rejected';
  principalApprovalStatus?: 'pending' | 'approved' | 'rejected';
  teacherApprovalRequired?: boolean;
  hodApprovalRequired?: boolean;
  principalApprovalRequired?: boolean;
}


// Tamil translations
const translations = {
  en: {
    title: 'Leave History',
    subtitle: 'View and track all your leave applications',
    filterByStatus: 'Filter by Status',
    filterByDate: 'Filter by Date',
    filterByType: 'Filter by Leave Type',
    allStatuses: 'All Statuses',
    allTypes: 'All Types',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    applyFilters: 'Apply Filters',
    clearFilters: 'Clear Filters',
    exportData: 'Export Data',
    leaveType: 'Leave Type',
    period: 'Period',
    duration: 'Duration',
    appliedOn: 'Applied On',
    status: 'Status',
    actions: 'Actions',
    noResults: 'No leave requests found matching your filters.',
    viewDetails: 'View Details',
    editRequest: 'Edit Request',
    deleteRequest: 'Delete Request',
    downloadReport: 'Download Report',
    totalRequests: 'Total Requests',
    approvedRequests: 'Approved',
    pendingRequests: 'Pending',
    rejectedRequests: 'Rejected',
    days: 'days',
    language: 'Language',
    refresh: 'Refresh',
    statistics: 'Statistics'
  },
  ta: {
    title: 'விடுப்பு வரலாறு',
    subtitle: 'உங்கள் அனைத்து விடுப்பு விண்ணப்பங்களையும் பார்வையிடுங்கள்',
    filterByStatus: 'நிலையின் அடிப்படையில் வடிகட்டு',
    filterByDate: 'தேதியின் அடிப்படையில் வடிகட்டு',
    filterByType: 'விடுப்பு வகையின் அடிப்படையில் வடிகட்டு',
    allStatuses: 'அனைத்து நிலைகள்',
    allTypes: 'அனைத்து வகைகள்',
    pending: 'நிலுவையில்',
    approved: 'அங்கீகரிக்கப்பட்டது',
    rejected: 'நிராகரிக்கப்பட்டது',
    cancelled: 'ரத்து செய்யப்பட்டது',
    applyFilters: 'வடிகட்டிகளை பயன்படுத்து',
    clearFilters: 'வடிகட்டிகளை அழி',
    exportData: 'தரவு ஏற்றுமதி',
    leaveType: 'விடுப்பு வகை',
    period: 'காலம்',
    duration: 'கால அளவு',
    appliedOn: 'விண்ணப்பித்த தேதி',
    status: 'நிலை',
    actions: 'செயல்கள்',
    noResults: 'உங்கள் வடிகட்டிகளுக்கு பொருந்தும் விடுப்பு கோரிக்கைகள் எதுவும் கிடைக்கவில்லை.',
    viewDetails: 'விவரங்களைக் காண்க',
    editRequest: 'கோரிக்கையை திருத்து',
    deleteRequest: 'கோரிக்கையை நீக்கு',
    downloadReport: 'அறிக்கை பதிவிறக்கம்',
    totalRequests: 'மொத்த கோரிக்கைகள்',
    approvedRequests: 'அங்கீகரிக்கப்பட்டவை',
    pendingRequests: 'நிலுவையில்',
    rejectedRequests: 'நிராகரிக்கப்பட்டவை',
    days: 'நாட்கள்',
    language: 'மொழி',
    refresh: 'புதுப்பிக்கவும்',
    statistics: 'புள்ளிவிவரங்கள்'
  }
};

// Helper function to calculate duration
const calculateDuration = (startDate: string, endDate: string): number => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
};

// Add debounce utility
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const sortFields = ['createdAt', 'startDate', 'endDate', 'duration', 'leaveType', 'status', 'reason'] as const;
type SortField = typeof sortFields[number];

const LeaveHistory: React.FC = () => {
  const navigate = useNavigate();
  const [language] = useState<'en' | 'ta'>('en');
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [exporting, setExporting] = useState(false);
  const [rawSearchTerm, setRawSearchTerm] = useState('');
  const debouncedSearchTerm = useDebouncedValue(rawSearchTerm, 300);

  const t = translations[language];

  // Fetch leave requests from API
  const fetchLeaveRequests = async () => {
    try {
      const response = await leaveService.getLeaveApplications();

      if (response.status === 'success' && response.data?.leaves) {
        // Transform the data to match our interface
        const transformedLeaves = response.data.leaves.map((leave: any) => ({
          ...leave,
          duration: calculateDuration(leave.startDate, leave.endDate),
          appliedDate: leave.createdAt // Map createdAt to appliedDate for compatibility
        }));
        setLeaveRequests(transformedLeaves);
      }
    } catch (err) {
      console.error('Error fetching leave requests:', err);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  // Update searchTerm to use debounced value
  useEffect(() => {
    setSearchTerm(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  // Status badge component with semantic styling
  const StatusBadge = ({ status }: { status: LeaveRequest['status'] }) => {
    const statusConfig: Record<LeaveRequest['status'], { bg: string, text: string, border: string, dot: string }> = {
      approved: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100', dot: 'bg-emerald-500' },
      pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100', dot: 'bg-amber-500' },
      rejected: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-100', dot: 'bg-rose-500' },
      cancelled: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-100', dot: 'bg-slate-500' },
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border shadow-sm ${config.bg} ${config.text} ${config.border}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse`} />
        {t[status] || status}
      </span>
    );
  };

  // Statistics calculation
  const statistics = useMemo(() => {
    const total = leaveRequests.length;
    const approved = leaveRequests.filter(req => req.status === 'approved').length;
    const pending = leaveRequests.filter(req => req.status === 'pending').length;
    const rejected = leaveRequests.filter(req => req.status === 'rejected').length;

    return { total, approved, pending, rejected };
  }, [leaveRequests]);

  // Filter and sort leave requests
  const filteredAndSortedRequests = useMemo(() => {
    let filtered = leaveRequests.filter((request) => {
      // Filter by status
      if (filterStatus !== 'all' && request.status !== filterStatus) {
        return false;
      }

      // Filter by date
      if (filterDate && !request.startDate.includes(filterDate) && !request.endDate.includes(filterDate)) {
        return false;
      }

      // Filter by type
      if (filterType !== 'all' && request.leaveType !== filterType) {
        return false;
      }

      // Search filter
      if (searchTerm && !request.leaveType.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !request.reason.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      return true;
    });

    // Sort requests
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      // Type-safe field access
      switch (sortField) {
        case 'createdAt':
        case 'startDate':
        case 'endDate':
          aValue = new Date(a[sortField]);
          bValue = new Date(b[sortField]);
          break;
        case 'duration':
          aValue = a.duration || 0;
          bValue = b.duration || 0;
          break;
        case 'leaveType':
        case 'status':
        case 'reason':
          aValue = a[sortField];
          bValue = b[sortField];
          break;
        default:
          aValue = a.createdAt;
          bValue = b.createdAt;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [leaveRequests, filterStatus, filterDate, filterType, searchTerm, sortField, sortOrder]);


  const handleDelete = useCallback(async (request: LeaveRequest) => {
    if (!confirm('Are you sure you want to delete this leave request?')) {
      return;
    }
    try {
      await leaveService.deleteLeaveApplication(request._id);
      fetchLeaveRequests();
      alert('Leave request deleted successfully');
    } catch (error) {
      console.error('Error deleting leave request:', error);
      alert('Failed to delete leave request');
    }
  }, []);

  const handleExport = useCallback(() => {
    setExporting(true);
    setTimeout(() => {
      const csvContent = [
        ['Leave Type', 'Start Date', 'End Date', 'Duration', 'Applied Date', 'Status', 'Reason'],
        ...filteredAndSortedRequests.map(req => [
          req.leaveType,
          req.startDate,
          req.endDate,
          req.duration || calculateDuration(req.startDate, req.endDate),
          req.createdAt,
          req.status,
          req.reason
        ])
      ].map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'leave_history.csv';
      a.click();
      setExporting(false);
    }, 100);
  }, [filteredAndSortedRequests]);

  // Details Modal
  useEffect(() => {
    if (showDetails) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setShowDetails(false);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showDetails]);

  const handleViewDetails = (request: LeaveRequest) => {
    setSelectedRequest(request);
    setShowDetails(true);
  };

  const clearFilters = () => {
    setFilterStatus('all');
    setFilterDate('');
    setFilterType('all');
    setRawSearchTerm('');
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field as SortField);
      setSortOrder('desc');
    }
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-slate-50 pb-12 font-sans selection:bg-indigo-100 selection:text-indigo-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
          {/* Header Section */}
          <div className="relative overflow-hidden bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 sm:p-12 mb-8">
            <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60" />
            <div className="absolute bottom-0 left-0 translate-y-24 -translate-x-24 w-80 h-80 bg-rose-50 rounded-full blur-3xl opacity-40" />

            <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
              <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none mb-4">
                  {t.title}
                </h1>
                <p className="text-slate-500 font-medium text-lg max-w-2xl">
                  {t.subtitle}
                </p>
              </div>
              <button
                onClick={() => navigate('/student/apply')}
                className="group flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl px-8 py-4 transition-all active:scale-95 shadow-lg shadow-indigo-100"
              >
                <div className="p-2 bg-white/20 rounded-xl">
                  <Calendar className="h-5 w-5" />
                </div>
                <span className="font-black uppercase tracking-widest text-sm">Apply for Leave</span>
              </button>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm group hover:shadow-md transition-all">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-3">{t.totalRequests}</h3>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-black text-slate-900">{statistics.total}</p>
                <div className="p-2 bg-slate-50 rounded-xl">
                  <ArrowUpDown className="h-5 w-5 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm group hover:shadow-md transition-all">
              <h3 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest leading-none mb-3">{t.approvedRequests}</h3>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-black text-emerald-600">{statistics.approved}</p>
                <div className="p-2 bg-emerald-50 rounded-xl">
                  <CheckCircle className="h-5 w-5 text-emerald-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm group hover:shadow-md transition-all">
              <h3 className="text-[10px] font-black text-amber-400 uppercase tracking-widest leading-none mb-3">{t.pendingRequests}</h3>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-black text-amber-600">{statistics.pending}</p>
                <div className="p-2 bg-amber-50 rounded-xl">
                  <Clock className="h-5 w-5 text-amber-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm group hover:shadow-md transition-all">
              <h3 className="text-[10px] font-black text-rose-400 uppercase tracking-widest leading-none mb-3">{t.rejectedRequests}</h3>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-black text-rose-600">{statistics.rejected}</p>
                <div className="p-2 bg-rose-50 rounded-xl">
                  <XCircle className="h-5 w-5 text-rose-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Filters & Content Section */}
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" size={20} />
                  <input
                    type="text"
                    placeholder="Search by reason or leave type..."
                    value={rawSearchTerm}
                    onChange={(e) => setRawSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-8 focus:ring-indigo-500/5 transition-all text-slate-900 font-medium"
                  />
                </div>
                <div className="md:col-span-3">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-4 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-8 focus:ring-indigo-500/5 transition-all appearance-none cursor-pointer text-slate-900 font-bold uppercase tracking-widest text-xs"
                  >
                    <option value="all">All Statuses</option>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <button
                    onClick={clearFilters}
                    className="w-full py-4 text-slate-400 hover:text-slate-600 font-black uppercase tracking-widest text-xs transition-colors"
                  >
                    {t.clearFilters}
                  </button>
                </div>
                <div className="md:col-span-2">
                  <button
                    onClick={handleExport}
                    disabled={exporting}
                    className="w-full py-4 bg-white border-2 border-slate-100 hover:border-indigo-100 text-slate-600 hover:text-indigo-600 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2"
                  >
                    {exporting ? '...' : t.exportData}
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                    <th className="px-8 py-5 text-left cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => handleSort('leaveType')}>
                      <div className="flex items-center gap-2">
                        {t.leaveType}
                        <ArrowUpDown size={12} className={sortField === 'leaveType' ? 'text-indigo-500' : 'opacity-20'} />
                      </div>
                    </th>
                    <th className="px-8 py-5 text-left cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => handleSort('startDate')}>
                      <div className="flex items-center gap-2">
                        {t.period}
                        <ArrowUpDown size={12} className={sortField === 'startDate' ? 'text-indigo-500' : 'opacity-20'} />
                      </div>
                    </th>
                    <th className="px-8 py-5 text-left cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => handleSort('createdAt')}>
                      <div className="flex items-center gap-2">
                        {t.appliedOn}
                        <ArrowUpDown size={12} className={sortField === 'createdAt' ? 'text-indigo-500' : 'opacity-20'} />
                      </div>
                    </th>
                    <th className="px-8 py-5 text-left cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => handleSort('status')}>
                      <div className="flex items-center gap-2">
                        {t.status}
                        <ArrowUpDown size={12} className={sortField === 'status' ? 'text-indigo-500' : 'opacity-20'} />
                      </div>
                    </th>
                    <th className="px-8 py-5 text-left">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAndSortedRequests.length > 0 ? (
                    filteredAndSortedRequests.map((leave) => (
                      <tr key={leave._id} className="hover:bg-slate-50 group transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-50 rounded-xl group-hover:bg-indigo-600 transition-colors">
                              <Calendar size={16} className="text-indigo-600 group-hover:text-white" />
                            </div>
                            <div>
                              <div className="text-sm font-black text-slate-900 capitalize tracking-tight">{leave.leaveType}</div>
                              <div className="text-[10px] font-bold text-slate-400">{leave.duration} {t.days}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg inline-block">
                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="text-xs font-medium text-slate-500">{new Date(leave.createdAt).toLocaleDateString()}</div>
                        </td>
                        <div className="flex flex-col gap-2">
                          <StatusBadge status={leave.status} />
                          {leave.status === 'pending' && (
                            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 flex items-center gap-1 w-fit">
                              <Clock size={10} /> {leave.currentStep}
                            </div>
                          )}
                        </div>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewDetails(leave)}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                              title={t.viewDetails}
                            >
                              <Search size={18} />
                            </button>
                            {leave.status === 'pending' && (
                              <button
                                onClick={() => handleDelete(leave)}
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                title={t.deleteRequest}
                              >
                                <XCircle size={18} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-8 py-16 text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-slate-100 shadow-inner">
                          <Search size={32} className="text-slate-200" />
                        </div>
                        <h4 className="text-xl font-black text-slate-900 mb-2">{t.noResults}</h4>
                        <button
                          onClick={clearFilters}
                          className="text-indigo-600 font-bold uppercase tracking-widest text-xs hover:underline"
                        >
                          Clear all filters
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Details Modal */}
        {showDetails && selectedRequest && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] border border-slate-200 w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-10">
                <div className="flex justify-between items-start mb-10">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg rotate-3">
                      <Calendar className="text-white" size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{selectedRequest.leaveType} Details</h2>
                      <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">{selectedRequest._id}</div>
                    </div>
                  </div>
                  <button onClick={() => setShowDetails(false)} className="p-2 text-slate-300 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all">
                    <XCircle size={24} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-10">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Duration & Period</h4>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                        <div className="text-slate-900 font-bold mb-1 italic">
                          {new Date(selectedRequest.startDate).toLocaleDateString()} - {new Date(selectedRequest.endDate).toLocaleDateString()}
                        </div>
                        <div className="text-xs font-black text-indigo-600 uppercase tracking-tighter">{selectedRequest.duration} total days recorded</div>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Application Status</h4>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={selectedRequest.status} />
                        {selectedRequest.status === 'pending' && (
                          <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
                            Pending with: {selectedRequest.currentStep}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Reason for Leave</h4>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl italic text-slate-600 text-sm leading-relaxed">
                        "{selectedRequest.reason}"
                      </div>
                    </div>
                    {selectedRequest.approvedBy && (
                      <div>
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Approved By</h4>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-[10px] font-black text-emerald-700">
                            {selectedRequest.approvedBy.name.charAt(0)}
                          </div>
                          <span className="text-sm font-bold text-slate-900">{selectedRequest.approvedBy.name}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Stepper Progress Tracker */}
                <div className="mt-8 pt-8 border-t border-slate-100">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Clock size={16} className="text-indigo-600" />
                    Live Approval Progress Tracker
                  </h3>
                  <div className="relative flex flex-col gap-6">
                    {/* Step line */}
                    <div className="absolute left-[13px] top-2 bottom-2 w-0.5 bg-slate-100" />

                    {/* Teacher Step */}
                    <div className="flex items-start gap-4 relative z-10">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${selectedRequest.teacherApprovalStatus === 'approved' ? 'bg-emerald-500 border-emerald-500 text-white' :
                          selectedRequest.teacherApprovalStatus === 'rejected' ? 'bg-rose-500 border-rose-500 text-white' : 'bg-white border-slate-200 text-slate-300'
                        }`}>
                        {selectedRequest.teacherApprovalStatus === 'approved' ? <CheckCircle size={14} /> : 1}
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900 uppercase tracking-tight">Teacher Verification</div>
                        <div className="text-[10px] font-bold text-slate-400 mt-0.5">{selectedRequest.teacherApprovalStatus === 'approved' ? 'Approved' : selectedRequest.teacherApprovalStatus === 'rejected' ? 'Rejected' : 'Pending Review'}</div>
                      </div>
                    </div>

                    {/* HOD Step */}
                    {(selectedRequest.hodApprovalRequired || (selectedRequest.duration && selectedRequest.duration >= 2)) && (
                      <div className="flex items-start gap-4 relative z-10">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${selectedRequest.hodApprovalStatus === 'approved' ? 'bg-emerald-500 border-emerald-500 text-white' :
                            selectedRequest.hodApprovalStatus === 'rejected' ? 'bg-rose-500 border-rose-500 text-white' : 'bg-white border-slate-200 text-slate-300'
                          }`}>
                          {selectedRequest.hodApprovalStatus === 'approved' ? <CheckCircle size={14} /> : 2}
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-900 uppercase tracking-tight">HOD Endorsement</div>
                          <div className="text-[10px] font-bold text-slate-400 mt-0.5">{selectedRequest.hodApprovalStatus === 'approved' ? 'Approved' : selectedRequest.hodApprovalStatus === 'rejected' ? 'Rejected' : 'Pending HOD Approval'}</div>
                        </div>
                      </div>
                    )}

                    {/* Principal Step */}
                    {(selectedRequest.principalApprovalRequired || (selectedRequest.duration && selectedRequest.duration >= 3)) && (
                      <div className="flex items-start gap-4 relative z-10">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${selectedRequest.principalApprovalStatus === 'approved' ? 'bg-emerald-500 border-emerald-500 text-white' :
                            selectedRequest.principalApprovalStatus === 'rejected' ? 'bg-rose-500 border-rose-500 text-white' : 'bg-white border-slate-200 text-slate-300'
                          }`}>
                          {selectedRequest.principalApprovalStatus === 'approved' ? <CheckCircle size={14} /> : 3}
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-900 uppercase tracking-tight">Principal Final Consent</div>
                          <div className="text-[10px] font-bold text-slate-400 mt-0.5">{selectedRequest.principalApprovalStatus === 'approved' ? 'Approved' : selectedRequest.principalApprovalStatus === 'rejected' ? 'Rejected' : 'Pending Final Authority'}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-10 flex gap-4">
                  <button
                    onClick={() => setShowDetails(false)}
                    className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 hover:scale-[1.02] active:scale-95"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default LeaveHistory;