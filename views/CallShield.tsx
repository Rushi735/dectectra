import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { PhoneOff, Shield, ShieldAlert, PhoneIncoming, PhoneOutgoing, UserX, Check, ArrowLeft, Settings as SettingsIcon, AlertTriangle, X } from 'lucide-react';
import { CallLogEntry, ViewState } from '../types';

interface CallShieldProps {
  onNavigate: (view: ViewState) => void;
}

// Demo Data for Call Logs
const DEMO_CALLS: CallLogEntry[] = [
  { id: '1', caller: 'Unknown', number: '+1 (555) 019-2834', timestamp: Date.now() - 1000 * 60 * 5, status: 'BLOCKED', riskScore: 92, type: 'Incoming', scamType: 'IRS Impersonation' },
  { id: '2', caller: 'Potential Spam', number: '+1 (555) 012-3344', timestamp: Date.now() - 1000 * 60 * 60 * 2, status: 'WARNED', riskScore: 65, type: 'Incoming', scamType: 'Robocall' },
  { id: '3', caller: 'Mom', number: '+1 (555) 010-9988', timestamp: Date.now() - 1000 * 60 * 60 * 5, status: 'CLEAN', riskScore: 2, type: 'Incoming' },
  { id: '4', caller: 'Bank Support', number: '+1 (800) 555-0199', timestamp: Date.now() - 1000 * 60 * 60 * 24, status: 'CLEAN', riskScore: 5, type: 'Outgoing' },
];

