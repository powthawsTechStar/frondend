import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  School,
  Languages,
  CheckCircle,
  Shield,
  ArrowRight,
  Key
} from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import { AuthService } from '../../services/authService';

type Language = 'en' | 'ta';

const translations = {
  en: {
    portalName: 'Stulev',
    tagline: 'Leave Management System',
    title: 'Reset Your Password',
    description: 'Enter your new password below to regain access to your account.',
    passwordLabel: 'New Password',
    passwordPlaceholder: 'Enter new password',
    confirmPasswordLabel: 'Confirm New Password',
    confirmPasswordPlaceholder: 'Confirm new password',
    resetBtn: 'Reset Password',
    resetting: 'Resetting Password...',
    backToLogin: 'Back to login',
    requirementsTitle: 'Password requirements:',
    req1: 'At least 6 characters long',
    req2: 'Must match the confirmation password',
    secureReset: 'Secure Recovery',
    institutionalVerify: 'Institutional Verification',
    identityCheck: 'Password Update'
  },
  ta: {
    portalName: 'Stulev',
    tagline: 'விடுப்பு மேலாண்மை அமைப்பு',
    title: 'உங்கள் கடவுச்சொல்லை மீட்டமைக்கவும்',
    description: 'உங்கள் கணக்கிற்கான அணுகலை மீண்டும் பெற கீழே உள்ள புதிய கடவுச்சொல்லை உள்ளிடவும்.',
    passwordLabel: 'புதிய கடவுச்சொல்',
    passwordPlaceholder: 'புதிய கடவுச்சொல்லை உள்ளிடவும்',
    confirmPasswordLabel: 'புதிய கடவுச்சொல்லை உறுதிப்படுத்தவும்',
    confirmPasswordPlaceholder: 'புதிய கடவுச்சொல்லை உறுதிப்படுத்தவும்',
    resetBtn: 'கடவுச்சொல்லை மீட்டமை',
    resetting: 'கடவுச்சொல் மீட்டமைக்கப்படுகிறது...',
    backToLogin: 'உள்நுழைவுக்குத் திரும்பவும்',
    requirementsTitle: 'கடவுச்சொல் தேவைகள்:',
    req1: 'குறைந்தது 6 எழுத்துக்கள் நீளம்',
    req2: 'உறுதிப்படுத்தல் கடவுச்சொல்லுடன் பொருந்த வேண்டும்',
    secureReset: 'பாதுகாப்பான மீட்பு',
    institutionalVerify: 'நிறுவன சரிபார்ப்பு',
    identityCheck: 'கடவுச்சொல் புதுப்பிப்பு'
  }
};

const ResetPasswordPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });

  const t = translations[language];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error(language === 'ta' ? 'கடவுச்சொற்கள் பொருந்தவில்லை' : 'Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error(language === 'ta' ? 'கடவுச்சொல் குறைந்தது 6 எழுத்துக்கள் நீளமாக இருக்க வேண்டும்' : 'Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      if (!token) {
        throw new Error(language === 'ta' ? 'மீட்டமைப்பு டோக்கன் இல்லை' : 'Reset token is missing');
      }

      const response = await AuthService.resetPassword(token, {
        password: formData.password,
        passwordConfirm: formData.confirmPassword
      });

      toast.success(response.message || (language === 'ta' ? 'கடவுச்சொல் மீட்டமைக்கப்பட்டது! புதிய கடவுச்சொல் மூலம் நுழையலாம்.' : 'Password reset successful! You can now login with your new password.'));
      navigate('/login');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : (language === 'ta' ? 'மீட்டமைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.' : 'Failed to reset password. Please try again.');
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 -left-32 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 right-1/4 w-64 h-64 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Left Side - Hero / Branding */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="md:w-5/12 lg:w-4/12 bg-gradient-to-br from-indigo-950 via-indigo-900 to-blue-900 text-white p-8 md:p-12 relative overflow-hidden flex flex-col justify-between min-h-[300px] md:min-h-screen z-10 shadow-2xl"
      >
        {/* Animated Mesh Gradient Background */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full border-[40px] border-blue-400/30 animate-spin-slow"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-gradient-to-tl from-blue-500/30 to-purple-500/30 blur-3xl animate-pulse"></div>
        </div>

        {/* Logo and Branding */}
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-3 mb-10 text-white">
            <div className="flex items-center gap-3">
              <div className="bg-white/15 p-3 rounded-xl backdrop-blur-md border border-white/20 shadow-xl">
                <School size={32} className="text-blue-200" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">{t.portalName}</h1>
                <p className="text-xs text-blue-300/80 font-medium">{t.tagline}</p>
              </div>
            </div>

            {/* Language Toggle */}
            <div className="relative z-20">
              <button
                type="button"
                onClick={() => setLanguage(l => l === 'en' ? 'ta' : 'en')}
                className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-full text-xs font-medium transition-all group"
              >
                <Languages size={14} className="text-blue-200" />
                <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-4xl md:text-5xl font-extrabold leading-tight"
            >
              {t.title}
            </motion.h2>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="relative z-10 mt-12 space-y-4"
        >
          <div className="flex items-center gap-3 text-blue-100/80">
            <Shield size={18} className="text-blue-400" />
            <span className="text-sm font-medium">{t.secureReset}</span>
          </div>
          <div className="flex items-center gap-3 text-blue-100/80">
            <CheckCircle size={18} className="text-blue-400" />
            <span className="text-sm font-medium">{t.institutionalVerify}</span>
          </div>
        </motion.div>

        <div className="relative z-10 mt-auto pt-8 border-t border-white/10 hidden md:block">
          <Link to="/login" className="text-xs text-blue-300/60 hover:text-blue-200 flex items-center gap-2 transition-colors font-bold uppercase tracking-wider">
            <ArrowLeft size={12} /> {t.backToLogin}
          </Link>
        </div>
      </motion.div>

      {/* Right Side - Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 md:pl-[41.666667%] lg:pl-[33.333333%]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="max-w-md w-full"
        >
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 md:p-10 relative overflow-hidden">
            {/* Form Header */}
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-6 w-1 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full"></div>
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest leading-none">{t.identityCheck}</h2>
              </div>
              <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">{t.title}</h3>
              <p className="mt-2 text-gray-500 font-medium">{t.description}</p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <Input
                id="password"
                name="password"
                label={t.passwordLabel}
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={handleInputChange}
                placeholder={t.passwordPlaceholder}
                icon={<Lock size={18} className="text-gray-400" />}
                className="rounded-2xl border-gray-100 focus:border-blue-500 focus:ring-blue-500/20 py-3"
                rightIcon={
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="focus:outline-none text-gray-400 hover:text-blue-600 transition-colors mr-1"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />

              <Input
                id="confirmPassword"
                name="confirmPassword"
                label={t.confirmPasswordLabel}
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder={t.confirmPasswordPlaceholder}
                icon={<Lock size={18} className="text-gray-400" />}
                className="rounded-2xl border-gray-100 focus:border-blue-500 focus:ring-blue-500/20 py-3"
                rightIcon={
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="focus:outline-none text-gray-400 hover:text-blue-600 transition-colors mr-1"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />

              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider mb-2">
                  <Key size={14} className="text-blue-600" />
                  {t.requirementsTitle}
                </div>
                <ul className="text-sm text-slate-600 space-y-1.5 font-medium">
                  <li className="flex items-center gap-2">
                    <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                    {t.req1}
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                    {t.req2}
                  </li>
                </ul>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transform active:scale-[0.98] transition-all flex items-center justify-center gap-2 group border-none"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>{t.resetting}</span>
                    </>
                  ) : (
                    <>
                      <span>{t.resetBtn}</span>
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </div>

              <div className="text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors gap-2"
                >
                  <ArrowLeft size={16} />
                  {t.backToLogin}
                </Link>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
