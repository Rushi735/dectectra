import React, { useState } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { TipsHeroCard } from '../components/DetectraTips';
import { Shield, AlertTriangle, CheckCircle, Bell, PhoneIncoming, MessageSquare, ShieldCheck, Zap, ScanLine, Mic, Camera, Video, Clock, User as UserIcon, Scale, GraduationCap, ChevronRight, X } from 'lucide-react';
import { Alert, ViewState, VerificationResult, RiskLevel, ContentType, User } from '../types';

interface DashboardProps {
  user: User | null;
  trustScore: number;
  recentAlerts: Alert[];
  history: VerificationResult[];
  onNavigate: (view: ViewState, context?: ContentType, specificContext?: string) => void;
  onOpenTips: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, trustScore, recentAlerts, history, onNavigate, onOpenTips }) => {
  const [showNotifications, setShowNotifications] = useState(false);

  // Design Configuration based on score
  const getScoreConfig = (score: number) => {
    if (score >= 90) return { 
        gradientId: 'grad-excellent', 
        color: 'text-emerald-400', 
        bg: 'bg-emerald-500', 
        label: 'EXCELLENT',
        glow: 'from-emerald-500/20'
    };
    if (score >= 80) return { 
        gradientId: 'grad-safe', 
        color: 'text-safe', 
        bg: 'bg-safe', 
        label: 'SECURE',
        glow: 'from-safe/20'
    };
    if (score >= 60) return { 
        gradientId: 'grad-warning', 
        color: 'text-warning', 
        bg: 'bg-warning', 
        label: 'MODERATE',
        glow: 'from-warning/20'
    };
    return { 
        gradientId: 'grad-danger', 
        color: 'text-danger', 
        bg: 'bg-danger', 
        label: 'CRITICAL',
        glow: 'from-danger/20'
    };
  };

  const config = getScoreConfig(trustScore);
  
  // Meter Dimensions (Compact Mode)
  const radius = 54; 
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (trustScore / 100) * circumference;

  const ToolCard = ({ label, subLabel, icon: Icon, color, bgClass, onClick }: { label: string, subLabel: string, icon: any, color: string, bgClass: string, onClick: () => void }) => (
    <GlassCard onClick={onClick} className={`flex flex-col items-start justify-between py-4 min-h-[110px] hover:scale-[1.02] transition-transform cursor-pointer border-opacity-30 relative overflow-hidden group`}>
      <div className={`absolute -right-4 -top-4 opacity-10 p-4 rounded-full ${bgClass} group-hover:scale-150 transition-transform duration-500`}>
         <Icon size={80} />
      </div>
      <div className={`p-2 rounded-lg ${bgClass} ${color} mb-3`}>
        <Icon size={24} />
      </div>
      <div>
        <span className="block text-sm font-bold text-slate-100 leading-tight mb-0.5">{label}</span>
        <span className="text-[10px] text-slate-400">{subLabel}</span>
      </div>
    </GlassCard>
  );

  const userInitials = user?.name 
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() 
    : 'U';

  return (
    <div className="flex-1 overflow-y-auto px-6 pt-8 pb-24 relative" onClick={() => showNotifications && setShowNotifications(false)}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div 
          onClick={(e) => { e.stopPropagation(); onNavigate('PROFILE'); }}
          className="flex items-center space-x-3 cursor-pointer group active:scale-95 transition-transform"
        >
           <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-trust-600 to-safe flex items-center justify-center text-white font-bold border-2 border-white/10 group-hover:border-safe/50 shadow-lg transition-all relative overflow-hidden">
              <span className="relative z-10 text-sm">{userInitials}</span>
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
           </div>
           <div>
             <h1 className="text-sm font-bold text-white leading-tight group-hover:text-safe transition-colors">
               Hi, {user?.name ? user.name.split(' ')[0] : 'User'}
             </h1>
             <div className="flex items-center space-x-1">
                <ShieldCheck size={10} className="text-safe" />
                <p className="text-[10px] text-slate-400">Device Trusted</p>
             </div>
           </div>
        </div>
        
        {/* Notification Bell with Dropdown */}
        <div className="relative">
          <div 
            onClick={(e) => { e.stopPropagation(); setShowNotifications(!showNotifications); }}
            className="relative p-2 bg-slate-800/50 rounded-full border border-white/5 cursor-pointer hover:bg-slate-800 transition-colors"
          >
            <Bell className="text-slate-300" size={20} />
            {recentAlerts.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full animate-pulse" />
            )}
          </div>

          {showNotifications && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-12 w-80 bg-[#1A2235] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-2 fade-in duration-200"
            >
              <div className="p-3 border-b border-white/5 flex justify-between items-center bg-[#121826]">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Notifications</h3>
                <button onClick={() => setShowNotifications(false)} className="text-slate-500 hover:text-white"><X size={14}/></button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {recentAlerts.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 text-xs">No new alerts</div>
                ) : (
                  recentAlerts.map(alert => (
                    <div key={alert.id} className="p-3 border-b border-white/5 hover:bg-white/5 transition-colors flex gap-3">
                      <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${alert.severity === 'critical' ? 'bg-danger' : alert.severity === 'warning' ? 'bg-warning' : 'bg-safe'}`} />
                      <div>
                        <p className="text-xs font-bold text-slate-200 mb-0.5">{alert.message}</p>
                        <p className="text-[10px] text-slate-500">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NEW COMPACT Trust Meter Card */}
      <GlassCard className="mb-6 p-0 border-trust-600/30 overflow-hidden relative">
         {/* Background Glow */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b ${config.glow} to-transparent opacity-10 pointer-events-none`} />
        
        <div className="flex flex-row items-center justify-between p-6">
            
            {/* Left: The Gauge */}
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
                {/* Decorative Outer Rings */}
                <div className="absolute inset-0 rounded-full border-2 border-slate-800 scale-90" />
                <div className="absolute inset-0 rounded-full border border-white/5 scale-[0.85] border-dashed opacity-30 animate-[spin_60s_linear_infinite]" />
                
                <svg className="w-full h-full transform -rotate-90 drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                    <defs>
                        <linearGradient id="grad-excellent" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#10B981" />
                            <stop offset="100%" stopColor="#34D399" />
                        </linearGradient>
                        <linearGradient id="grad-safe" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#2BA6A4" />
                            <stop offset="100%" stopColor="#2DD4BF" />
                        </linearGradient>
                        <linearGradient id="grad-warning" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#D97706" />
                            <stop offset="100%" stopColor="#FBBF24" />
                        </linearGradient>
                        <linearGradient id="grad-danger" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#9333EA" />
                            <stop offset="100%" stopColor="#EF4444" />
                        </linearGradient>
                    </defs>

                    {/* Track Background */}
                    <circle
                        cx="50%" cy="50%" r={radius}
                        stroke="#0f172a" 
                        strokeWidth={strokeWidth}
                        fill="transparent"
                    />
                    
                    {/* Progress Arc */}
                    <circle
                        cx="50%" cy="50%" r={radius}
                        stroke={`url(#${config.gradientId})`}
                        strokeWidth={strokeWidth}
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>

                {/* Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                    <div className="flex items-start">
                        <span className="text-3xl font-black text-white tracking-tighter drop-shadow-2xl leading-none font-sans">
                          {trustScore}
                        </span>
                        <span className={`text-xs font-bold mt-1 ml-0.5 ${config.color}`}>%</span>
                    </div>
                </div>
            </div>

            {/* Right: Info & Status */}
            <div className="flex-1 ml-6 flex flex-col justify-center">
                 <h2 className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 mb-1">
                    System Status
                 </h2>
                 <div className={`text-xl font-bold ${config.color} mb-2`}>
                    {config.label}
                 </div>
                 <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-3">
                    <div className={`h-full ${config.bg} transition-all duration-1000`} style={{ width: `${trustScore}%` }} />
                 </div>
                 <p className="text-[10px] text-slate-400 leading-relaxed">
                   Device integrity is {trustScore > 80 ? 'optimal' : 'degraded'}. Real-time scanning active.
                 </p>
            </div>
        </div>
        
        {/* Stats Row - redesigned to be part of the card but cleaner */}
        <div className="grid grid-cols-3 divide-x divide-white/5 border-t border-white/5 bg-slate-900/30">
          <div className="py-3 flex flex-col items-center">
             <span className="text-[10px] uppercase text-slate-500 font-bold mb-1">Threats</span>
             <span className="text-sm font-bold text-white flex items-center gap-1">
                <Shield size={12} className="text-safe" /> 0
             </span>
          </div>
          <div 
             onClick={() => onNavigate('ETHICS')}
             className="py-3 flex flex-col items-center cursor-pointer hover:bg-white/5 transition-colors"
          >
             <span className="text-[10px] uppercase text-trust-300 font-bold mb-1">Ethics</span>
             <span className="text-sm font-bold text-white flex items-center gap-1">
                <Scale size={12} className="text-trust-400" /> 98%
             </span>
          </div>
          <div className="py-3 flex flex-col items-center">
             <span className="text-[10px] uppercase text-slate-500 font-bold mb-1">Verified</span>
             <span className="text-sm font-bold text-white flex items-center gap-1">
                <CheckCircle size={12} className="text-emerald-400" /> 156
             </span>
          </div>
        </div>
      </GlassCard>

      {/* EMERGENCY TIPS HERO CARD */}
      <TipsHeroCard onClick={onOpenTips} />

      {/* NEW: ACADEMY DAILY BRIEFING */}
      <div 
        onClick={() => onNavigate('EDUCATION')}
        className="w-full mb-8 relative group cursor-pointer"
      >
         <div className="absolute -inset-0.5 bg-gradient-to-r from-trust-600 to-emerald-500 rounded-2xl opacity-50 blur-sm group-hover:opacity-100 transition duration-500" />
         <div className="relative bg-[#121826] rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-full bg-trust-600/20 flex items-center justify-center shrink-0 border border-trust-600/30">
                  <GraduationCap className="text-trust-400" size={24} />
               </div>
               <div>
                  <h3 className="font-bold text-white text-sm leading-tight mb-0.5">Daily Security Briefing</h3>
                  <p className="text-[10px] text-slate-400">3-min Lesson • Daily Tip • Live Threats</p>
                  <div className="flex items-center mt-1.5 gap-1">
                     <div className="h-1 w-12 bg-slate-700 rounded-full overflow-hidden">
                       <div className="h-full bg-emerald-400 w-1/3" />
                     </div>
                     <span className="text-[8px] text-emerald-400 font-bold">IN PROGRESS</span>
                  </div>
               </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
               <ChevronRight size={16} />
            </div>
         </div>
      </div>

      {/* CORE TOOLS SECTION */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm uppercase tracking-wider text-trust-400 font-semibold flex items-center gap-2">
          <Zap size={14} /> Security Tools
        </h2>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mb-8">
        {/* Call Shield - Scam & Spam Calls */}
        <ToolCard 
          label="Call Shield" 
          subLabel="Block Spam & Scammers"
          icon={PhoneIncoming} 
          color="text-rose-400" 
          bgClass="bg-rose-500/10"
          onClick={() => onNavigate('CALL_SHIELD')} 
        />

        {/* SMS & Email - Text Analysis */}
        <ToolCard 
          label="Message Guard" 
          subLabel="Scan SMS & Phishing"
          icon={MessageSquare} 
          color="text-blue-400" 
          bgClass="bg-blue-500/10"
          onClick={() => onNavigate('VERIFY', ContentType.TEXT, 'Smart Text Scan')} 
        />
        
        {/* Deepfake Detector */}
        <ToolCard 
          label="Deepfake Scan" 
          subLabel="Image & Face Analysis"
          icon={ScanLine} 
          color="text-purple-400" 
          bgClass="bg-purple-500/10"
          onClick={() => onNavigate('VERIFY', ContentType.IMAGE, 'Deepfake Scan')} 
        />
        
        {/* Voice Analyzer */}
        <ToolCard 
          label="Voice Verify" 
          subLabel="Audio Synthesis Check"
          icon={Mic} 
          color="text-amber-400" 
          bgClass="bg-amber-500/10"
          onClick={() => onNavigate('VERIFY', ContentType.AUDIO, 'Voice Clone Detector')} 
        />

        {/* Camera Scan */}
        <ToolCard 
          label="Camera Scan" 
          subLabel="Real-time Object Analysis"
          icon={Camera} 
          color="text-emerald-400" 
          bgClass="bg-emerald-500/10"
          onClick={() => onNavigate('VERIFY', ContentType.IMAGE, 'Camera Scan')} 
        />

        {/* Video Forensics */}
        <ToolCard 
          label="Video Check" 
          subLabel="Lip-sync & Motion"
          icon={Video} 
          color="text-cyan-400" 
          bgClass="bg-cyan-500/10"
          onClick={() => onNavigate('VERIFY', ContentType.VIDEO, 'Video Forensics')} 
        />
      </div>

      {/* Recent Activity */}
      <h2 className="text-sm uppercase tracking-wider text-slate-400 mb-4 font-semibold flex items-center gap-2">
        Recent Activity
      </h2>
      
      <div className="space-y-3">
        {history.length === 0 ? (
           <GlassCard className="py-4 flex items-center space-x-3 opacity-60">
             <Clock className="text-slate-400" size={20} />
             <div>
               <p className="text-sm font-medium text-slate-200">No activity yet</p>
               <p className="text-xs text-slate-400">Verifications will appear here</p>
             </div>
           </GlassCard>
        ) : (
          history.slice(0, 3).map(item => (
            <GlassCard key={item.id} className="py-3 flex items-center space-x-3 border-l-2 border-l-trust-800">
              <div className={`p-2 rounded-lg ${
                item.riskLevel === RiskLevel.SAFE ? 'bg-safe/10' : 
                item.riskLevel === RiskLevel.HIGH_RISK ? 'bg-danger/10' : 'bg-warning/10'
              }`}>
                {item.riskLevel === RiskLevel.SAFE ? <CheckCircle className="text-safe" size={16} /> :
                 item.riskLevel === RiskLevel.HIGH_RISK ? <Shield className="text-danger" size={16} /> :
                 <AlertTriangle className="text-warning" size={16} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{item.summary}</p>
                <div className="flex items-center space-x-2 mt-0.5">
                  <span className="text-sm bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 text-[10px]">{item.type}</span>
                  <span className="text-[10px] text-slate-500">{new Date(item.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
};