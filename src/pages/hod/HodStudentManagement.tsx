import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Download,
  Eye,
  Mail,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  MoreVertical,
  Globe,
  LayoutGrid
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { getDepartmentStudents, type Student } from '../../services/hodApi';
import HodLayout from '../../components/hod/HodLayout';

const HodStudentManagement: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);

  useEffect(() => {
    fetchStudents();
  }, [currentPage, yearFilter, searchTerm]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 12,
        ...(yearFilter !== 'all' && { year: yearFilter }),
        ...(searchTerm && { search: searchTerm })
      };

      const data = await getDepartmentStudents(params);
      setStudents(data.students || []);
      setTotalPages(data.totalPages || 1);
      setTotalStudents(data.results || 0);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const StudentCard = ({ student, index }: { student: Student, index: number }) => (
    <div
      className="card-base p-6 md:p-8 hover-lift group relative overflow-hidden animate-in"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/10 rounded-bl-[60px] -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>

      <div className="flex flex-col sm:flex-row items-start justify-between relative z-10 mb-6 md:mb-8 gap-4">
        <div className="flex items-center gap-4 md:gap-5">
          <div className="w-14 h-14 md:w-16 md:h-16 premium-gradient rounded-[20px] md:rounded-3xl flex items-center justify-center text-white font-black text-xl md:text-2xl italic shadow-xl group-hover:rotate-6 transition-all duration-500">
            {student.name.charAt(0)}
          </div>
          <div>
            <h3 className="font-black text-slate-900 tracking-tighter text-lg md:text-xl leading-none group-hover:text-indigo-600 transition-colors">{student.name}</h3>
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2 md:mt-3 bg-slate-50 px-2 md:px-3 py-1 rounded-lg border border-slate-100 inline-block">{student.rollNumber}</p>
          </div>
        </div>
        <div className="flex items-center sm:flex-col sm:items-end gap-2 w-full sm:w-auto">
          <span className={`flex-1 sm:flex-none text-center px-3 py-1.5 text-[8px] md:text-[9px] font-black uppercase tracking-[0.15em] rounded-xl border ring-4 ${student.lastLogin ? 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10' : 'bg-slate-50 text-slate-400 border-slate-100 ring-slate-500/10'
            }`}>
            {student.lastLogin ? 'SYNCED' : 'OFFLINE'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-4 relative z-10 mb-6 md:mb-8">
        <div className="p-3 md:p-4 bg-slate-50/50 rounded-xl md:rounded-2xl border border-white hover:bg-white hover:border-indigo-100 transition-all duration-300">
          <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Year Level</p>
          <p className="text-[10px] md:text-xs font-black text-slate-700">LAYER {student.year.toString().padStart(2, '0')}</p>
        </div>
        <div className="p-3 md:p-4 bg-slate-50/50 rounded-xl md:rounded-2xl border border-white hover:bg-white hover:border-indigo-100 transition-all duration-300 text-right">
          <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Node Status</p>
          <p className="text-[10px] md:text-xs font-black text-emerald-600 uppercase">ACTIVE</p>
        </div>
      </div>

      <div className="space-y-2 md:space-y-3 relative z-10">
        <div className="flex items-center gap-3 md:gap-4 p-3 md:p-4 bg-white rounded-xl md:rounded-2xl border border-slate-50 hover:border-indigo-100 transition-all cursor-pointer group/item overflow-hidden">
          <div className="flex-none w-8 h-8 md:w-9 md:h-9 rounded-lg md:rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover/item:text-indigo-600 group-hover/item:bg-indigo-50 transition-all">
            <Mail className="w-3.5 h-3.5 md:w-4 md:h-4" />
          </div>
          <span className="text-[10px] md:text-xs font-bold text-slate-600 truncate">{student.email}</span>
        </div>
        <div className="flex items-center gap-3 md:gap-4 p-3 md:p-4 bg-white rounded-xl md:rounded-2xl border border-slate-50 hover:border-indigo-100 transition-all cursor-pointer group/item">
          <div className="flex-none w-8 h-8 md:w-9 md:h-9 rounded-lg md:rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover/item:text-indigo-600 group-hover/item:bg-indigo-50 transition-all">
            <Calendar className="w-3.5 h-3.5 md:w-4 md:h-4" />
          </div>
          <span className="text-[10px] md:text-xs font-bold text-slate-600">Established {new Date(student.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-slate-50 relative z-10 flex gap-3 md:gap-4">
        <button className="flex-1 premium-gradient-alt text-white px-4 md:px-6 py-3.5 md:py-4 rounded-[18px] md:rounded-[24px] text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 group/btn">
          <Eye className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover/btn:scale-110 transition-transform" />
          Intelligence
        </button>
        <button className="flex-none w-12 md:w-14 h-12 md:h-14 bg-slate-50 text-slate-400 rounded-[18px] md:rounded-[24px] hover:text-indigo-600 hover:bg-white transition-all flex items-center justify-center border border-transparent hover:border-indigo-100 hover:shadow-lg">
          <MoreVertical className="w-4 h-4 md:w-5 md:h-5" />
        </button>
      </div>
    </div>
  );

  return (
    <HodLayout>
      <div className="max-w-7xl mx-auto space-y-12 animate-in pb-20">
        {/* Superior Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-10 px-2 md:px-0">
          <div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none mb-4 md:mb-6">
              Force <span className="text-gradient">Deployment</span>
            </h1>
            <p className="text-slate-500 font-semibold text-lg md:text-xl max-w-2xl leading-relaxed">
              Managing <span className="text-slate-900 font-black tracking-tight">{totalStudents}</span> student identifiers across the <span className="text-slate-900 font-black tracking-tight">{user?.department}</span> department sector.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 md:gap-5">
            <button
              onClick={fetchStudents}
              className="px-6 py-4 md:px-8 md:py-5 bg-white border-2 border-slate-50 rounded-[24px] md:rounded-[32px] text-slate-600 font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-xl shadow-slate-200/50"
            >
              <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${loading ? 'animate-spin' : ''}`} />
              Resync Nodes
            </button>
            <button className="px-8 py-4 md:px-10 md:py-5 premium-gradient text-white rounded-[24px] md:rounded-[32px] font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:scale-105 transition-all shadow-2xl shadow-indigo-200">
              <Download className="w-4 h-4 md:w-5 md:h-5" />
              Dataset Export
            </button>
          </div>
        </div>

        {/* Tactical Control Console */}
        <div className="bg-white rounded-[32px] md:rounded-[44px] border border-slate-100 p-6 md:p-10 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
            <div className="flex-1 relative group">
              <Search className="absolute left-6 md:left-8 top-1/2 -translate-y-1/2 w-6 h-6 md:w-7 md:h-7 text-slate-200 group-focus-within:text-indigo-600 transition-all duration-500" />
              <input
                type="text"
                placeholder="Identify student..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-16 md:pl-20 pr-6 md:pr-10 py-4 md:py-6 bg-slate-50 border-none rounded-[20px] md:rounded-[32px] focus:ring-4 focus:ring-indigo-500/10 text-sm md:text-base font-bold transition-all placeholder:text-slate-400 placeholder:font-medium"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4 md:gap-5">
              <div className="flex-1 flex items-center gap-4 px-6 md:px-8 bg-slate-50 rounded-[20px] md:rounded-[32px] border border-transparent focus-within:border-indigo-100 transition-all">
                <Filter className="w-4 h-4 md:w-5 md:h-5 text-slate-400" />
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="bg-transparent border-none py-4 md:py-5 text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-slate-600 focus:ring-0 cursor-pointer min-w-[140px] md:min-w-[160px]"
                >
                  <option value="all">Global Stream</option>
                  <option value="1">Layer 01 - Freshman</option>
                  <option value="2">Layer 02 - Sophomore</option>
                  <option value="3">Layer 03 - Junior</option>
                  <option value="4">Layer 04 - Senior</option>
                </select>
              </div>
              <button className="hidden sm:flex w-14 h-14 md:w-16 md:h-16 bg-slate-900 text-white rounded-[20px] md:rounded-[32px] items-center justify-center hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200">
                <LayoutGrid className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Data Grid */}
        {loading ? (
          <div className="min-h-[50vh] flex flex-col items-center justify-center gap-8 bg-white rounded-[44px] border border-slate-100">
            <div className="relative">
              <div className="w-24 h-24 bg-indigo-50 rounded-[44px] flex items-center justify-center animate-spin-slow">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em] animate-pulse">Scanning Grid...</p>
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Establishing Secure Uplink</p>
            </div>
          </div>
        ) : students.length > 0 ? (
          <div className="space-y-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {students.map((student, idx) => (
                <StudentCard key={student.id} student={student} index={idx} />
              ))}
            </div>

            {/* Tactical Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 md:gap-6 pt-10 border-t border-slate-50">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="w-12 h-12 md:w-16 md:h-16 rounded-[18px] md:rounded-[28px] border-2 border-slate-50 bg-white flex items-center justify-center text-slate-400 hover:border-indigo-600 hover:text-indigo-600 disabled:opacity-20 disabled:hover:border-slate-50 disabled:hover:text-slate-400 transition-all shadow-sm"
                >
                  <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                </button>

                <div className="flex gap-2 md:gap-3">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-12 h-12 md:w-16 md:h-16 rounded-[18px] md:rounded-[28px] text-[10px] md:text-xs font-black transition-all duration-500 ${currentPage === page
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
                  className="w-12 h-12 md:w-16 md:h-16 rounded-[18px] md:rounded-[28px] border-2 border-slate-50 bg-white flex items-center justify-center text-slate-400 hover:border-indigo-600 hover:text-indigo-600 disabled:opacity-20 disabled:hover:border-slate-50 disabled:hover:text-slate-400 transition-all shadow-sm"
                >
                  <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="card-base py-40 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-slate-50 rounded-[44px] flex items-center justify-center mb-10">
              <Globe className="w-10 h-10 text-slate-200" />
            </div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">Null Sector Identified</h3>
            <p className="text-slate-400 font-semibold text-lg max-w-sm mx-auto mt-4 leading-relaxed">No student identifiers matched your current synchronization parameters in the deployment grid.</p>
            <button
              onClick={() => { setSearchTerm(''); setYearFilter('all'); }}
              className="mt-10 px-10 py-5 bg-indigo-50 text-indigo-600 rounded-[32px] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-100 transition-all"
            >
              Reset Sync Parameters
            </button>
          </div>
        )}
      </div>
    </HodLayout>
  );
};

export default HodStudentManagement;
