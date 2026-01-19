import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  Building,
  Calendar,
  Edit3,
  X,
  Shield,
  Settings,
  Camera,
  MapPin,
  Globe,
  Award,
  BookOpen,
  Activity,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import HodLayout from '../../components/hod/HodLayout';

interface HodProfileData {
  name: string;
  email: string;
  phone?: string;
  department: string;
  hodType: string;
  bio?: string;
  office?: string;
  officeHours?: string;
  qualifications?: string[];
  experience?: number;
  joinDate: string;
  profileImage?: string;
}

const HodProfile: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<HodProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState<Partial<HodProfileData>>({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockProfile: HodProfileData = {
        name: user?.name || '',
        email: user?.email || '',
        phone: '+1 (555) 123-4567',
        department: user?.department || '',
        hodType: (user as any)?.hodType || 'academic',
        bio: 'Experienced academic leader with over 10 years in higher education administration. Dedicated to fostering an environment of innovation, academic excellence, and student-centric growth within the department.',
        office: 'Room 301, Academic Block A',
        officeHours: 'Monday-Friday: 9:00 AM - 5:00 PM',
        qualifications: ['Ph.D. in Computer Science', 'M.Tech in Software Engineering', 'B.Tech in Computer Science'],
        experience: 12,
        joinDate: '2020-08-15',
        profileImage: (user as any)?.profileImage || '/api/placeholder/150/150'
      };
      setProfile(mockProfile);
      setEditForm(mockProfile);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      // API call to update profile
      // await updateHodProfile(editForm);

      setProfile({ ...profile!, ...editForm });
      setIsEditing(false);
      toast.success('Identity registry updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update identity record');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditForm(profile || {});
    setIsEditing(false);
  };

  if (loading) {
    return (
      <HodLayout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-10 bg-white rounded-[48px] border border-slate-100 shadow-sm mx-auto max-w-7xl">
          <div className="relative">
            <div className="w-32 h-32 bg-indigo-50 rounded-[48px] flex items-center justify-center animate-spin-slow">
              <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full shadow-2xl"></div>
            </div>
            <User className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-indigo-600 animate-pulse" />
          </div>
          <div className="text-center space-y-3">
            <p className="text-3xl font-black text-slate-900 tracking-tighter">Synchronizing Identity Record</p>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em]">ESTABLISHING SECURE PROFILE LINK</p>
          </div>
        </div>
      </HodLayout>
    );
  }

  return (
    <HodLayout>
      <div className="max-w-7xl mx-auto space-y-14 animate-in pb-24">
        {/* Superior Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          <div>
            <h1 className="text-7xl font-black text-slate-900 tracking-[calc(-0.06em)] leading-none mb-6">
              Identity <span className="text-gradient">Registry</span>
            </h1>
            <p className="text-slate-500 font-semibold text-xl max-w-2xl leading-relaxed">
              Managing the administrative core of the <span className="text-slate-900 font-black tracking-tight">{profile?.department}</span> department sector orchestration.
            </p>
          </div>
          <div className="flex items-center gap-6">
            {isEditing ? (
              <>
                <button
                  onClick={handleCancel}
                  className="px-8 py-5 bg-white border-2 border-slate-50 rounded-[32px] text-slate-600 font-black text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-xl shadow-slate-200/50"
                >
                  <X className="w-5 h-5" />
                  Discard
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-10 py-5 premium-gradient text-white rounded-[32px] font-black text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 hover:scale-105 transition-all shadow-2xl shadow-indigo-200 disabled:opacity-50"
                >
                  <ShieldCheck className="w-5 h-5" />
                  {saving ? 'Syncing...' : 'Seal Changes'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-10 py-5 premium-gradient text-white rounded-[32px] font-black text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 hover:scale-105 transition-all shadow-2xl shadow-indigo-200"
              >
                <Edit3 className="w-5 h-5" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
          {/* Identity Core Card */}
          <div className="xl:col-span-4 space-y-10">
            <div className="card-base p-10 hover-lift group relative overflow-hidden text-center">
              <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 rounded-bl-[100px] -mr-16 -mt-16 transition-all group-hover:scale-110"></div>

              <div className="relative z-10">
                <div className="relative inline-block group/avatar">
                  <div className="w-44 h-44 rounded-[48px] overflow-hidden ring-[12px] ring-slate-50/50 shadow-2xl shadow-slate-200 transition-all duration-700 group-hover/avatar:rotate-6 group-hover/avatar:scale-105">
                    <img
                      src={profile?.profileImage || '/api/placeholder/150/150'}
                      alt="Profile"
                      className="w-full h-full object-cover transition-transform duration-[1500ms] group-hover/avatar:scale-110"
                    />
                  </div>
                  {isEditing && (
                    <button className="absolute -bottom-4 -right-4 bg-slate-900 text-white p-5 rounded-[24px] hover:bg-indigo-600 transition-all shadow-2xl shadow-slate-900/20 group-hover/avatar:-translate-x-2 group-hover/avatar:-translate-y-2">
                      <Camera className="w-6 h-6" />
                    </button>
                  )}
                </div>

                <div className="mt-10 space-y-3">
                  <h2 className="text-4xl font-black text-slate-900 tracking-tighter group-hover:text-indigo-600 transition-colors uppercase leading-none">{profile?.name}</h2>
                  <div className="flex items-center justify-center gap-2">
                    <div className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black tracking-[0.2em] border border-indigo-100 flex items-center gap-2 uppercase">
                      <Shield className="w-3.5 h-3.5" />
                      {profile?.hodType === 'academic' ? 'Academic HOD' : 'Admin Protocol'}
                    </div>
                  </div>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] mt-4">{profile?.department} DIVISION</p>
                </div>

                <div className="mt-12 pt-10 border-t border-slate-50 space-y-6">
                  {[
                    { icon: Mail, label: 'Transmission Link', value: profile?.email },
                    { icon: Phone, label: 'Secure Channel', value: profile?.phone || 'Not Registered' },
                    { icon: MapPin, label: 'Command Post', value: profile?.office || 'Not Assigned' },
                    { icon: Calendar, label: 'Active Since', value: new Date(profile?.joinDate || '').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
                  ].map((info, i) => (
                    <div key={i} className="flex items-center gap-6 group/info text-left">
                      <div className="w-12 h-12 bg-slate-50 rounded-[18px] flex items-center justify-center text-slate-400 group-hover/info:bg-white group-hover/info:text-indigo-600 group-hover/info:shadow-lg transition-all border border-transparent group-hover/info:border-indigo-100/50">
                        <info.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">{info.label}</p>
                        <p className="text-sm font-black text-slate-700 tracking-tight uppercase">{info.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Department Ecosystem Stats */}
            <div className="card-base p-10 bg-slate-900 text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-indigo-500/20 transition-all duration-1000 animate-pulse"></div>
              <div className="relative z-10 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/30">
                    <Activity className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight leading-none uppercase">Sector Performance</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-end mb-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Efficiency Protocol</span>
                      <span className="text-2xl font-black italic">98.4%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden p-0.5">
                      <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000 w-[98.4%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-end mb-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Deployment Tier</span>
                      <span className="text-2xl font-black italic">Mastery</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden p-0.5">
                      <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000 w-[100%]"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Identity Detail Matrix */}
          <div className="xl:col-span-8 space-y-12">
            {/* Semantic Profile Analytics */}
            <div className="card-base p-12 border-slate-100/50">
              <div className="flex items-center gap-6 mb-10">
                <div className="w-12 h-12 rounded-[20px] bg-slate-900 flex items-center justify-center text-white shadow-xl shadow-slate-200">
                  <Globe className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter leading-none uppercase">Bio-Metric Data</h3>
              </div>

              <div className="space-y-10">
                <div className="space-y-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] ml-2">Administrative Narrative</label>
                  {isEditing ? (
                    <textarea
                      value={editForm.bio || ''}
                      onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                      rows={5}
                      className="w-full px-8 py-6 bg-slate-50 border-none rounded-[32px] focus:ring-4 focus:ring-indigo-500/10 text-sm font-semibold transition-all placeholder:text-slate-300 resize-none leading-relaxed"
                      placeholder="Type your semantic narrative..."
                    />
                  ) : (
                    <div className="bg-slate-50/50 p-8 rounded-[32px] border border-slate-100 italic transition-colors hover:bg-white text-lg text-slate-600 leading-relaxed font-medium">
                      "{profile?.bio || 'No bio records detected in the registry.'}"
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-4">
                  <div className="space-y-6">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] ml-2 flex items-center gap-3">
                      <Building className="w-4 h-4" />
                      Sector Locality
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.office || ''}
                        onChange={(e) => setEditForm({ ...editForm, office: e.target.value })}
                        className="w-full px-8 py-5 bg-slate-50 border-none rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 text-sm font-bold uppercase tracking-tight"
                      />
                    ) : (
                      <p className="px-8 py-5 bg-white border border-slate-100 rounded-[24px] text-base font-black text-slate-900 uppercase tracking-tight shadow-sm">{profile?.office || 'Not Identified'}</p>
                    )}
                  </div>
                  <div className="space-y-6">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] ml-2 flex items-center gap-3">
                      <Settings className="w-4 h-4" />
                      Pulse Cycle
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.officeHours || ''}
                        onChange={(e) => setEditForm({ ...editForm, officeHours: e.target.value })}
                        className="w-full px-8 py-5 bg-slate-50 border-none rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 text-sm font-bold uppercase tracking-tight"
                      />
                    ) : (
                      <p className="px-8 py-5 bg-white border border-slate-100 rounded-[24px] text-base font-black text-slate-900 uppercase tracking-tight shadow-sm">{profile?.officeHours || 'Not Initialized'}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Hierarchical Qualifications */}
            <div className="card-base p-12 border-slate-100/50 relative overflow-hidden group/qual">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/20 rounded-bl-[120px] -mr-32 -mt-32 transition-transform duration-1000 group-hover/qual:scale-125"></div>
              <div className="flex items-center gap-6 mb-12 relative z-10">
                <div className="w-12 h-12 rounded-[20px] bg-slate-900 flex items-center justify-center text-white shadow-xl shadow-slate-200 group-hover/qual:rotate-12 transition-transform">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter leading-none uppercase">Identity Mastery</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                <div className="bg-slate-50/50 p-10 rounded-[40px] border border-slate-100 space-y-6">
                  <div className="flex items-center gap-4 text-slate-900">
                    <BookOpen className="w-6 h-6 text-indigo-600" />
                    <h4 className="text-xl font-black tracking-tighter uppercase leading-none">Accredited Credentials</h4>
                  </div>
                  <div className="space-y-4">
                    {profile?.qualifications?.map((qual, index) => (
                      <div key={index} className="flex items-center gap-4 group/item">
                        <div className="w-3 h-3 bg-indigo-500 rounded-full group-hover/item:scale-150 transition-transform"></div>
                        <span className="text-sm font-black text-slate-700 tracking-tight uppercase group-hover/item:text-indigo-600 transition-colors">{qual}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-10 rounded-[40px] border border-indigo-100/50 shadow-2xl shadow-indigo-500/5 flex flex-col justify-center text-center space-y-4 relative overflow-hidden group/exp">
                  <div className="absolute inset-0 bg-indigo-50/30 translate-y-full group-hover/exp:translate-y-0 transition-transform duration-700"></div>
                  <div className="relative z-10">
                    <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-4">Command Chronology</p>
                    <p className="text-6xl font-black text-indigo-900 tracking-[calc(-0.06em)] italic leading-none">{profile?.experience}<span className="text-2xl font-black ml-2 uppercase text-indigo-400 not-italic">Stages</span></p>
                    <div className="flex items-center justify-center gap-3 mt-6">
                      <ShieldCheck className="w-5 h-5 text-indigo-600 animate-pulse" />
                      <span className="text-[12px] font-black text-indigo-600 uppercase tracking-widest leading-none">Senior Orchestrator Level</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </HodLayout>
  );
};

export default HodProfile;
