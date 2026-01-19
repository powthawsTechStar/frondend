import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  ArrowLeft,
  School,
  Languages,
  CheckCircle,
  Shield,
  ArrowRight,
  Info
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
    description: "Enter your email address and we'll send you a link to reset your password.",
    emailLabel: 'Email Address',
    emailPlaceholder: 'Enter your email',
    resetBtn: 'Reset Password',
    sending: 'Sending...',
    backToLogin: 'Back to login',
    successMsg: 'Password reset email sent! Please check your inbox.',
    successHint: "If you don't see the email, check your spam folder or try again.",
    secureReset: 'Secure Recovery',
    institutionalVerify: 'Institutional Verification',
    checkInbox: 'Check your inbox',
    identityCheck: 'Identity Recovery'
  },
  ta: {
    portalName: 'Stulev',
    tagline: 'விடுப்பு மேலாண்மை அமைப்பு',
    title: 'உங்கள் கடவுச்சொல்லை மீட்டமைக்கவும்',
    description: 'உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும், உங்கள் கடவுச்சொல்லை மீட்டமைப்பதற்கான இணைப்பை நாங்கள் அனுப்புவோம்.',
    emailLabel: 'மின்னஞ்சல் முகவரி',
    emailPlaceholder: 'உங்கள் மின்னஞ்சலை உள்ளிடவும்',
    resetBtn: 'கடவுச்சொல்லை மீட்டமை',
    sending: 'அனுப்பப்படுகிறது...',
    backToLogin: 'உள்நுழைவுக்குத் திரும்பவும்',
    successMsg: 'கடவுச்சொல் மீட்டமைப்பு மின்னஞ்சல் அனுப்பப்பட்டது! உங்கள் மின்னஞ்சலைச் சரிபார்க்கவும்.',
    successHint: 'மின்னஞ்சலை நீங்கள் காணவில்லை எனில், ஸ்பேம் கோப்புறையைச் சரிபார்க்கவும் அல்லது மீண்டும் முயற்சிக்கவும்.',
    secureReset: 'பாதுகாப்பான மீட்பு',
    institutionalVerify: 'நிறுவன சரிபார்ப்பு',
    checkInbox: 'உங்கள் மின்னஞ்சலைச் சரிபார்க்கவும்',
    identityCheck: 'அடையாள மீட்பு'
  }
};

// Form submit button with loading state
function SubmitButton({ text, sendingText, isLoading }: { text: string; sendingText: string; isLoading: boolean }) {
  return (
    <Button
      type="submit"
      disabled={isLoading}
      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transform active:scale-[0.98] transition-all flex items-center justify-center gap-2 group border-none"
    >
      {isLoading ? (
        <>
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          <span>{sendingText}</span>
        </>
      ) : (
        <>
          <span>{text}</span>
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </>
      )}
    </Button>
  );
}

const ForgotPasswordPage: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const t = translations[language];

  // Using standard useState instead of experimental useActionState
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email');

    if (!email) {
      setErrorMessage(language === 'ta' ? 'மின்னஞ்சல் தேவை' : 'Email is required');
      setStatus('idle');
      return;
    }

    try {
      // Send password reset request to the server
      const response = await AuthService.forgotPassword({
        email: email.toString()
      });

      toast.success(response.message || t.successMsg);
      setStatus('success');
    } catch (err: unknown) {
      let message = language === 'ta' ? 'மீட்டமைப்பு மின்னஞ்சலை அனுப்புவதில் தோல்வி. மீண்டும் முயற்சிக்கவும்.' : 'Failed to send reset email. Please try again.';
      if (err instanceof Error && err.message) {
        message = err.message;
      }
      toast.error(message);
      setErrorMessage(message);
      setStatus('error');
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

              {status === 'success' ? (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-100 p-4 rounded-2xl flex items-start gap-3">
                    <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={20} />
                    <div>
                      <h4 className="font-bold text-green-900">{t.checkInbox}</h4>
                      <p className="text-sm text-green-800/80 mt-1">{t.successMsg}</p>
                    </div>
                  </div>
                  <p className="text-gray-500 text-sm font-medium px-1">
                    {t.successHint}
                  </p>
                  <div className="pt-4">
                    <Link
                      to="/login"
                      className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                    >
                      <ArrowLeft size={18} />
                      {t.backToLogin}
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">{t.title}</h3>
                  <p className="mt-2 text-gray-500 font-medium">{t.description}</p>

                  <form className="mt-8 space-y-6" onSubmit={handleSubmit} autoComplete="off">
                    {status === 'error' && errorMessage && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3"
                      >
                        <Info className="text-red-500 shrink-0 mt-0.5" size={18} />
                        <p className="text-sm text-red-800 font-medium">{errorMessage}</p>
                      </motion.div>
                    )}

                    <Input
                      id="email"
                      name="email"
                      label={t.emailLabel}
                      type="email"
                      required
                      placeholder={t.emailPlaceholder}
                      icon={<Mail size={18} className="text-gray-400" />}
                      className="rounded-2xl border-gray-100 focus:border-blue-500 focus:ring-blue-500/20 py-3"
                    />

                    <SubmitButton text={t.resetBtn} sendingText={t.sending} isLoading={status === 'loading'} />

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
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;