export const CallShield: React.FC<CallShieldProps> = ({ onNavigate }) => {
  const [autoBlock, setAutoBlock] = useState(true);
  const [simulatingCall, setSimulatingCall] = useState(false);
  const [callStatus, setCallStatus] = useState<'RINGING' | 'ANALYZING' | 'BLOCKED'>('RINGING');

  useEffect(() => {
    if (simulatingCall) {
      setCallStatus('RINGING');
      const timer1 = setTimeout(() => setCallStatus('ANALYZING'), 2000);
      const timer2 = setTimeout(() => setCallStatus('BLOCKED'), 4500);
      return () => { clearTimeout(timer1); clearTimeout(timer2); };
    }
  }, [simulatingCall]);

  // FULL SCREEN CALL OVERLAY
  if (simulatingCall) {
    return (
      <div className="absolute inset-0 z-50 bg-[#0F1623] flex flex-col items-center justify-between py-12 px-6 animate-in slide-in-from-bottom duration-500">
         {/* Background Pulse */}
         <div className={`absolute inset-0 opacity-20 transition-colors duration-1000 ${
           callStatus === 'BLOCKED' ? 'bg-danger animate-pulse' : 
           callStatus === 'ANALYZING' ? 'bg-warning animate-pulse' : 'bg-slate-800'
         }`} />
         
         {/* Caller Info */}
         <div className="flex flex-col items-center relative z-10 pt-10">
            <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 shadow-2xl transition-all duration-500 ${
               callStatus === 'BLOCKED' ? 'bg-danger scale-110' : 'bg-slate-700'
            }`}>
               {callStatus === 'BLOCKED' ? <ShieldAlert size={64} className="text-white" /> : <UserX size={64} className="text-slate-400" />}
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {callStatus === 'BLOCKED' ? 'SCAM BLOCKED' : 'Unknown Caller'}
            </h1>
            <p className="text-xl text-slate-400 font-mono">+1 (202) 555-0199</p>
            {callStatus === 'BLOCKED' && (
               <span className="mt-4 px-3 py-1 bg-danger text-white text-sm font-bold rounded-full animate-bounce">
                  AI VOICE CLONE DETECTED
               </span>
            )}
         </div>

         {/* AI Analysis View */}
         <div className="w-full max-w-sm relative z-10">
            {callStatus === 'ANALYZING' && (
              <GlassCard className="mb-8 border-warning/50 bg-warning/10">
                 <div className="flex items-center space-x-3 mb-2">
                    <div className="w-4 h-4 border-2 border-warning border-t-transparent rounded-full animate-spin" />
                    <span className="text-warning font-bold">Analyzing Audio Stream...</span>
                 </div>
                 <div className="space-y-1">
                    <div className="h-1 w-full bg-slate-700 rounded-full overflow-hidden">
                       <div className="h-full bg-warning animate-[shimmer_1s_infinite] w-2/3" />
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono">Checking spectral fingerprint...</p>
                 </div>
              </GlassCard>
            )}
            
            {callStatus === 'BLOCKED' && (
               <GlassCard className="mb-8 border-danger/50 bg-danger/10">
                 <div className="flex items-center space-x-3 mb-2">
                    <ShieldAlert size={20} className="text-danger" />
                    <span className="text-danger font-bold">Threat Neutralized</span>
                 </div>
                 <p className="text-sm text-slate-300">
                    Caller ID spoofed. Voice print matches known "Grandparent Scam" botnet.
                 </p>
              </GlassCard>
            )}
         </div>

         {/* Actions */}
         <div className="w-full max-w-sm flex justify-around relative z-10">
            {callStatus === 'BLOCKED' ? (
               <button 
                 onClick={() => setSimulatingCall(false)}
                 className="px-8 py-4 bg-slate-800 rounded-full text-white font-bold border border-white/10 hover:bg-slate-700 w-full"
               >
                 Dismiss
               </button>
            ) : (
               <>
                 <button 
                   onClick={() => setSimulatingCall(false)}
                   className="w-16 h-16 bg-danger rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform"
                 >
                   <PhoneOff size={32} />
                 </button>
                 {callStatus === 'RINGING' && (
                   <button className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform opacity-50 cursor-not-allowed">
                     <PhoneIncoming size={32} />
                   </button>
                 )}
               </>
            )}
         </div>
      </div>
    );
  }

  return (
    <div className="flex-1 px-6 pt-12 pb-24 overflow-y-auto flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onNavigate('DASHBOARD')}>
           <ArrowLeft size={20} className="text-slate-400" />
           <span className="text-lg font-bold">Call Shield</span>
        </div>
        <div className="p-2 bg-slate-800 rounded-full border border-white/5">
           <SettingsIcon size={20} className="text-slate-400" />
        </div>
      </div>

      {/* Status Card */}
      <GlassCard className="mb-6 bg-gradient-to-br from-[#1A3A6B] to-[#121826] border-trust-600/30">
        <div className="flex justify-between items-start mb-4">
           <div>
             <h2 className="text-xl font-bold text-white flex items-center">
               <Shield className="mr-2 text-trust-400" /> Active Protection
             </h2>
             <p className="text-sm text-slate-400 mt-1">Real-time call screening active</p>
           </div>
           <button 
             onClick={() => setAutoBlock(!autoBlock)}
             className={`w-12 h-6 rounded-full transition-colors relative ${autoBlock ? 'bg-trust-600' : 'bg-slate-700'}`}
           >
             <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${autoBlock ? 'translate-x-6' : ''}`} />
           </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="bg-slate-800/50 p-3 rounded-lg text-center">
             <span className="block text-2xl font-bold text-danger">12</span>
             <span className="text-[10px] uppercase text-slate-500">Auto-Blocked</span>
          </div>
          <div className="bg-slate-800/50 p-3 rounded-lg text-center">
             <span className="block text-2xl font-bold text-warning">45</span>
             <span className="text-[10px] uppercase text-slate-500">Scanned</span>
          </div>
        </div>
      </GlassCard>

      {/* DEMO TRIGGER BUTTON */}
      <button 
        onClick={() => setSimulatingCall(true)}
        className="w-full py-4 mb-8 bg-gradient-to-r from-red-900/40 to-red-600/20 border border-red-500/30 rounded-xl text-red-200 font-bold flex items-center justify-center hover:bg-red-900/60 transition-colors group"
      >
         <AlertTriangle size={20} className="mr-2 group-hover:animate-bounce" />
         SIMULATE INCOMING ATTACK
      </button>

      {/* Recent Calls Log */}
      <h3 className="text-sm uppercase tracking-wider text-slate-400 mb-4 font-semibold">Recent Activity</h3>
      
      <div className="space-y-3">
        {DEMO_CALLS.map(call => (
          <GlassCard key={call.id} className="py-3 flex items-center justify-between">
             <div className="flex items-center space-x-3">
               <div className={`p-2 rounded-full ${
                 call.status === 'BLOCKED' ? 'bg-danger/10 text-danger' :
                 call.status === 'WARNED' ? 'bg-warning/10 text-warning' :
                 'bg-safe/10 text-safe'
               }`}>
                 {call.status === 'BLOCKED' ? <PhoneOff size={18} /> :
                  call.status === 'WARNED' ? <ShieldAlert size={18} /> :
                  <Check size={18} />}
               </div>
               <div>
                 <p className="font-semibold text-slate-200">{call.caller}</p>
                 <p className="text-xs text-slate-400">{call.number}</p>
                 {call.scamType && (
                   <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                     {call.scamType}
                   </span>
                 )}
               </div>
             </div>
             
             <div className="flex flex-col items-end">
               <span className={`text-xs font-bold ${
                 call.status === 'BLOCKED' ? 'text-danger' :
                 call.status === 'WARNED' ? 'text-warning' :
                 'text-safe'
               }`}>
                 {call.status}
               </span>
               <span className="text-[10px] text-slate-500 mt-1">
                 {new Date(call.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
               </span>
             </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};