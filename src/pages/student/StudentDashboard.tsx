import React, { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  Plus,
  TrendingUp,
  BarChart3,
  AlertCircle,
  Languages,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { leaveService } from '../../services/leaveService';

// Helper function to get status icon with semantic styling
const getStatusIcon = (status: string) => {
  switch (status) {
    case 'approved':
      return <div className="p-1 bg-emerald-100 rounded-full"><CheckCircle className="h-4 w-4 text-emerald-600" /></div>;
    case 'rejected':
      return <div className="p-1 bg-rose-100 rounded-full"><XCircle className="h-4 w-4 text-rose-600" /></div>;
    case 'pending':
      return <div className="p-1 bg-amber-100 rounded-full"><Clock className="h-4 w-4 text-amber-600" /></div>;
    case 'cancelled':
      return <div className="p-1 bg-slate-100 rounded-full"><XCircle className="h-4 w-4 text-slate-500" /></div>;
    default:
      return <div className="p-1 bg-slate-100 rounded-full"><Clock className="h-4 w-4 text-slate-500" /></div>;
  }
};

// Enhanced interfaces
interface LeaveRequest {
  _id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  appliedDate: string;
  duration: number;
  currentStep: 'teacher' | 'hod' | 'principal' | 'completed';
  approvedBy?: { name: string };
  adminComments?: string;
}

interface DashboardStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

interface LeaveBalance {
  type: string;
  total: number;
  used: number;
  remaining: number;
}

interface QuickTemplate {
  id: string;
  name: string;
  type: string;
  duration: number;
  reason: string;
}

interface AttendanceData {
  percentage: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  trend: 'up' | 'down' | 'stable';
}

// Translation interface
interface Translations {
  // Header and Welcome
  welcomeBack: string;
  dashboardOverview: string;

  // Quick Actions
  quickActions: string;
  applyForLeave: string;
  viewLeaveHistory: string;
  viewProfile: string;

  // Leave Balance
  leaveBalance: string;
  used: string;
  remaining: string;
  sick: string;
  vacation: string;
  personal: string;

  // Attendance
  attendanceOverview: string;
  overall: string;
  present: string;
  absent: string;
  trend: string;

  // Quick Templates
  quickLeaveTemplates: string;
  useTemplate: string;
  medicalAppointment: string;
  familyEmergency: string;
  sickLeave: string;
  doctorAppointment: string;
  familyEmergencyReason: string;
  feelingUnwell: string;
  days: string;
  day: string;

  // Statistics
  totalLeaves: string;
  approved: string;
  pending: string;
  rejected: string;

  // Recent Applications
  recentApplications: string;
  viewAll: string;
  leave: string;
  admin: string;
  noRecentApplications: string;
  applyFirstLeave: string;

  // Actions and Messages
  usingTemplate: string;
  language: string;
  switchLanguage: string;
}

// Translations object
const translations: Record<'en' | 'ta', Translations> = {
  en: {
    // Header and Welcome
    welcomeBack: "Welcome back",
    dashboardOverview: "Here's an overview of your leave applications and attendance",

    // Quick Actions
    quickActions: "Quick Actions",
    applyForLeave: "Apply for Leave",
    viewLeaveHistory: "View Leave History",
    viewProfile: "View Profile",

    // Leave Balance
    leaveBalance: "Leave Balance",
    used: "Used",
    remaining: "Remaining",
    sick: "Sick",
    vacation: "Vacation",
    personal: "Personal",

    // Attendance
    attendanceOverview: "Attendance Overview",
    overall: "Overall",
    present: "Present",
    absent: "Absent",
    trend: "Trend",

    // Quick Templates
    quickLeaveTemplates: "Quick Leave Templates",
    useTemplate: "Use Template",
    medicalAppointment: "Medical Appointment",
    familyEmergency: "Family Emergency",
    sickLeave: "Sick Leave",
    doctorAppointment: "Medical appointment with doctor",
    familyEmergencyReason: "Family emergency requiring immediate attention",
    feelingUnwell: "Feeling unwell and need rest",
    days: "days",
    day: "day",

    // Statistics
    totalLeaves: "Total Leaves",
    approved: "Approved",
    pending: "Pending",
    rejected: "Rejected",

    // Recent Applications
    recentApplications: "Recent Applications",
    viewAll: "View All",
    leave: "Leave",
    admin: "Admin",
    noRecentApplications: "No recent leave applications",
    applyFirstLeave: "Apply for Your First Leave",

    // Actions and Messages
    usingTemplate: "Using",
    language: "Language",
    switchLanguage: "Switch to Tamil"
  },
  ta: {
    // Header and Welcome
    welcomeBack: "மீண்டும் வரவேற்கிறோம்",
    dashboardOverview: "உங்கள் விடுப்பு விண்ணப்பங்கள் மற்றும் வருகையின் கண்ணோட்டம் இங்கே உள்ளது",

    // Quick Actions
    quickActions: "விரைவு செயல்கள்",
    applyForLeave: "விடுப்பு விண்ணப்பம்",
    viewLeaveHistory: "விடுப்பு வரலாறு",
    viewProfile: "சுயவிவரம்",

    // Leave Balance
    leaveBalance: "விடுப்பு இருப்பு",
    used: "பயன்படுத்தப்பட்டது",
    remaining: "மீதமுள்ளது",
    sick: "நோய்",
    vacation: "விடுமுறை",
    personal: "தனிப்பட்ட",

    // Attendance
    attendanceOverview: "வருகை கண்ணோட்டம்",
    overall: "மொத்தம்",
    present: "வந்தது",
    absent: "வராதது",
    trend: "போக்கு",

    // Quick Templates
    quickLeaveTemplates: "விரைவு விடுப்பு வார்ப்புருக்கள்",
    useTemplate: "வார்ப்புரு பயன்படுத்து",
    medicalAppointment: "மருத்துவ சந்திப்பு",
    familyEmergency: "குடும்ப அவசரம்",
    sickLeave: "நோய் விடுப்பு",
    doctorAppointment: "மருத்துவருடன் சந்திப்பு",
    familyEmergencyReason: "உடனடி கவனம் தேவைப்படும் குடும்ப அவசரம்",
    feelingUnwell: "உடல்நிலை சரியில்லாமல் ஓய்வு தேவை",
    days: "நாட்கள்",
    day: "நாள்",

    // Statistics
    totalLeaves: "மொத்த விடுப்புகள்",
    approved: "அனுமதிக்கப்பட்டது",
    pending: "நிலுவையில்",
    rejected: "நிராகரிக்கப்பட்டது",

    // Recent Applications
    recentApplications: "சமீபத்திய விண்ணப்பங்கள்",
    viewAll: "அனைத்தையும் பார்க்க",
    leave: "விடுப்பு",
    admin: "நிர்வாகம்",
    noRecentApplications: "சமீபத்திய விடுப்பு விண்ணப்பங்கள் இல்லை",
    applyFirstLeave: "உங்கள் முதல் விடுப்பு விண்ணப்பம்",

    // Actions and Messages
    usingTemplate: "பயன்படுத்துகிறது",
    language: "மொழி",
    switchLanguage: "ஆங்கிலத்திற்கு மாற்று"
  }
};

// Quick leave templates generator function
const getQuickLeaveTemplates = (t: Translations): QuickTemplate[] => [
  {
    id: '1',
    name: t.medicalAppointment,
    type: 'medical',
    duration: 1,
    reason: t.doctorAppointment
  },
  {
    id: '2',
    name: t.familyEmergency,
    type: 'personal',
    duration: 2,
    reason: t.familyEmergencyReason
  },
  {
    id: '3',
    name: t.sickLeave,
    type: 'sick',
    duration: 1,
    reason: t.feelingUnwell
  }
];

// Enhanced Quick Actions Component
const QuickActionsSection = ({ navigate, t }: { navigate: (path: string) => void, t: Translations }) => {
  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
      <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">{t.quickActions}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button
          onClick={() => navigate('/student/apply')}
          className="flex items-center justify-between p-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl transition-all shadow-md shadow-indigo-100 group active:scale-[0.98]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Plus size={24} />
            </div>
            <span className="font-bold text-lg">{t.applyForLeave}</span>
          </div>
          <div className="p-2 bg-white/10 rounded-lg group-hover:translate-x-1 transition-transform">
            <TrendingUp className="rotate-90" size={18} />
          </div>
        </button>

        <button
          onClick={() => navigate('/student/history')}
          className="flex items-center justify-between p-6 bg-white border-2 border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 text-slate-700 rounded-2xl transition-all group active:scale-[0.98]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 rounded-xl">
              <Calendar size={24} className="text-indigo-600" />
            </div>
            <span className="font-bold text-lg">{t.viewLeaveHistory}</span>
          </div>
          <div className="p-2 bg-slate-50 group-hover:bg-indigo-100 rounded-lg transition-colors">
            <Clock size={18} className="text-slate-400" />
          </div>
        </button>

        <button
          onClick={() => navigate('/student/profile')}
          className="flex items-center justify-between p-6 bg-white border-2 border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 text-slate-700 rounded-2xl transition-all group active:scale-[0.98]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 rounded-xl">
              <FileText size={24} className="text-indigo-600" />
            </div>
            <span className="font-bold text-lg">{t.viewProfile}</span>
          </div>
          <div className="p-2 bg-slate-50 group-hover:bg-indigo-100 rounded-lg transition-colors">
            <Plus size={18} className="rotate-45 text-slate-400" />
          </div>
        </button>
      </div>
    </div>
  );
};

