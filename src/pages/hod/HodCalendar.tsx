import React, { useState, useEffect } from 'react';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  RefreshCw,
  Zap,
  Target,
  Activity,
  Shield,
  Bell
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import HodLayout from '../../components/hod/HodLayout';

interface CalendarEvent {
  _id: string;
  title: string;
  description?: string;
  type: 'meeting' | 'class' | 'exam' | 'deadline' | 'event';
  startDate: string;
  endDate: string;
  location?: string;
  attendees?: string[];
  isRecurring: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  priority: 'low' | 'medium' | 'high';
  status: 'scheduled' | 'completed' | 'cancelled';
  createdBy: string;
  reminders: number[]; // minutes before event
}

const HodCalendar: React.FC = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');

  useEffect(() => {
    fetchEvents();
  }, [currentDate, viewMode]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const mockEvents: CalendarEvent[] = [
        {
          _id: '1',
          title: 'Strategic Faculty Orchestration',
          description: 'Monthly department faculty meeting to discuss curriculum updates and tactical deployment.',
          type: 'meeting',
          startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 15, 14, 0).toISOString(),
          endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 15, 16, 0).toISOString(),
          location: 'Command Center A',
          attendees: ['teacher1', 'teacher2', 'teacher3'],
          isRecurring: true,
          recurringPattern: 'monthly',
          priority: 'high',
          status: 'scheduled',
          createdBy: (user as any)?._id || '',
          reminders: [30, 15]
        },
        {
          _id: '2',
          title: 'Sector Performance Assessment',
          description: 'Mid-semester examination period for all department nodes.',
          type: 'exam',
          startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 20, 9, 0).toISOString(),
          endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 22, 17, 0).toISOString(),
          location: 'Examination Block Alpha',
          isRecurring: false,
          priority: 'high',
          status: 'scheduled',
          createdBy: (user as any)?._id || '',
          reminders: [1440, 60]
        },
        {
          _id: '3',
          title: 'Intelligence Payload Deadline',
          description: 'Final project submission deadline for advanced tier students.',
          type: 'deadline',
          startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 25, 23, 59).toISOString(),
          endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 25, 23, 59).toISOString(),
          isRecurring: false,
          priority: 'medium',
          status: 'scheduled',
          createdBy: (user as any)?._id || '',
          reminders: [2880, 1440, 60]
        }
      ];
      setEvents(mockEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to synchronize temporal stream');
    } finally {
      setLoading(false);
    }
  };

  const getEventTypeConfig = (type: string) => {
    switch (type) {
      case 'meeting': return { color: 'bg-indigo-500', bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100' };
      case 'class': return { color: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' };
      case 'exam': return { color: 'bg-rose-500', bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100' };
      case 'deadline': return { color: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' };
      default: return { color: 'bg-slate-500', bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100' };
    }
  };

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high': return { icon: Shield, color: 'text-rose-500', bg: 'bg-rose-50' };
      case 'medium': return { icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50' };
      default: return { icon: Activity, color: 'text-emerald-500', bg: 'bg-emerald-50' };
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      const prevMonthLastDay = new Date(year, month, 0).getDate();
      days.push({ date: new Date(year, month - 1, prevMonthLastDay - startingDayOfWeek + i + 1), currentMonth: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ date: new Date(year, month, day), currentMonth: true });
    }
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({ date: new Date(year, month + 1, i), currentMonth: false });
    }
    return days;
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.startDate);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <HodLayout>
      <div className="max-w-7xl mx-auto space-y-14 animate-in pb-24">
        {/* Superior Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          <div>
            <h1 className="text-7xl font-black text-slate-900 tracking-[calc(-0.06em)] leading-none mb-6">
              Temporal <span className="text-gradient">Stream</span>
            </h1>
            <p className="text-slate-500 font-semibold text-xl max-w-2xl leading-relaxed">
              Orchestrating the rhythmic cycles and strategic milestones of the <span className="text-slate-900 font-black tracking-tight">{user?.department}</span> sector.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={fetchEvents}
              className="w-16 h-16 bg-white border-2 border-slate-50 rounded-[24px] flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-xl shadow-slate-200/50"
            >
              <RefreshCw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              className="px-10 py-6 premium-gradient text-white rounded-[32px] font-black text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 hover:scale-105 transition-all shadow-2xl shadow-indigo-200"
            >
              <Plus className="w-6 h-6 border-2 border-white rounded-lg p-0.5" />
              Initialize Event
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
          {/* Tactical Temporal Console */}
          <div className="xl:col-span-8 space-y-10">
            <div className="bg-white rounded-[48px] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
              {/* Perspective Controller */}
              <div className="p-10 border-b border-slate-50 premium-gradient-white flex items-center justify-between">
                <div className="flex items-center gap-8">
                  <div className="flex gap-3">
                    <button
                      onClick={() => navigateMonth('prev')}
                      className="w-12 h-12 bg-white rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm group"
                    >
                      <ChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <button
                      onClick={() => navigateMonth('next')}
                      className="w-12 h-12 bg-white rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm group"
                    >
                      <ChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
                    {monthNames[currentDate.getMonth()]} <span className="text-slate-300 not-italic">{currentDate.getFullYear()}</span>
                  </h2>
                </div>
                <div className="flex p-2 bg-slate-50 rounded-[28px] border border-slate-100 shadow-inner">
                  {['month', 'week', 'day'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode as any)}
                      className={`px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] rounded-[20px] transition-all duration-500 ${viewMode === mode
                          ? 'bg-white text-indigo-600 shadow-xl shadow-slate-200/50'
                          : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Holographic Calendar Grid */}
              <div className="p-8">
                <div className="grid grid-cols-7 gap-6 mb-8">
                  {dayNames.map((day) => (
                    <div key={day} className="text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
                      {day.slice(0, 3)}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-4">
                  {getDaysInMonth(currentDate).map((cell, index) => {
                    const dateEvents = getEventsForDate(cell.date);
                    const isToday = cell.date.toDateString() === new Date().toDateString();
                    return (
                      <div
                        key={index}
                        className={`min-h-[140px] p-5 rounded-[32px] border transition-all duration-500 relative group cursor-pointer ${!cell.currentMonth ? 'bg-slate-50/30 border-transparent opacity-40 grayscale' : 'bg-white border-slate-50 hover:border-indigo-100 hover:shadow-2xl hover:shadow-slate-200 hover:-translate-y-1'
                          } ${isToday ? 'ring-4 ring-indigo-500/10 border-indigo-200 bg-indigo-50/30' : ''}`}
                      >
                        <div className={`text-sm font-black mb-3 ${isToday ? 'text-indigo-600' : 'text-slate-900'} group-hover:scale-110 transition-transform origin-left`}>
                          {cell.date.getDate()}
                        </div>
                        <div className="space-y-2">
                          {dateEvents.slice(0, 2).map((event) => {
                            const config = getEventTypeConfig(event.type);
                            return (
                              <div
                                key={event._id}
                                className={`h-2 w-full rounded-full ${config.color} shadow-lg shadow-black/5 animate-in`}
                                title={event.title}
                              ></div>
                            );
                          })}
                          {dateEvents.length > 2 && (
                            <div className="flex justify-center pt-1">
                              <div className="w-1.5 h-1.5 rounded-full bg-slate-200 animate-pulse"></div>
                            </div>
                          )}
                        </div>

                        {isToday && (
                          <div className="absolute top-4 right-4 w-2 h-2 bg-indigo-600 rounded-full animate-ping"></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Temporal Commmand Sidebar */}
          <div className="xl:col-span-4 space-y-10">
            {/* Immediate Chronology */}
            <div className="card-base p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-125"></div>
              <div className="relative z-10 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-200">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight leading-none uppercase italic">The Now <span className="text-slate-300 not-italic">Sequence</span></h3>
                </div>

                <div className="space-y-6">
                  {events
                    .filter(event => new Date(event.startDate).toDateString() === new Date().toDateString())
                    .map((event, i) => {
                      const priority = getPriorityConfig(event.priority);
                      const type = getEventTypeConfig(event.type);
                      return (
                        <div key={event._id} className={`p-6 rounded-[32px] border ${type.bg} ${type.border} group/event hover:scale-[1.02] transition-all animate-in`} style={{ animationDelay: `${i * 100}ms` }}>
                          <div className="flex items-start justify-between mb-4">
                            <div className={`px-4 py-1.5 rounded-xl ${type.color} text-white text-[9px] font-black uppercase tracking-widest`}>
                              {event.type}
                            </div>
                            <priority.icon className={`w-5 h-5 ${priority.color} animate-pulse`} />
                          </div>
                          <h4 className="text-xl font-black text-slate-900 tracking-tight mb-4 leading-tight">{event.title}</h4>
                          <div className="flex flex-wrap items-center gap-6">
                            <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest leading-none">
                              <Clock className="w-3.5 h-3.5" />
                              {formatTime(event.startDate)}
                            </div>
                            {event.location && (
                              <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest leading-none border-l pl-6 border-slate-200">
                                <MapPin className="w-3.5 h-3.5" />
                                {event.location.split(' ')[0]}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  {events.filter(event => new Date(event.startDate).toDateString() === new Date().toDateString()).length === 0 && (
                    <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                        <Activity className="w-8 h-8" />
                      </div>
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">Temporal Silence Detected</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Strategic Roadmap */}
            <div className="card-base p-10 border-slate-100 shadow-2xl shadow-indigo-500/5">
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                    <Target className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight leading-none uppercase italic">Projected <span className="text-slate-300 not-italic">Nodes</span></h3>
                </div>
                <button className="text-indigo-600 hover:translate-x-1 transition-transform">
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-3">
                {events
                  .filter(event => new Date(event.startDate) > new Date())
                  .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
                  .slice(0, 4)
                  .map((event) => {
                    const type = getEventTypeConfig(event.type);
                    return (
                      <div key={event._id} className="flex items-center gap-6 p-4 rounded-[24px] hover:bg-slate-50 transition-colors group/item">
                        <div className={`w-14 h-14 rounded-2xl ${type.bg} flex flex-col items-center justify-center group-hover/item:scale-110 transition-transform`}>
                          <span className="text-base font-black text-slate-900 leading-none">{new Date(event.startDate).getDate()}</span>
                          <span className="text-[8px] font-black uppercase tracking-tighter text-slate-400 mt-1">{monthNames[new Date(event.startDate).getMonth()].slice(0, 3)}</span>
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <h4 className="font-black text-slate-800 text-sm truncate uppercase tracking-tight">{event.title}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <div className={`w-2 h-2 rounded-full ${type.color}`}></div>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{event.type}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Sector Reminders */}
            <div className="p-8 bg-indigo-600 rounded-[40px] text-white shadow-2xl shadow-indigo-200 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full bg-black/10 translate-y-full group-hover:translate-y-0 transition-transform duration-[800ms]"></div>
              <div className="relative z-10 flex items-center gap-6">
                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                  <Bell className="w-6 h-6 animate-swing" />
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase tracking-tighter leading-none">Notifications Active</h4>
                  <p className="text-[10px] font-black text-indigo-100 uppercase tracking-[0.2em] mt-2">Temporal alerts operational</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </HodLayout>
  );
};

export default HodCalendar;
