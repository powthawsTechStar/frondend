import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  Lock,
  Eye,
  EyeOff,
  School,
  Languages,
  ArrowRight,
  CheckCircle,
  Shield,
  Activity,
  Sparkles,
  Command
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

type Language = 'en' | 'ta';

const translations = {
  en: {
    portalName: 'Stulev',
    tagline: 'Leave Management System',
    signInTitle: 'Sign in to your account',
    welcomeBack: 'Welcome Back!',
    heroDescription: 'Manage your leaves efficiently with Stulev. Your digital bridge to institutional transparency.',
    emailLabel: 'Email Address',
    emailPlaceholder: 'Enter your email',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot your password?',
    signInBtn: 'Sign in',
    signingIn: 'Signing in...',
    noAccount: "Don't have an account?",
    createAccount: 'Create a new account',
    secureLogin: 'Secure & Encrypted login',
    institutionalAccess: 'Institutional Access',
    realTime: 'Real-time Updates',
    backToHome: 'Back to website',
  },
  ta: {
    portalName: 'Stulev',
    tagline: 'விடுப்பு மேலாண்மை அமைப்பு',
    signInTitle: 'உங்கள் கணக்கில் உள்நுழையவும்',
    welcomeBack: 'மீண்டும் வருக!',
    heroDescription: 'Stulev மூலம் உங்கள் விடுப்புகளை திறமையாக நிர்வகிக்கவும். நிறுவன வெளிப்படைத்தன்மைக்கான உங்கள் டிஜிட்டல் பாலம்.',
    emailLabel: 'மின்னஞ்சல் முகவரி',
    emailPlaceholder: 'உங்கள் மின்னஞ்சலை உள்ளிடவும்',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்',
    rememberMe: 'என்னை நினைவில் கொள்க',
    forgotPassword: 'கடவுச்சொல்லை மறந்துவிட்டீர்களா?',
    signInBtn: 'உள்நுழைக',
    signingIn: 'உள்நுழைகிறது...',
    noAccount: 'கணக்கு இல்லையா?',
    createAccount: 'புதிய கணக்கை உருவாக்கவும்',
    secureLogin: 'பாதுகாப்பான மற்றும் மறைகுறியாக்கப்பட்ட உள்நுழைவு',
    institutionalAccess: 'நிறுவன அணுகல்',
    realTime: 'நிகழ்நேர புதுப்பிப்புகள்',
    backToHome: 'வலைத்தளத்திற்கு திரும்பவும்',
  }
};

