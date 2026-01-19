import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Calendar,
  BarChart3,
  X,
  Megaphone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../layout/Navbar';
import Footer from '../layout/Footer';
import HodNotifications from './HodNotifications';
import { toast } from 'react-hot-toast';

interface HodLayoutProps {
  children: React.ReactNode;
}

const HodLayout: React.FC<HodLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const navigationItems = [
    {
      name: 'Overview',
      href: '/hod/dashboard',
      icon: LayoutDashboard,
      current: location.pathname === '/hod/dashboard' || location.pathname === '/hod'
    },
    {
      name: 'Students',
      href: '/hod/students',
      icon: Users,
      current: location.pathname === '/hod/students'
    },
    {
      name: 'Teacher Force',
      href: '/hod/teachers',
      icon: UserCheck,
      current: location.pathname === '/hod/teachers'
    },
    {
      name: 'Leave Desk',
      href: '/hod/leaves',
      icon: Calendar,
      current: location.pathname === '/hod/leaves'
    },
    {
      name: 'Analytics',
      href: '/hod/analytics',
      icon: BarChart3,
      current: location.pathname === '/hod/analytics'
    },
    {
      name: 'Announcements',
      href: '/hod/announcements',
      icon: Megaphone,
      current: location.pathname === '/hod/announcements'
    },
    {
      name: 'Schedule',
      href: '/hod/calendar',
      icon: Calendar,
      current: location.pathname === '/hod/calendar'
    }
  ];



  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* Global Navbar */}
      <Navbar />

      <div className="flex flex-1 relative overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
            fixed inset-y-0 left-0 z-[110] w-72 bg-white border-r border-slate-200/60 
            transform lg:transform-none transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) 
            lg:static lg:block
          `}
        >
          <div className="flex flex-col h-full pt-1">
            {/* Logo Section (Mobile Only) */}
            <div className="lg:hidden px-8 h-20 flex items-center justify-between border-b border-slate-100 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                  <span className="text-white font-black text-xs tracking-tighter">HOD</span>
                </div>
                <h1 className="text-lg font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
                  Stulev
                </h1>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto no-scrollbar">
              <h3 className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Command Center</h3>
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      navigate(item.href);
                      setSidebarOpen(false);
                    }}
                    className={`
                      w-full group flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300
                      ${item.current
                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 translate-x-1'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}
                    `}
                  >
                    <Icon className={`w-5 h-5 transition-transform duration-500 group-hover:rotate-12 ${item.current ? 'text-indigo-100' : 'text-slate-400'}`} />
                    <span className="text-sm font-bold tracking-tight">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Profile Summary (Mobile Only) */}
            <div className="lg:hidden p-6 border-t border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center text-white font-black italic">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900 leading-none mb-1">{user?.name}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{user?.department}</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Overlay Menu Button */}
          <div className="lg:hidden fixed bottom-8 right-8 z-[120]">
            <button
              onClick={() => setSidebarOpen(true)}
              className="w-16 h-16 premium-gradient rounded-full flex items-center justify-center text-white shadow-2xl shadow-indigo-200 active:scale-90 transition-transform"
            >
              <LayoutDashboard size={24} />
            </button>
          </div>

          <main className="flex-1 p-4 lg:p-10 no-scrollbar overflow-y-auto bg-slate-50/20">
            <div className="max-w-[1600px] mx-auto min-h-[calc(100vh-400px)] animate-in">
              {children}
            </div>

            {/* Global Footer Intergration */}
            <Footer />
          </main>
        </div>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-900/60 backdrop-blur-md lg:hidden transition-opacity duration-500"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* HOD Notifications */}
      <HodNotifications
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </div>
  );
};

export default HodLayout;
