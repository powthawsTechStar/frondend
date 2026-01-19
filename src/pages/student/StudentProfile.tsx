import React, { useState, useEffect, useCallback } from 'react';
import {
  User, Mail, Phone, MapPin, Book, Calendar, Edit2, Save, XCircle, CheckCircle,
  Camera, Download, Award, TrendingUp, Clock, GraduationCap,
  Users, FileText, Star, Shield, Settings, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { studentProfileService, type StudentProfileData, type UpdateProfileRequest } from '../../services/studentProfileService';
import AppLayout from '../../components/layout/AppLayout';


// Type definitions
interface StudentProfileProps {
  student?: StudentProfileData;
  onProfileUpdate?: (updatedProfile: StudentProfileData) => void;
}

interface ProfileFieldProps {
  id: keyof StudentProfileData;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  icon: React.ReactNode;
  type?: string;
  min?: number;
  max?: number;
}

interface ProfileFieldWithValidation extends ProfileFieldProps {
  validationErrors?: { [key: string]: string } | Partial<Record<keyof StudentProfileData, string>>;
}

const ProfileField: React.FC<ProfileFieldWithValidation> = ({
  id,
  label,
  value,
  onChange,
  disabled,
  icon,
  type = 'text',
  min,
  max,
  validationErrors = {}
}) => (
  <div className="space-y-2">
    <label htmlFor={id} className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">
      {label}
    </label>
    <div className="relative group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors">
        {icon}
      </div>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        min={min}
        max={max}
        className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-8 focus:ring-indigo-500/5 transition-all text-slate-900 font-bold ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-100 text-slate-500' : ''
          } ${validationErrors[id] ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/5' : ''}`}
      />
    </div>
    {validationErrors[id] && (
      <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-1 ml-2">
        {validationErrors[id]}
      </p>
    )}
  </div>
);

const StudentProfile: React.FC<StudentProfileProps> = ({ student, onProfileUpdate }) => {
  // Default empty profile
  const defaultProfile: StudentProfileData = {
    name: '',
    email: '',
    phone: '',
    address: '',
    department: '',
    year: 1,
    rollNumber: '',
    admissionDate: '',
    attendance: 0,
    studentType: 'college',
    class: '',
    section: ''
  };

  // State management
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<StudentProfileData>(student || defaultProfile);
  const [originalProfile, setOriginalProfile] = useState<StudentProfileData>(student || defaultProfile);
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Partial<Record<keyof StudentProfileData, string>>>({});
  const [activeTab, setActiveTab] = useState<'profile' | 'academic' | 'achievements'>('profile');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load profile data
  const loadProfile = useCallback(async (showRefreshIndicator = false) => {
    try {
      if (showRefreshIndicator) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const profileData = await studentProfileService.getProfile();

      // Ensure all required fields are present with fallback values
      const safeProfileData: StudentProfileData = {
        name: profileData.name || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        address: profileData.address || '',
        department: profileData.department || '',
        year: profileData.year || 1,
        rollNumber: profileData.rollNumber || '',
        admissionDate: profileData.admissionDate || '',
        attendance: profileData.attendance || 0,
        studentType: profileData.studentType || 'college',
        class: profileData.class || '',
        section: profileData.section || ''
      };

      setProfile(safeProfileData);
      setOriginalProfile({ ...safeProfileData });

      if (showRefreshIndicator) {
        toast.success('Profile refreshed successfully!');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Refresh profile data
  const handleRefresh = useCallback(() => {
    loadProfile(true);
  }, [loadProfile]);

  // Effects
  useEffect(() => {
    if (student) {
      // Ensure all required fields are present with fallback values
      const safeStudentData: StudentProfileData = {
        name: student.name || '',
        email: student.email || '',
        phone: student.phone || '',
        address: student.address || '',
        department: student.department || '',
        year: student.year || 1,
        rollNumber: student.rollNumber || '',
        admissionDate: student.admissionDate || '',
        attendance: student.attendance || 0,
        studentType: student.studentType || 'college',
        class: student.class || '',
        section: student.section || ''
      };

      setProfile(safeStudentData);
      setOriginalProfile({ ...safeStudentData });
    } else {
      // If no student prop provided, load from API
      loadProfile();
    }
  }, [student, loadProfile]);

  // Derived values
  const isDirty = JSON.stringify(profile) !== JSON.stringify(originalProfile);

  // Event handlers
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const fieldId = id as keyof StudentProfileData;

    setProfile(prev => ({
      ...prev,
      [fieldId]: fieldId === 'year' ? parseInt(value, 10) || 0 : value
    }));

    // Clear validation error when user starts typing
    setValidationErrors(prev => ({
      ...prev,
      [fieldId]: undefined
    }));
  }, []);

  const validateForm = useCallback((): boolean => {
    const validation = studentProfileService.validateProfileData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      year: profile.year
    });

    setValidationErrors(validation.errors);
    return validation.isValid;
  }, [profile]);

  const handleSave = async () => {
    if (!validateForm() || !isDirty) {
      if (!isDirty) {
        toast("No changes to save", { icon: 'ℹ️' });
        setIsEditing(false);
      }
      return;
    }

    setIsLoading(true);

    try {
      const updateData: UpdateProfileRequest = {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        address: profile.address,
        department: profile.department,
        year: profile.year,
        class: profile.class,
        section: profile.section
      };

      const updatedProfile = await studentProfileService.updateProfile(updateData);

      setProfile(updatedProfile);
      setOriginalProfile({ ...updatedProfile });
      setIsEditing(false);
      onProfileUpdate?.(updatedProfile);
      toast.success('Profile updated successfully!');
    } catch (error) {
      handleApiError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApiError = (error: unknown) => {
    let errorMessage = 'Failed to update profile. Please try again.';

    if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error('Profile update error:', error);
    toast.error(errorMessage);
  };

  const handleCancelEdit = useCallback(() => {
    setProfile({ ...originalProfile });
    setIsEditing(false);
    setValidationErrors({});
    toast('Changes discarded', { icon: '🗑️' });
  }, [originalProfile]);


  // Render tab content functions
  const renderProfileTab = () => (
    <div className="space-y-8">
      {/* Personal Information */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
              <User size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Personal Information</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Update your basic details</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <ProfileField
            id="name"
            label="Full Name"
            value={profile.name || ''}
            onChange={handleChange}
            disabled={!isEditing}
            icon={<User size={18} />}
            validationErrors={validationErrors}
          />

          <ProfileField
            id="email"
            label="Email Address"
            type="email"
            value={profile.email || ''}
            onChange={handleChange}
            disabled={!isEditing}
            icon={<Mail size={18} />}
            validationErrors={validationErrors}
          />

          <ProfileField
            id="phone"
            label="Phone Number"
            type="tel"
            value={profile.phone || ''}
            onChange={handleChange}
            disabled={!isEditing}
            icon={<Phone size={18} />}
            validationErrors={validationErrors}
          />

          <ProfileField
            id="address"
            label="Residential Address"
            value={profile.address || ''}
            onChange={handleChange}
            disabled={!isEditing}
            icon={<MapPin size={18} />}
            validationErrors={validationErrors}
          />
        </div>
      </div>

      {/* Academic Information */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-rose-50 rounded-2xl text-rose-600">
            <GraduationCap size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Academic Records</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your institutional information</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {profile.studentType === 'college' && (
            <>
              <ProfileField
                id="department"
                label="Department / Course"
                value={profile.department || ''}
                onChange={handleChange}
                disabled={!isEditing}
                icon={<Book size={18} />}
                validationErrors={validationErrors}
              />
              <ProfileField
                id="year"
                label="Academic Year"
                type="number"
                value={profile.year?.toString() || ''}
                onChange={handleChange}
                disabled={!isEditing}
                icon={<Calendar size={18} />}
                min={1}
                max={4}
                validationErrors={validationErrors}
              />
            </>
          )}

          {profile.studentType === 'school' && (
            <>
              <ProfileField
                id="class"
                label="Current Class"
                value={profile.class?.toString() || ''}
                onChange={handleChange}
                disabled={!isEditing}
                icon={<Book size={18} />}
                validationErrors={validationErrors}
              />
              <ProfileField
                id="section"
                label="Section"
                value={profile.section || ''}
                onChange={handleChange}
                disabled={!isEditing}
                icon={<Book size={18} />}
                validationErrors={validationErrors}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderAcademicTab = () => (
    <div className="space-y-8">
      {/* Performance Overview */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Performance Insights</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Real-time academic metrics</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current</p>
              <p className="text-lg font-black text-slate-900">
                {profile.studentType === 'college' ? `Semester ${(profile.year || 1) * 2}` : `Class ${profile.class || 'N/A'}`}
              </p>
            </div>
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
              <Calendar size={24} />
            </div>
          </div>

          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Attendance</p>
              <p className={`text-2xl font-black ${profile.attendance && profile.attendance >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {profile.attendance || 0}%
              </p>
            </div>
            <div className={`p-3 rounded-2xl ${profile.attendance && profile.attendance >= 75 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              <CheckCircle size={24} />
            </div>
          </div>

          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Enrollment</p>
              <p className="text-lg font-black text-slate-900">
                {profile.admissionDate ? new Date(profile.admissionDate).toLocaleDateString([], { month: 'short', year: 'numeric' }) : 'N/A'}
              </p>
            </div>
            <div className="p-3 bg-rose-50 rounded-2xl text-rose-600">
              <Star size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Services */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
            <Settings size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Student Services</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Self-service utilities</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: <FileText size={20} />, label: 'Leave Center', color: 'indigo' },
            { icon: <Download size={20} />, label: 'Transcripts', color: 'emerald' },
            { icon: <Calendar size={20} />, label: 'Timetable', color: 'rose' },
            { icon: <Users size={20} />, label: 'Faculty', color: 'amber' }
          ].map((action, i) => (
            <button
              key={i}
              className="flex flex-col items-center gap-4 p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all group"
            >
              <div className={`p-4 bg-white rounded-2xl shadow-sm group-hover:shadow-md transition-all text-${action.color}-600`}>
                {action.icon}
              </div>
              <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAchievementsTab = () => (
    <div className="space-y-8">
      {/* Badges and Accomplishments */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-amber-50 rounded-2xl text-amber-600">
            <Award size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Accomplishments</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your milestone achievements</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: "Attendance", desc: "100% attendance record", earned: profile.attendance === 100, icon: <CheckCircle /> },
            { title: "Excellence", desc: "Top 10% performance", earned: true, icon: <Star /> },
            { title: "Leadership", desc: "Class representative", earned: false, icon: <Shield /> }
          ].map((badge, i) => (
            <div key={i} className={`p-8 rounded-[2rem] border-2 transition-all ${badge.earned ? 'bg-amber-50 border-amber-100' : 'bg-slate-50 border-slate-100 opacity-60'
              }`}>
              <div className={`p-4 rounded-2xl w-fit mb-6 ${badge.earned ? 'bg-white text-amber-600 shadow-sm' : 'bg-white text-slate-300'}`}>
                {badge.icon}
              </div>
              <h4 className="text-lg font-black text-slate-900 uppercase tracking-tighter mb-1">{badge.title}</h4>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{badge.desc}</p>
              {badge.earned && <div className="mt-4 px-3 py-1 bg-amber-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest w-fit">Verified</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
            <Clock size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Update Timeline</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Recent profile activities</p>
          </div>
        </div>

        <div className="space-y-6">
          {[
            { action: 'Profile Data Updated', date: 'Today, 10:45 AM', color: 'indigo' },
            { action: 'Academic Session Registered', date: 'Yesterday, 02:30 PM', color: 'rose' },
            { action: 'Achievement Verified', date: '3 days ago', color: 'emerald' }
          ].map((activity, i) => (
            <div key={i} className="flex gap-6 items-center p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <div className={`w-3 h-3 rounded-full bg-${activity.color}-500 shadow-lg shadow-${activity.color}-100 animate-pulse`} />
              <div>
                <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{activity.action}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{activity.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <AppLayout>
      <div className="min-h-screen bg-slate-50 pb-12 font-sans selection:bg-indigo-100 selection:text-indigo-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">

          {/* Profile Header Card */}
          <div className="relative overflow-hidden bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 sm:p-12 mb-8">
            <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60" />
            <div className="absolute bottom-0 left-0 translate-y-24 -translate-x-24 w-80 h-80 bg-rose-50 rounded-full blur-3xl opacity-40" />

            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
              <div className="flex items-center gap-6">
                <div className="relative group">
                  <div className="h-24 w-24 rounded-[2rem] bg-slate-100 flex items-center justify-center shadow-inner overflow-hidden border-2 border-white ring-8 ring-slate-50 group-hover:ring-indigo-50 transition-all duration-500">
                    {profilePicture ? (
                      <img src={profilePicture} alt="Profile" className="h-full w-full object-cover transform transition-transform duration-700 group-hover:scale-110" />
                    ) : (
                      <div className="text-slate-300 group-hover:text-indigo-500 transition-colors duration-500">
                        <User size={48} />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            setProfilePicture(e.target?.result as string);
                            toast.success('Profile picture updated!');
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      input.click();
                    }}
                    className="absolute -bottom-2 -right-2 h-10 w-10 bg-white text-indigo-600 rounded-2xl flex items-center justify-center shadow-lg border border-slate-100 hover:scale-110 active:scale-95 transition-all duration-200"
                  >
                    <Camera size={18} />
                  </button>
                </div>

                <div>
                  <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none mb-3">
                    {profile.name || 'Student Profile'}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3">
                    {profile.rollNumber && (
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-black uppercase tracking-widest">
                        ID: {profile.rollNumber}
                      </span>
                    )}
                    {profile.department && (
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-black uppercase tracking-widest">
                        {profile.department}
                      </span>
                    )}
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-black uppercase tracking-widest">
                      Status: Active
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="p-4 bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 rounded-2xl transition-all active:scale-95 group"
                >
                  <RefreshCw size={20} className={isRefreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'} />
                </button>

                {isEditing ? (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleCancelEdit}
                      className="flex items-center gap-2 px-6 py-4 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95"
                    >
                      <XCircle size={18} />
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isLoading || !isDirty}
                      className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-lg shadow-indigo-100 disabled:opacity-50"
                    >
                      <Save size={18} />
                      {isLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-lg shadow-slate-200"
                  >
                    <Edit2 size={18} />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="mt-12 flex items-center gap-2 p-1.5 bg-slate-100/50 rounded-2xl w-fit">
              {[
                { id: 'profile' as const, label: 'Personal', icon: <User size={16} /> },
                { id: 'academic' as const, label: 'Academic', icon: <GraduationCap size={16} /> },
                { id: 'achievements' as const, label: 'Achievements', icon: <Award size={16} /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600 hover:bg-white/50'
                    }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-100 transition-all">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Attendance</p>
                <p className={`text-2xl font-black ${profile.attendance >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {profile.attendance || 0}%
                </p>
              </div>
              <div className={`p-4 rounded-[1.25rem] ${profile.attendance >= 75 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                <TrendingUp size={24} />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-100 transition-all">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Leaves</p>
                <p className="text-2xl font-black text-slate-900">12</p>
              </div>
              <div className="p-4 bg-indigo-50 text-indigo-600 rounded-[1.25rem]">
                <Clock size={24} />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-100 transition-all">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Credits</p>
                <p className="text-2xl font-black text-slate-900">24.5</p>
              </div>
              <div className="p-4 bg-rose-50 text-rose-600 rounded-[1.25rem]">
                <Star size={24} />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-100 transition-all">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">GPA</p>
                <p className="text-2xl font-black text-slate-900">3.8</p>
              </div>
              <div className="p-4 bg-amber-50 text-amber-600 rounded-[1.25rem]">
                <Award size={24} />
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'profile' && renderProfileTab()}
            {activeTab === 'academic' && renderAcademicTab()}
            {activeTab === 'achievements' && renderAchievementsTab()}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};



export default StudentProfile;