// Leave Balance Component
const LeaveBalanceSection = ({ balances, t }: { balances: LeaveBalance[], t: Translations }) => {
  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'sick': return t.sick;
      case 'vacation': return t.vacation;
      case 'personal': return t.personal;
      default: return type;
    }
  };

  const getColorClass = (type: string) => {
    switch (type) {
      case 'sick': return 'bg-rose-500';
      case 'vacation': return 'bg-emerald-500';
      case 'personal': return 'bg-indigo-500';
      default: return 'bg-slate-500';
    }
  };

  const getBgClass = (type: string) => {
    switch (type) {
      case 'sick': return 'bg-rose-50';
      case 'vacation': return 'bg-emerald-50';
      case 'personal': return 'bg-indigo-50';
      default: return 'bg-slate-50';
    }
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
      <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">{t.leaveBalance}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {balances.map((balance) => (
          <div key={balance.type} className={`rounded-3xl p-6 border border-slate-100 ${getBgClass(balance.type)} transition-all hover:shadow-md hover:scale-[1.02]`}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-black text-slate-900 uppercase tracking-wide text-xs">{getTypeLabel(balance.type)}</h3>
              <span className="text-2xl font-black text-slate-900">{balance.remaining}</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                <span>{t.used}: {balance.used}</span>
                <span>{t.remaining}: {balance.remaining}</span>
              </div>
              <div className="overflow-hidden h-2.5 bg-white rounded-full shadow-inner">
                <div
                  className={`${getColorClass(balance.type)} h-2.5 rounded-full transition-all duration-1000 ease-out shadow-sm`}
                  style={{ width: `${(balance.used / balance.total) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Quick Templates Component
const QuickTemplatesSection = ({ templates, onUseTemplate, t }: {
  templates: QuickTemplate[],
  onUseTemplate: (template: QuickTemplate) => void,
  t: Translations
}) => {
  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
      <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">{t.quickLeaveTemplates}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {templates.map((template) => (
          <div key={template.id} className="group relative bg-slate-50 border-2 border-transparent rounded-[2rem] p-6 transition-all hover:bg-indigo-50/50 hover:border-indigo-100 active:scale-[0.98]">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-slate-900 text-lg group-hover:text-indigo-700 transition-colors">{template.name}</h3>
              <div className="p-2 bg-white rounded-xl shadow-sm">
                <Plus size={16} className="text-indigo-600" />
              </div>
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
              {template.duration} {template.duration > 1 ? t.days : t.day} Duration
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-6 italic">"{template.reason}"</p>
            <button
              onClick={() => onUseTemplate(template)}
              className="w-full py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 shadow-sm transition-all"
            >
              {t.useTemplate}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// Attendance Overview Component
const AttendanceOverview = ({ attendance, t }: { attendance: AttendanceData, t: Translations }) => {
  const getTrendIcon = () => {
    switch (attendance.trend) {
      case 'up':
        return <div className="p-2 bg-emerald-50 rounded-lg"><TrendingUp className="h-5 w-5 text-emerald-600" /></div>;
      case 'down':
        return <div className="p-2 bg-rose-50 rounded-lg"><TrendingUp className="h-5 w-5 text-rose-600 rotate-180" /></div>;
      default:
        return <div className="p-2 bg-slate-50 rounded-lg"><BarChart3 className="h-5 w-5 text-slate-400" /></div>;
    }
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
      <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">{t.attendanceOverview}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100 flex flex-col items-center justify-center text-center">
          <div className="text-3xl font-black text-indigo-700 mb-1">{attendance.percentage}%</div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{t.overall}</div>
        </div>
        <div className="p-6 bg-white border border-slate-100 rounded-3xl flex flex-col items-center justify-center text-center">
          <div className="text-3xl font-black text-emerald-600 mb-1">{attendance.presentDays}</div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{t.present}</div>
        </div>
        <div className="p-6 bg-white border border-slate-100 rounded-3xl flex flex-col items-center justify-center text-center">
          <div className="text-3xl font-black text-rose-600 mb-1">{attendance.absentDays}</div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{t.absent}</div>
        </div>
        <div className="p-6 bg-white border border-slate-100 rounded-3xl flex flex-col items-center justify-center text-center">
          {getTrendIcon()}
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 leading-none">{t.trend}</div>
        </div>
      </div>
    </div>
  );
};

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });
  const [recentLeaves, setRecentLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<'en' | 'ta'>('en');

  // Get current translations
  const t = translations[language];

  // Mock data for new features
  const [leaveBalances] = useState<LeaveBalance[]>([
    { type: 'sick', total: 12, used: 3, remaining: 9 },
    { type: 'vacation', total: 20, used: 8, remaining: 12 },
    { type: 'personal', total: 10, used: 2, remaining: 8 }
  ]);

  const [attendanceData] = useState<AttendanceData>({
    percentage: 85,
    totalDays: 120,
    presentDays: 102,
    absentDays: 18,
    trend: 'up'
  });

  // Get quick leave templates with current language
  const quickLeaveTemplates = getQuickLeaveTemplates(t);

  // Language toggle function
  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ta' : 'en');
  };

  // Helper function to calculate duration
  const calculateDuration = useCallback((startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }, []);

  // Handle using a quick template
  const handleUseTemplate = (template: QuickTemplate) => {
    // Navigate to apply page with pre-filled data
    navigate('/student/apply', {
      state: {
        template: {
          leaveType: template.type,
          reason: template.reason,
          duration: template.duration
        }
      }
    });
    toast.success(`${t.usingTemplate} ${template.name} template`);
  };

  // Fetch dashboard data from API
  const fetchDashboardData = useCallback(async () => {
    try {
      setError(null);

      // Fetch leave applications
      const leaveResponse = await leaveService.getLeaveApplications({ limit: 5 });

      if (leaveResponse.status === 'success' && leaveResponse.data?.leaves) {
        const leaves = leaveResponse.data.leaves.map((leave: any) => ({
          ...leave,
          duration: calculateDuration(leave.startDate, leave.endDate),
          appliedDate: leave.createdAt || leave.appliedDate
        }));

        setRecentLeaves(leaves);

        // Calculate statistics
        const stats = {
          total: leaves.length,
          pending: leaves.filter((leave: LeaveRequest) => leave.status === 'pending').length,
          approved: leaves.filter((leave: LeaveRequest) => leave.status === 'approved').length,
          rejected: leaves.filter((leave: LeaveRequest) => leave.status === 'rejected').length
        };
        setStats(stats);
      } else {
        // Fallback to empty data if API fails
        setRecentLeaves([]);
        setStats({ total: 0, pending: 0, approved: 0, rejected: 0 });
      }

    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError('Failed to load dashboard data');
      toast.error('Failed to load latest data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [calculateDuration]);

  // Initial data fetch
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Loading state
  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center bg-white p-8 rounded-lg shadow-lg max-w-md">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Dashboard</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button
              variant="primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="min-h-screen bg-slate-50 pb-12 font-sans selection:bg-indigo-100 selection:text-indigo-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
          {/* Welcome Section */}
          <div className="relative overflow-hidden bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 sm:p-12 mb-8">
            <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60" />
            <div className="absolute bottom-0 left-0 translate-y-24 -translate-x-24 w-80 h-80 bg-rose-50 rounded-full blur-3xl opacity-40" />

            <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
              <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none mb-4">
                  {t.welcomeBack}, <span className="text-indigo-600">{user?.name}</span>!
                </h1>
                <p className="text-slate-500 font-medium text-lg max-w-2xl">
                  {t.dashboardOverview}
                </p>
              </div>
              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className="group flex items-center gap-3 bg-slate-50 hover:bg-white border-2 border-slate-100 hover:border-indigo-100 rounded-2xl px-6 py-3.5 transition-all active:scale-95 shadow-sm"
              >
                <div className="p-2 bg-indigo-50 rounded-xl group-hover:bg-indigo-600 transition-colors">
                  <Languages className="h-5 w-5 text-indigo-600 group-hover:text-white" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{t.language}</div>
                  <div className="text-sm font-bold text-slate-900 leading-none">
                    {language === 'en' ? 'தமிழ் (TN)' : 'English (US)'}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <QuickActionsSection navigate={navigate} t={t} />

          {/* Statistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
              <div className="absolute top-0 right-0 w-24 h-24 -translate-y-8 translate-x-8 bg-indigo-50 rounded-full group-hover:bg-indigo-100 transition-colors" />
              <div className="relative">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-6">
                  <FileText className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{t.totalLeaves}</h3>
                <p className="text-4xl font-black text-slate-900">{stats.total}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
              <div className="absolute top-0 right-0 w-24 h-24 -translate-y-8 translate-x-8 bg-emerald-50 rounded-full group-hover:bg-emerald-100 transition-colors" />
              <div className="relative">
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-6">
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{t.approved}</h3>
                <p className="text-4xl font-black text-slate-900">{stats.approved}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
              <div className="absolute top-0 right-0 w-24 h-24 -translate-y-8 translate-x-8 bg-amber-50 rounded-full group-hover:bg-amber-100 transition-colors" />
              <div className="relative">
                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-6">
                  <Clock className="h-6 w-6 text-amber-600" />
                </div>
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{t.pending}</h3>
                <p className="text-4xl font-black text-slate-900">{stats.pending}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
              <div className="absolute top-0 right-0 w-24 h-24 -translate-y-8 translate-x-8 bg-rose-50 rounded-full group-hover:bg-rose-100 transition-colors" />
              <div className="relative">
                <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center mb-6">
                  <XCircle className="h-6 w-6 text-rose-600" />
                </div>
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{t.rejected}</h3>
                <p className="text-4xl font-black text-slate-900">{stats.rejected}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Leave Balance & Attendance in one column for balance */}
            <div className="space-y-8">
              <LeaveBalanceSection balances={leaveBalances} t={t} />
              <AttendanceOverview attendance={attendanceData} t={t} />
            </div>

            {/* Recent Leave Applications */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden h-fit">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 rounded-xl shadow-md rotate-3">
                    <Calendar size={20} className="text-white" />
                  </div>
                  <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">{t.recentApplications}</h2>
                </div>
                <button
                  onClick={() => navigate('/student/history')}
                  className="px-6 py-2 bg-slate-50 hover:bg-white text-slate-600 hover:text-indigo-600 border border-slate-100 hover:border-indigo-100 rounded-xl font-bold text-sm transition-all active:scale-95"
                >
                  {t.viewAll}
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {recentLeaves.length > 0 ? (
                  recentLeaves.map((leave) => (
                    <div key={leave._id} className="p-8 hover:bg-slate-50 transition-colors group">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-3">
                            <h3 className="text-xl font-black text-slate-900 capitalize">
                              {leave.leaveType}
                            </h3>
                            <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter border shadow-sm
                              ${leave.status === 'approved' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                                leave.status === 'rejected' ? 'bg-rose-50 border-rose-100 text-rose-700' :
                                  leave.status === 'pending' ? 'bg-amber-50 border-amber-100 text-amber-700' :
                                    'bg-slate-50 border-slate-100 text-slate-700'}`}>
                              {leave.status}
                            </div>
                            {leave.status === 'pending' && (
                              <div className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter bg-indigo-50 border border-indigo-100 text-indigo-700 shadow-sm ml-2">
                                At: {leave.currentStep}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 font-bold uppercase tracking-widest mb-4">
                            <div className="flex items-center gap-2">
                              <Calendar size={14} className="text-slate-300" />
                              {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock size={14} className="text-slate-300" />
                              {leave.duration} {leave.duration > 1 ? t.days : t.day}
                            </div>
                          </div>
                          <p className="text-slate-600 font-medium leading-relaxed italic border-l-4 border-indigo-100 pl-4 py-1 bg-indigo-50/20 rounded-r-lg group-hover:bg-white transition-colors">
                            "{leave.reason}"
                          </p>
                          {leave.adminComments && (
                            <div className="mt-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-start gap-4">
                              <div className="p-2 bg-white rounded-lg shadow-sm">
                                <AlertCircle size={16} className="text-indigo-600" />
                              </div>
                              <p className="text-xs text-slate-500 leading-relaxed italic">
                                <span className="font-black text-slate-900 uppercase pr-2">{t.admin}:</span>
                                {leave.adminComments}
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="hidden sm:block">
                          {getStatusIcon(leave.status)}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-16 text-center space-y-6">
                    <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner border border-slate-100">
                      <FileText className="h-10 w-10 text-slate-300" />
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-slate-900 mb-2">{t.noRecentApplications}</h4>
                      <p className="text-slate-400 font-medium max-w-xs mx-auto">Start your application process to see your leave requests here.</p>
                    </div>
                    <button
                      onClick={() => navigate('/student/apply')}
                      className="inline-flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-95"
                    >
                      <Plus size={18} />
                      {t.applyFirstLeave}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Templates Section at the end for desktop flow */}
          <QuickTemplatesSection
            templates={quickLeaveTemplates}
            onUseTemplate={handleUseTemplate}
            t={t}
          />
        </div>
      </div>
    </AppLayout>
  );
};

export default StudentDashboard;