import React from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { User, ViewState } from '../types';
import { LogOut, ArrowLeft, Shield, Smartphone, Mail, Calendar, Fingerprint, ShieldCheck } from 'lucide-react';

interface ProfileProps {
  user: User | null;
  trustScore: number;
  onNavigate: (view: ViewState) => void;
  onLogout: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, trustScore, onNavigate, onLogout }) => {
  const userInitials = user?.name 
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() 
    : 'U';

  const joinedDate = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="flex-1 px-6 pt-12 pb-24 overflow-y-auto bg-[#121826] animate-in slide-in-from-right-8 duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => onNavigate('DASHBOARD')}
          className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors"
        >
           <ArrowLeft size={20} />
           <span className="font-medium">Dashboard</span>
        </button>
        <div className="text-xs font-bold uppercase tracking-widest text-slate-500 border border-white/5 px-2 py-1 rounded">
          Profile
        </div>
      </div>

      {/* User Card */}
      <div className="flex flex-col items-center mb-8">
         <div className="relative mb-4">
           <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-trust-600 to-safe flex items-center justify-center text-3xl font-bold text-white border-4 border-[#121826] shadow-xl relative z-10">
             {userInitials}
           </div>
           {/* Decorative rings */}
           <div className="absolute inset-0 rounded-full border border-safe/30 scale-125 opacity-50" />
           <div className="absolute inset-0 rounded-full border border-trust-500/30 scale-150 opacity-30" />
         </div>
         
         <h1 className="text-2xl font-bold text-white mb-1">{user?.name || 'Authorized User'}</h1>
         <div className="flex items-center space-x-2 mb-6">
            <span className="px-2 py-0.5 rounded bg-safe/10 text-safe text-[10px] font-bold uppercase tracking-wider border border-safe/20 flex items-center gap-1">
               <ShieldCheck size={10} /> Verified ID
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] font-bold uppercase tracking-wider border border-white/5">
               Free Plan
            </span>
         </div>
      </div>

      {/* Trust Score Summary */}
      <GlassCard className="mb-6 bg-gradient-to-r from-trust-900/50 to-slate-900/50 border-trust-600/30">
         <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-200">Current Trust Score</h3>
            <span className={`text-2xl font-black ${trustScore > 80 ? 'text-safe' : 'text-warning'}`}>{trustScore}</span>
         </div>
         <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full ${trustScore > 80 ? 'bg-safe' : 'bg-warning'} transition-all duration-1000`} 
              style={{ width: `${trustScore}%` }}
            />
         </div>
         <p className="text-xs text-slate-500 mt-2">
           Your digital footprint is {trustScore > 80 ? 'highly secure' : 'needs attention'}.
         </p>
      </GlassCard>

      {/* Details Grid */}
      <div className="space-y-3 mb-8">
         <GlassCard className="flex items-center space-x-4 py-3">
            <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
               <Mail size={18} />
            </div>
            <div className="flex-1 overflow-hidden">
               <p className="text-xs text-slate-500 uppercase tracking-wider">Email Address</p>
               <p className="text-sm font-medium text-slate-200 truncate">{user?.email}</p>
            </div>
            <div className="p-1.5 rounded-full bg-safe/10 text-safe">
               <ShieldCheck size={14} />
            </div>
         </GlassCard>

         <GlassCard className="flex items-center space-x-4 py-3">
            <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
               <Smartphone size={18} />
            </div>
            <div className="flex-1">
               <p className="text-xs text-slate-500 uppercase tracking-wider">Device</p>
               <p className="text-sm font-medium text-slate-200">iPhone 14 Pro • iOS 17.1</p>
            </div>
         </GlassCard>
         
         <GlassCard className="flex items-center space-x-4 py-3">
            <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
               <Fingerprint size={18} />
            </div>
            <div className="flex-1">
               <p className="text-xs text-slate-500 uppercase tracking-wider">Biometrics</p>
               <p className="text-sm font-medium text-slate-200">Face ID Enabled</p>
            </div>
         </GlassCard>

         <GlassCard className="flex items-center space-x-4 py-3">
            <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
               <Calendar size={18} />
            </div>
            <div className="flex-1">
               <p className="text-xs text-slate-500 uppercase tracking-wider">Member Since</p>
               <p className="text-sm font-medium text-slate-200">{joinedDate}</p>
            </div>
         </GlassCard>
      </div>

      {/* Actions */}
      <div className="space-y-3">
         <button 
           onClick={() => onNavigate('HISTORY')}
           className="w-full py-4 rounded-xl border border-white/5 bg-slate-800/50 text-slate-300 font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
         >
            <Shield size={18} /> Security Audit Log
         </button>
         
         <button 
           onClick={onLogout}
           className="w-full py-4 rounded-xl border border-danger/30 bg-danger/10 text-danger font-bold hover:bg-danger/20 transition-colors flex items-center justify-center gap-2"
         >
            <LogOut size={18} /> Sign Out
         </button>
      </div>

      <div className="mt-8 text-center">
         <p className="text-[10px] text-slate-600">
            Detectra ID: {user?.id.split('-')[0].toUpperCase() || 'UNKNOWN'}
         </p>
         <p className="text-[10px] text-slate-600 mt-1">
            Version 2.4.0 (Build 8922)
         </p>
      </div>
    </div>
  );
};