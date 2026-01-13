import React from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { ShieldAlert, Users, Activity, Globe, Search, Filter, MoreHorizontal, Check, Ban, X, BarChart3, Lock, Zap, Map, LayoutGrid } from 'lucide-react';
import { ViewState } from '../types';

interface AdminPanelProps {
  onNavigate: (view: ViewState) => void;
}

// Demo Data for Threat Feed
const THREAT_FEED = [
  { id: 't1', type: 'DEEPFAKE_VOICE', source: '+1 (202) 555-0122', target: 'Finance Dept', time: '2m ago', status: 'PENDING', risk: 98 },
  { id: 't2', type: 'PHISHING_SMS', source: 'Amazon-Security-Alert', target: 'Global Userbase', time: '15m ago', status: 'BLOCKED', risk: 85 },
  { id: 't3', type: 'IMPERSONATION_VIDEO', source: 'CEO_Update.mp4', target: 'Internal', time: '1h ago', status: 'FLAGGED', risk: 72 },
  { id: 't4', type: 'QR_FRAUD', source: 'Poster_Lobby_A', target: 'Visitor Network', time: '3h ago', status: 'RESOLVED', risk: 45 },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({ onNavigate }) => {
  return (
    <div className="flex-1 px-6 pt-12 pb-24 overflow-y-auto bg-[#0F1623]">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center">
            <ShieldAlert className="mr-2 text-trust-400" size={24} /> 
            Command Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">Enterprise Protection • Acme Corp</p>
        </div>
        <button onClick={() => onNavigate('SETTINGS')} className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 border border-white/5 transition-colors">
          <X size={20} className="text-slate-400" />
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <GlassCard className="p-4 border-l-2 border-l-danger bg-gradient-to-br from-danger/5 to-transparent">
          <div className="flex justify-between items-start mb-2">
            <Zap size={20} className="text-danger" />
            <span className="text-[10px] bg-danger/20 text-danger px-1.5 py-0.5 rounded font-bold">+12%</span>
          </div>
          <span className="text-2xl font-black text-white block">842</span>
          <span className="text-xs text-slate-400 font-medium">Threats Neutralized</span>
        </GlassCard>
        
        <GlassCard className="p-4 border-l-2 border-l-safe bg-gradient-to-br from-safe/5 to-transparent">
          <div className="flex justify-between items-start mb-2">
            <Users size={20} className="text-safe" />
            <span className="text-[10px] bg-safe/20 text-safe px-1.5 py-0.5 rounded font-bold">ACTIVE</span>
          </div>
          <span className="text-2xl font-black text-white block">12.5k</span>
          <span className="text-xs text-slate-400 font-medium">Protected Seats</span>
        </GlassCard>
        
        <GlassCard className="p-4 border-l-2 border-l-trust-400">
          <div className="flex justify-between items-start mb-2">
            <Activity size={20} className="text-trust-400" />
            <span className="text-[10px] bg-trust-400/20 text-trust-400 px-1.5 py-0.5 rounded font-bold">99.9%</span>
          </div>
          <span className="text-2xl font-black text-white block">42ms</span>
          <span className="text-xs text-slate-400 font-medium">Avg. Latency</span>
        </GlassCard>

        <GlassCard className="p-4 border-l-2 border-l-warning">
          <div className="flex justify-between items-start mb-2">
            <Globe size={20} className="text-warning" />
          </div>
          <span className="text-2xl font-black text-white block">15</span>
          <span className="text-xs text-slate-400 font-medium">Global Nodes</span>
        </GlassCard>
      </div>

      {/* Attack Surface Visualization */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
           <h2 className="text-sm uppercase tracking-wider text-slate-400 font-bold flex items-center">
             <Map size={16} className="mr-2" /> Global Attack Surface
           </h2>
           <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded border border-white/5">
             LIVE FEED
           </span>
        </div>
        
        <div className="h-48 rounded-2xl bg-[#0A101A] border border-white/5 relative overflow-hidden group">
           {/* Abstract Map Grid */}
           <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px]" />
           
           {/* Radar Sweep Animation */}
           <div className="absolute inset-0 bg-[conic-gradient(from_0deg_at_50%_50%,rgba(43,166,164,0.1)_0deg,transparent_60deg)] animate-[spin_4s_linear_infinite]" />
           
           {/* Threat Blips */}
           <div className="absolute top-[30%] left-[20%]">
              <div className="w-2 h-2 bg-danger rounded-full animate-ping absolute" />
              <div className="w-2 h-2 bg-danger rounded-full relative" />
              <div className="absolute top-3 left-3 bg-slate-900/90 text-[8px] text-danger px-1 rounded border border-danger/30 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                Phishing Campaign
              </div>
           </div>
           
           <div className="absolute top-[60%] right-[30%]">
              <div className="w-2 h-2 bg-warning rounded-full animate-ping absolute delay-700" />
              <div className="w-2 h-2 bg-warning rounded-full relative" />
              <div className="absolute top-3 right-3 bg-slate-900/90 text-[8px] text-warning px-1 rounded border border-warning/30 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                Suspicious Login
              </div>
           </div>

           <div className="absolute bottom-[20%] left-[40%]">
              <div className="w-2 h-2 bg-trust-400 rounded-full animate-ping absolute delay-300" />
              <div className="w-2 h-2 bg-trust-400 rounded-full relative" />
           </div>
        </div>
      </div>

      {/* Threat Feed List */}
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-sm uppercase tracking-wider text-slate-400 font-bold flex items-center">
          <LayoutGrid size={16} className="mr-2" /> Threat Intelligence
        </h2>
        <div className="flex space-x-2">
           <button className="p-1.5 bg-slate-800 rounded hover:bg-slate-700 text-slate-400"><Filter size={14} /></button>
           <button className="p-1.5 bg-slate-800 rounded hover:bg-slate-700 text-slate-400"><Search size={14} /></button>
        </div>
      </div>

      <div className="space-y-3 mb-8">
        {THREAT_FEED.map(item => (
          <GlassCard key={item.id} className="group relative overflow-hidden hover:bg-slate-800/80 transition-colors p-0">
             <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-slate-700 to-transparent group-hover:via-trust-400 transition-colors" />
             
             <div className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${
                      item.status === 'PENDING' ? 'bg-danger animate-pulse' : 
                      item.status === 'BLOCKED' ? 'bg-safe' : 'bg-warning'
                    }`} />
                    <span className="text-xs font-bold text-white tracking-wide">{item.type.replace('_', ' ')}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-white/5">
                    {item.time}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                     <p className="text-[10px] text-slate-500 uppercase">Source</p>
                     <p className="text-xs text-slate-300 font-mono truncate">{item.source}</p>
                  </div>
                  <div>
                     <p className="text-[10px] text-slate-500 uppercase">Target</p>
                     <p className="text-xs text-slate-300 truncate">{item.target}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <div className="flex items-center space-x-2">
                     <span className="text-[10px] text-slate-400">Risk Score:</span>
                     <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div className={`h-full ${item.risk > 80 ? 'bg-danger' : 'bg-warning'}`} style={{ width: `${item.risk}%` }} />
                     </div>
                  </div>
                  <button className="text-[10px] font-bold text-trust-400 hover:text-white transition-colors">
                    INVESTIGATE &rarr;
                  </button>
                </div>
             </div>
          </GlassCard>
        ))}
      </div>

      {/* API Usage Section */}
      <h2 className="text-sm uppercase tracking-wider text-slate-400 font-bold mb-4 flex items-center">
         <BarChart3 size={16} className="mr-2" /> API Usage (Monetization)
      </h2>
      <GlassCard className="p-5 border-l-2 border-l-indigo-500">
         <div className="flex justify-between items-end mb-4">
            <div>
               <p className="text-xs text-slate-400 mb-1">Monthly Requests</p>
               <h3 className="text-2xl font-black text-white">842,391 <span className="text-sm font-normal text-slate-500">/ 1M</span></h3>
            </div>
            <div className="text-right">
               <p className="text-xs text-slate-400 mb-1">Est. Cost</p>
               <h3 className="text-xl font-bold text-emerald-400">$421.50</h3>
            </div>
         </div>
         
         {/* Simple Bar Chart */}
         <div className="h-24 flex items-end justify-between gap-1 mt-4">
            {[40, 65, 30, 80, 55, 90, 45, 60, 75, 50, 85, 95, 60, 40, 70, 50, 80, 60, 90, 85].map((h, i) => (
              <div 
                key={i} 
                className="w-full bg-indigo-500/20 rounded-t-sm hover:bg-indigo-500/60 transition-colors"
                style={{ height: `${h}%` }}
              />
            ))}
         </div>
      </GlassCard>
    </div>
  );
};