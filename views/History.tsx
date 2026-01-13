import React, { useState } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { CheckCircle, ShieldAlert, Shield, Clock, FileText, Globe, User, Lock, X, ChevronRight, Share2, Link as LinkIcon, Database, Hash, ExternalLink, Boxes, Activity, Lightbulb } from 'lucide-react';
import { VerificationResult, RiskLevel, ContentType } from '../types';

interface HistoryProps {
  history: VerificationResult[];
}

export const History: React.FC<HistoryProps> = ({ history }) => {
  const [selectedItem, setSelectedItem] = useState<VerificationResult | null>(null);

  const getStatusColor = (risk: RiskLevel) => {
    switch (risk) {
      case RiskLevel.SAFE: return 'text-safe';
      case RiskLevel.HIGH_RISK: return 'text-danger';
      default: return 'text-warning';
    }
  };

  const getStatusBg = (risk: RiskLevel) => {
     switch (risk) {
      case RiskLevel.SAFE: return 'bg-safe/10';
      case RiskLevel.HIGH_RISK: return 'bg-danger/10';
      default: return 'bg-warning/10';
    }
  };

  const handleShare = async () => {
    if (!selectedItem) return;
    const text = `Verified ${selectedItem.type} as ${selectedItem.riskLevel}\nConfidence: ${selectedItem.confidenceScore}%\nHash: ${selectedItem.blockHash}\n\nVerified via Detectra App`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Detectra Verification Proof',
          text: text,
          url: 'https://detectra.app'
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(text);
      alert('Proof copied to clipboard');
    }
  };

  const handleExplorer = () => {
    if (!selectedItem) return;
    // Simulate opening a transaction on Solana Devnet
    // In a real app, this would be the actual tx signature
    window.open(`https://explorer.solana.com/tx/55o6xSimulatedTransactionHash${selectedItem.blockHash.substring(0,8)}?cluster=devnet`, '_blank');
  };

  if (selectedItem) {
    return (
      <div className="flex-1 px-6 pt-12 pb-24 overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center space-x-2 mb-6 cursor-pointer group" onClick={() => setSelectedItem(null)}>
           <div className="p-2 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors">
             <X size={16} />
           </div>
           <span className="text-sm font-medium text-slate-300 group-hover:text-white">Back to Ledger</span>
        </div>

        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1 text-white">Block #{selectedItem.blockHeight}</h1>
            <p className="text-xs text-slate-500 font-mono flex items-center bg-slate-900/50 px-2 py-1 rounded w-fit">
              <Hash size={10} className="mr-1" />
              {selectedItem.blockHash.substring(0, 24)}...
            </p>
          </div>
          <div className="p-3 bg-slate-800 rounded-xl border border-white/5">
             <Boxes size={24} className="text-trust-400" />
          </div>
        </div>

        {/* Certificate Card */}
        <GlassCard className={`relative overflow-hidden mb-6 border-t-4 ${selectedItem.riskLevel === RiskLevel.SAFE ? 'border-t-safe' : selectedItem.riskLevel === RiskLevel.HIGH_RISK ? 'border-t-danger' : 'border-t-warning'}`}>
           <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none">
              <Shield size={120} />
           </div>
           
           <div className="flex items-center space-x-4 mb-6">
              <div className={`p-4 rounded-full ${getStatusBg(selectedItem.riskLevel)} ${getStatusColor(selectedItem.riskLevel)} shadow-lg`}>
                {selectedItem.riskLevel === RiskLevel.SAFE ? <CheckCircle size={32} /> : <ShieldAlert size={32} />}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{selectedItem.riskLevel === RiskLevel.SAFE ? 'Verified Authentic' : 'Risk Detected'}</h2>
                <p className="text-xs text-slate-400 mt-1">Confirmed by Detectra Consensus Engine</p>
              </div>
           </div>

           <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                 <span className="text-sm text-slate-400">Content Type</span>
                 <span className="text-sm font-bold text-white px-2 py-0.5 bg-white/5 rounded">{selectedItem.type}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                 <span className="text-sm text-slate-400">AI Confidence</span>
                 <div className="flex items-center">
                    <div className="w-16 h-1.5 bg-slate-700 rounded-full mr-2 overflow-hidden">
                       <div className="h-full bg-trust-400" style={{ width: `${selectedItem.confidenceScore}%` }} />
                    </div>
                    <span className="text-sm font-bold text-white">{selectedItem.confidenceScore}%</span>
                 </div>
              </div>
              <div className="flex justify-between items-center pt-1">
                 <span className="text-sm text-slate-400">Ledger Status</span>
                 <span className="text-sm font-bold text-emerald-400 flex items-center bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                    <Database size={12} className="mr-1.5"/> Immutable
                 </span>
              </div>
           </div>
        </GlassCard>

        {/* --- FULL ANALYSIS REPORT (New Section) --- */}
        <div className="mb-6">
           <h3 className="text-xs uppercase tracking-widest text-slate-500 mb-4 font-bold flex items-center">
             <Activity size={12} className="mr-2" /> Analysis Report
           </h3>
           
           <GlassCard className="mb-4">
              <div className="flex items-center gap-2 mb-3 text-trust-400">
                 <Lightbulb size={16} />
                 <span className="text-xs font-bold uppercase tracking-wider">Explanation</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed font-medium">
                 {selectedItem.summary}
              </p>
           </GlassCard>

           {selectedItem.details && selectedItem.details.length > 0 && (
             <GlassCard>
                <div className="flex items-center gap-2 mb-3 text-slate-400">
                   <Activity size={16} />
                   <span className="text-xs font-bold uppercase tracking-wider">Technical Signals</span>
                </div>
                <ul className="space-y-2">
                   {selectedItem.details.map((detail, i) => (
                      <li key={i} className="flex items-start text-xs text-slate-300">
                         <div className={`w-1.5 h-1.5 rounded-full mt-1.5 mr-2 shrink-0 ${selectedItem.riskLevel === RiskLevel.SAFE ? 'bg-safe' : 'bg-danger'}`} />
                         {detail}
                      </li>
                   ))}
                </ul>
             </GlassCard>
           )}
        </div>

        {/* Chain of Truth Visualization */}
        <div className="mb-8">
           <h3 className="text-xs uppercase tracking-widest text-slate-500 mb-6 font-bold flex items-center">
             <LinkIcon size={12} className="mr-2" /> Chain of Truth
           </h3>
           
           <div className="relative pl-6 space-y-8">
              {/* Vertical Line */}
              <div className="absolute left-[9px] top-2 bottom-4 w-0.5 bg-gradient-to-b from-trust-600 via-slate-700 to-transparent" />

              {/* Step 1: Origin */}
              <div className="relative group">
                 <div className="absolute -left-[21px] top-0 p-1 bg-[#121826]">
                    <div className="w-3 h-3 rounded-full bg-trust-600 shadow-[0_0_10px_rgba(74,122,180,0.6)] group-hover:scale-125 transition-transform" />
                 </div>
                 <div className="ml-2">
                    <div className="flex items-center text-sm font-bold text-slate-200 mb-1">
                       Digital Provenance Check
                    </div>
                    <p className="text-xs text-slate-500">Metadata origin verified. No tampering detected in file header.</p>
                 </div>
              </div>

              {/* Step 2: Hashing */}
              <div className="relative group">
                 <div className="absolute -left-[21px] top-0 p-1 bg-[#121826]">
                    <div className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.6)] group-hover:scale-125 transition-transform" />
                 </div>
                 <div className="ml-2">
                    <div className="flex items-center text-sm font-bold text-slate-200 mb-1">
                       Cryptographic Hashing
                    </div>
                    <p className="text-xs text-slate-500 break-all font-mono opacity-70 bg-slate-900/50 p-2 rounded border border-white/5">
                      {selectedItem.blockHash}
                    </p>
                 </div>
              </div>

              {/* Step 3: Consensus */}
              <div className="relative group">
                 <div className="absolute -left-[21px] top-0 p-1 bg-[#121826]">
                    <div className="w-3 h-3 rounded-full bg-safe shadow-[0_0_10px_rgba(43,166,164,0.6)] group-hover:scale-125 transition-transform" />
                 </div>
                 <div className="ml-2">
                    <div className="flex items-center text-sm font-bold text-slate-200 mb-1">
                       Detectra Consensus
                    </div>
                    <p className="text-xs text-slate-500">
                       Validated by 3 nodes. Result permanently committed to ledger block #{selectedItem.blockHeight}.
                    </p>
                 </div>
              </div>
           </div>
        </div>

        <div className="space-y-3">
           <button 
             onClick={handleShare}
             className="w-full py-4 bg-gradient-to-r from-slate-800 to-slate-900 border border-white/10 hover:border-trust-400/50 rounded-xl font-bold text-white flex items-center justify-center transition-all shadow-lg active:scale-[0.98]"
           >
              <Share2 size={18} className="mr-2" /> Share Proof of Verification
           </button>
           
           <button 
             onClick={handleExplorer}
             className="w-full py-4 bg-transparent border border-white/5 hover:bg-white/5 rounded-xl text-xs font-mono text-slate-400 flex items-center justify-center transition-colors group"
           >
              <ExternalLink size={14} className="mr-2 group-hover:text-trust-400" /> View on Solana Explorer (Simulated)
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 px-6 pt-12 pb-24 overflow-y-auto bg-[#121826]">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Ledger</h1>
          <p className="text-xs text-slate-400">Immutable Verification History</p>
        </div>
        <div className="flex items-center space-x-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
           <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
           <span>LIVE SYNC</span>
        </div>
      </div>
      
      <div className="relative">
        {/* The Chain Line */}
        <div className="absolute left-[20px] top-4 bottom-0 w-px bg-gradient-to-b from-trust-600 via-slate-800 to-transparent z-0" />

        <div className="space-y-6 relative z-10">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center mt-20 opacity-50 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center">
                 <Database size={24} className="text-slate-500" />
              </div>
              <p className="text-slate-400 text-sm">Ledger is empty. Start verifying.</p>
            </div>
          ) : (
            history.map((item, idx) => (
              <div key={item.id} className="flex items-start group animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${idx * 50}ms` }}>
                 {/* Timeline Node */}
                 <div className="mr-4 mt-6 flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center z-10 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${
                      item.riskLevel === RiskLevel.SAFE ? 'bg-[#121826] border-slate-700' : 'bg-danger/10 border-danger/30'
                    }`}>
                      <Boxes size={16} className={item.riskLevel === RiskLevel.SAFE ? 'text-slate-500 group-hover:text-white' : 'text-danger'} />
                    </div>
                 </div>

                 <GlassCard 
                  className="flex-1 flex flex-col cursor-pointer hover:bg-slate-800/80 transition-all group relative overflow-hidden border-l-2 border-l-transparent hover:border-l-trust-400"
                  onClick={() => setSelectedItem(item)}
                >
                  <div className="flex justify-between items-center mb-3">
                     <span className="text-[10px] font-mono text-trust-400 bg-trust-400/10 px-1.5 py-0.5 rounded flex items-center">
                        <Hash size={8} className="mr-1"/> {item.blockHeight}
                     </span>
                     <span className="text-[10px] text-slate-500 font-medium">
                        {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </span>
                  </div>

                  <div className="flex items-center justify-between">
                     <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${getStatusBg(item.riskLevel)}`}>
                           {item.type === ContentType.TEXT ? <FileText size={18} className={getStatusColor(item.riskLevel)} /> :
                            <Shield size={18} className={getStatusColor(item.riskLevel)} />}
                        </div>
                        <div className="min-w-0">
                           <p className="text-sm font-bold text-slate-200 truncate pr-2">{item.summary}</p>
                           <p className="text-[10px] font-mono text-slate-500 mt-0.5 truncate w-32 opacity-70">
                             {item.blockHash}
                           </p>
                        </div>
                     </div>
                     <ChevronRight size={16} className="text-slate-600 group-hover:text-white transition-colors" />
                  </div>
                </GlassCard>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};