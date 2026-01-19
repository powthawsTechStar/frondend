import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Bell,
  LogOut,
  Home,
  Calendar,
  History,
  Users,
  BarChart,
  UserCircle,
  ChevronDown,
  GraduationCap,
  Activity,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleProfile = () => setIsProfileOpen(!isProfileOpen);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavigationLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'student':
        return [
          { name: 'Dashboard', path: '/student', icon: <Home size={18} /> },
          { name: 'Apply Leave', path: '/student/apply', icon: <Calendar size={18} /> },
          { name: 'History', path: '/student/history', icon: <History size={18} /> },
        ];
      case 'admin':
        return [
          { name: 'Admin Hub', path: '/admin', icon: <BarChart size={18} /> },
          { name: 'User Matrix', path: '/admin/users', icon: <Users size={18} /> },
        ];
      case 'teacher':
        return [
          { name: 'Operations', path: '/teacher', icon: <BarChart size={18} /> },
        ];
      case 'hod':
        return [
          { name: 'Command', path: '/hod/dashboard', icon: <Home size={18} /> },
          { name: 'Queue', path: '/hod/leaves', icon: <Calendar size={18} /> },
        ];
      case 'principal':
        return [
          { name: 'Dashboard', path: '/principal/dashboard', icon: <Home size={18} /> },
        ];
      case 'headmaster':
        return [
          { name: 'Dashboard', path: '/headmaster/dashboard', icon: <Home size={18} /> },
        ];
      default:
        return [];
    }
  };

  const navigationLinks = getNavigationLinks();

  return (
    <nav className={`sticky top-0 z-[100] transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200/50 h-20 shadow-sm' : 'bg-transparent h-24'}`}>
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 h-full">
        <div className="flex justify-between items-center h-full">
          {/* Logo and Desktop Navigation */}
          <div className="flex items-center gap-12">
            <Link to="/" className="flex items-center gap-4 group">
              <div className="w-12 h-12 premium-gradient rounded-[18px] flex items-center justify-center shadow-xl shadow-indigo-100 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                <GraduationCap className="text-white h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-1">
                  Stulev
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">CORE SYSTEM</span>
                  <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse"></div>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-2">
              {navigationLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-6 py-3 rounded-[18px] text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 flex items-center gap-3 ${location.pathname === link.path
                    ? 'bg-slate-900 text-white shadow-xl shadow-slate-200'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                  <span className={`transition-colors duration-300 ${location.pathname === link.path ? 'text-indigo-400' : 'text-slate-300 group-hover:text-slate-600'}`}>
                    {link.icon}
                  </span>
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Right side menu */}
          <div className="hidden lg:flex lg:items-center lg:gap-6">
            {user && (
              <>
                <div className="flex items-center gap-3 mr-2">
                  <button className="relative w-11 h-11 flex items-center justify-center bg-slate-50/50 border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:bg-white rounded-[16px] transition-all duration-300 group shadow-sm">
                    <Bell size={18} className="group-hover:rotate-12 transition-transform" />
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-indigo-600 rounded-full border-2 border-white shadow-sm" />
                  </button>
                </div>

                <div className="relative">
                  <button
                    onClick={toggleProfile}
                    className={`flex items-center gap-4 p-2 bg-slate-50/50 border rounded-[22px] transition-all duration-500 hover:bg-white hover:shadow-xl ${isProfileOpen ? 'border-indigo-200 bg-white shadow-xl ring-4 ring-indigo-500/5' : 'border-slate-100 shadow-sm'}`}
                  >
                    <div className="w-10 h-10 rounded-[14px] premium-gradient text-white flex items-center justify-center shadow-lg shadow-indigo-100 border-2 border-white">
                      <span className="font-black text-sm italic">{user.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="text-left hidden xl:block pr-2">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5 opacity-70">
                        {user.role}
                      </p>
                      <p className="text-xs font-black text-slate-900 leading-none tracking-tight">
                        {user.name.split(' ')[0]}
                      </p>
                    </div>
                    <ChevronDown size={14} className={`text-slate-400 transition-transform duration-500 pr-2 ${isProfileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-4 w-72 bg-white/90 backdrop-blur-xl rounded-[32px] shadow-2xl shadow-indigo-100/50 border border-slate-100 p-3 animate-in fade-in slide-in-from-top-4 duration-300">
                      <div className="px-6 py-5 border-b border-slate-50 flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
                          <UserCircle size={32} strokeWidth={1.5} />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 tracking-tight leading-none mb-2">{user.name}</p>
                          <div className="flex items-center gap-2">
                            <ShieldCheck size={12} className="text-emerald-500" />
                            <p className="text-[10px] font-bold text-slate-400 truncate w-36 uppercase tracking-widest leading-none">{user.email}</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-2 pt-4 space-y-1.5">
                        <button
                          onClick={() => {
                            const profilePath = user.role === 'hod' ? '/hod/profile' :
                              user.role === 'student' ? '/student/profile' :
                                `/${user.role}/profile`;
                            navigate(profilePath);
                            setIsProfileOpen(false);
                          }}
                          className="w-full flex items-center gap-4 px-5 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-[20px] transition-all duration-300 group"
                        >
                          <Activity size={16} className="text-slate-400 group-hover:text-indigo-500" />
                          Profile Protocol
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-4 px-5 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-rose-600 hover:bg-rose-50 rounded-[20px] transition-all duration-300 group"
                        >
                          <LogOut size={16} className="text-rose-400 group-hover:translate-x-1 transition-transform" />
                          Terminate Session
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden items-center">
            <button
              onClick={toggleMenu}
              className={`p-4 rounded-[20px] transition-all duration-300 ${isMenuOpen ? 'bg-slate-900 text-white' : 'bg-slate-50/50 border border-slate-100 text-slate-600 shadow-sm'}`}
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-2xl border-b border-slate-100 p-6 space-y-3 animate-in slide-in-from-top-4 duration-500 shadow-2xl rounded-b-[48px]">
          {navigationLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-5 px-8 py-5 rounded-[24px] text-[10px] font-black uppercase tracking-[0.3em] transition-all ${location.pathname === link.path
                ? 'bg-slate-900 text-white shadow-xl'
                : 'text-slate-500 hover:bg-slate-50'
                }`}
              onClick={() => setIsMenuOpen(false)}
            >
              <span className={location.pathname === link.path ? 'text-indigo-400' : 'text-slate-300'}>
                {link.icon}
              </span>
              {link.name}
            </Link>
          ))}

          {user && (
            <div className="pt-6 mt-6 border-t border-slate-100">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-5 px-8 py-5 rounded-[24px] text-[10px] font-black uppercase tracking-[0.3em] text-rose-600 bg-rose-50/50 transition-all active:scale-95"
              >
                <LogOut size={20} />
                Terminate Session
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;