// Login form schema
const loginSchema = z.object({
  email: z.string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string()
    .min(6, "Password must be at least 6 characters long"),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<Language>('en');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const t = translations[language];

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      console.log('Login attempt:', { email: data.email });

      // Use the login function from AuthContext
      const result = await login(data.email, data.password);

      if (!result || !result.user) {
        throw new Error('Login failed - no user data received');
      }

      // Navigate based on user role
      const redirectPaths = {
        student: '/student',
        teacher: '/teacher',
        hod: '/hod/dashboard',
        principal: '/principal/dashboard',
        headmaster: '/headmaster/dashboard',
        admin: '/admin/'
      };

      const redirectPath = redirectPaths[result.user.role as keyof typeof redirectPaths] || '/';

      toast.success('Login successful!');
      navigate(redirectPath);
    } catch (error: any) {
      console.error('Login error:', error);

      // Use the professional error message from our context/API client
      const errorMessage = error.message || 'The transformation could not be completed. Please try again later.';

      toast.error(errorMessage, {
        duration: 5000,
        style: {
          borderRadius: '16px',
          background: '#1e293b',
          color: '#fff',
          fontWeight: '500',
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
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
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border-[2px] border-white/20 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-gradient-to-tl from-blue-500/30 to-purple-500/30 blur-3xl animate-pulse"></div>
        </div>

        {/* Logo and Branding */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative z-10"
        >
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
              {t.welcomeBack}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="text-blue-100/90 text-base md:text-lg leading-relaxed max-w-sm font-light"
            >
              {t.heroDescription}
            </motion.p>
          </div>
        </motion.div>

        {/* Features / Social Proof */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="relative z-10 mt-12 space-y-4"
        >
          <div className="flex items-center gap-3 text-blue-100/80">
            <CheckCircle size={18} className="text-blue-400" />
            <span className="text-sm font-medium">{t.secureLogin}</span>
          </div>
          <div className="flex items-center gap-3 text-blue-100/80">
            <Shield size={18} className="text-blue-400" />
            <span className="text-sm font-medium">{t.institutionalAccess}</span>
          </div>
          <div className="flex items-center gap-3 text-blue-100/80">
            <Activity size={18} className="text-blue-400" />
            <span className="text-sm font-medium">{t.realTime}</span>
          </div>
        </motion.div>

        {/* Footer info or link back to main site */}
        <div className="relative z-10 mt-auto pt-8 border-t border-white/10 hidden md:block">
          <Link to="/" className="text-xs text-blue-300/60 hover:text-blue-200 flex items-center gap-2 transition-colors">
            <ArrowRight size={12} /> {t.backToHome}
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
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest leading-none">Identity Check</h2>
              </div>
              <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">{t.signInTitle}</h3>
              <p className="mt-2 text-gray-500 font-medium">
                {t.noAccount}{' '}
                <Link to="/register" className="text-blue-600 hover:text-blue-700 font-bold underline underline-offset-4 decoration-2 decoration-blue-100 hover:decoration-blue-200 transition-all">
                  {t.createAccount}
                </Link>
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="email"
                    label={t.emailLabel}
                    type="email"
                    required
                    placeholder={t.emailPlaceholder}
                    icon={<UserIcon size={18} className="text-gray-400" />}
                    error={errors.email?.message}
                    className="rounded-2xl border-gray-100 focus:border-blue-500 focus:ring-blue-500/20 py-3"
                  />
                )}
              />

              <div className="space-y-1">
                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="password"
                      label={t.passwordLabel}
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder={t.passwordPlaceholder}
                      icon={<Lock size={18} className="text-gray-400" />}
                      error={errors.password?.message}
                      className="rounded-2xl border-gray-100 focus:border-blue-500 focus:ring-blue-500/20 py-3"
                      rightIcon={
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={togglePasswordVisibility}
                          className="focus:outline-none text-gray-400 hover:text-blue-600 transition-colors mr-1"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      }
                    />
                  )}
                />
                <div className="flex justify-end pr-1">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    {t.forgotPassword}
                  </Link>
                </div>
              </div>

              <div className="flex items-center ml-1">
                <Controller
                  name="rememberMe"
                  control={control}
                  render={({ field }) => (
                    <label className="flex items-center group cursor-pointer">
                      <div className="relative">
                        <input
                          id="remember-me"
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="sr-only"
                        />
                        <div className={`w-10 h-5 rounded-full transition-colors border ${field.value ? 'bg-blue-600 border-blue-600' : 'bg-gray-100 border-gray-200 group-hover:bg-gray-200'}`}></div>
                        <div className={`absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-white transition-transform transform shadow-sm ${field.value ? 'translate-x-5' : 'translate-x-0'}`}></div>
                      </div>
                      <span className="ml-3 text-sm font-semibold text-gray-600 group-hover:text-gray-900 transition-colors">
                        {t.rememberMe}
                      </span>
                    </label>
                  )}
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transform active:scale-[0.98] transition-all flex items-center justify-center gap-2 group border-none"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>{t.signingIn}</span>
                    </>
                  ) : (
                    <>
                      <span>{t.signInBtn}</span>
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </div>
            </form>

            {/* Decorative bottom element */}
            <div className="mt-10 flex items-center justify-center gap-6 opacity-30">
              <Shield size={20} className="text-gray-400" />
              <div className="h-4 w-px bg-gray-300"></div>
              <Sparkles size={20} className="text-gray-400" />
              <div className="h-4 w-px bg-gray-300"></div>
              <Command size={20} className="text-gray-400" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;