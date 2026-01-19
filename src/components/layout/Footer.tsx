import React from 'react';
import {
  GraduationCap,
  Globe,
  Mail,
  Heart,
  Zap,
  Activity,
  ShieldCheck,
  ArrowUpRight,
  ExternalLink
} from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative mt-32 bg-white/40 backdrop-blur-xl border-t border-slate-200/50 overflow-hidden group">
      {/* Decorative Blur Nodes */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-50/50 rounded-full blur-[120px] -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -z-10"></div>
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-teal-50/50 rounded-full blur-[120px] translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -z-10"></div>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-24 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 mb-24">
          {/* Brand & Command Section */}
          <div className="lg:col-span-5 space-y-10">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 premium-gradient rounded-[22px] flex items-center justify-center shadow-xl shadow-indigo-100 animate-pulse-slow">
                <GraduationCap className="text-white h-7 w-7" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-1">
                  Stulev <span className="text-gradient">Core</span>
                </h2>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Identity-SEC v4.2</span>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                </div>
              </div>
            </div>

            <p className="text-xl font-medium text-slate-500 leading-relaxed max-w-lg">
              Next-generation institutional orchestration. Streamlining temporal sequences and administrative flows with absolute <span className="text-slate-900 font-bold">cryptographic precision</span>.
            </p>

            <div className="flex flex-wrap items-center gap-8">
              <div className="flex items-center gap-3 px-6 py-3 bg-slate-900 text-white rounded-[18px] text-[10px] font-black uppercase tracking-[0.25em] shadow-lg shadow-slate-200 hover:scale-105 transition-all cursor-default group/tag">
                <ShieldCheck className="w-4 h-4 text-emerald-400 group-hover/tag:rotate-12 transition-transform" />
                Enterprise Validated
              </div>
              <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                <Globe className="w-4 h-4 text-indigo-500" />
                Global Deployment
              </div>
            </div>
          </div>

          {/* Quick Registry (Links) */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em] mb-10 flex items-center gap-3">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Intelligence Hub
            </h4>
            <ul className="space-y-6">
              {[
                { name: 'Protocol Center', icon: Activity },
                { name: 'Privacy Registry', icon: ShieldCheck },
                { name: 'Identity Matrix', icon: Globe },
                { name: 'Support Node', icon: Mail }
              ].map((item) => (
                <li key={item.name}>
                  <a href="#" className="group flex items-center justify-between group">
                    <span className="text-sm font-bold text-slate-500 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                      {item.name}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-200 group-hover:text-indigo-400 transition-all group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Tactical Contact */}
          <div className="lg:col-span-4">
            <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em] mb-10">Transmission Center</h4>
            <div className="bg-slate-50/50 border border-slate-100 p-8 rounded-[32px] group/card hover:bg-white hover:border-indigo-100 transition-all duration-500 relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-bl-[40px] translate-x-12 -translate-y-12 group-hover/card:translate-x-0 group-hover/card:translate-y-0 transition-transform duration-700"></div>

              <a href="mailto:support@college.edu" className="relative z-10 block space-y-6">
                <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shadow-sm group-hover/card:scale-110 group-hover/card:bg-indigo-600 transition-all duration-500">
                  <Mail className="w-5 h-5 text-slate-400 group-hover/card:text-white transition-colors" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1.5">Administrative Uplink</p>
                  <p className="text-lg font-black text-slate-900 tracking-tight group-hover/card:text-indigo-600 transition-colors flex items-center gap-3">
                    support@stulev.edu
                    <ExternalLink className="w-4 h-4" />
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Global Bottom Bar */}
        <div className="pt-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-4 py-3 px-6 bg-slate-50/50 rounded-2xl border border-slate-100">
            <div className="flex -space-x-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="w-6 h-6 rounded-full border-2 border-white premium-gradient"></div>
              ))}
            </div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
              Trusted by <span className="text-slate-900">50,000+</span> Academic Nodes
            </p>
          </div>

          <div className="flex flex-col items-end">
            <p className="text-slate-700 text-[10px] font-black uppercase tracking-[0.3em] mb-2 flex items-center gap-3">
              Constructed with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" /> for Global Learning
            </p>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              &copy; {currentYear} Institutional Management Logic. Orchetrating Excellence.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;