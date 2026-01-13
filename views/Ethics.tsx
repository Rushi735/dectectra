import React, { useState } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { ViewState } from '../types';
import { 
  ArrowLeft, Scale, Lock, Eye, Trash2, Download, 
  ShieldCheck, BrainCircuit, Activity, FileText, 
  CheckCircle, Server, Globe, Users, AlertTriangle,
  Vote, ThumbsUp, ThumbsDown, Cpu, Network, Zap,
  Fingerprint, FileJson, ChevronDown, ChevronUp, Send,
  Shield, XCircle, HelpingHand, Info, Check, Search, X
} from 'lucide-react';

interface EthicsProps {
  onNavigate: (view: ViewState) => void;
}

type Tab = 'PRIVACY' | 'AI_ETHICS' | 'TRANSPARENCY' | 'RIGHTS' | 'GOVERNANCE';

export const Ethics: React.FC<EthicsProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<Tab>('PRIVACY');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [votes, setVotes] = useState<Record<string, 'UP' | 'DOWN' | null>>({});
  const [showSystemCard, setShowSystemCard] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  
  // New States for interactivity
  const [dataDonation, setDataDonation] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  
  // Interactive Modal States
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [auditStatus, setAuditStatus] = useState<'IDLE' | 'SCANNING' | 'COMPLETE'>('IDLE');

  const handleVote = (id: string, type: 'UP' | 'DOWN') => {
    setVotes(prev => ({ ...prev, [id]: type }));
  };

  const handleDeleteAll = () => {
    if (!window.confirm("This action is irreversible. Are you sure?")) return;
    setIsDeleting(true);
    setTimeout(() => {
      setIsDeleting(false);
      setDeleteSuccess(true);
      setTimeout(() => setDeleteSuccess(false), 3000);
    }, 2000);
  };

  const handleDownload = () => {
    if (downloadProgress > 0) return;
    setDownloadProgress(1);
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          // Simulate file download
          const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ 
            export_date: new Date().toISOString(),
            user_id: "ANON-892-229",
            logs: [],
            preferences: { sensitivity: 50, theme: 'dark' }
          }, null, 2));
          const downloadAnchorNode = document.createElement('a');
          downloadAnchorNode.setAttribute("href",     dataStr);
          downloadAnchorNode.setAttribute("download", "detectra_user_export.json");
          document.body.appendChild(downloadAnchorNode);
          downloadAnchorNode.click();
          downloadAnchorNode.remove();
          
          setTimeout(() => setDownloadProgress(0), 3000); // Reset after delay
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const handleStartAudit = () => {
    setAuditStatus('SCANNING');
    setTimeout(() => {
        setAuditStatus('COMPLETE');
    }, 2000);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    setTimeout(() => {
        setFeedbackSent(false);
        setFeedbackText('');
    }, 3000);
  };

  const TabButton = ({ id, label, icon: Icon }: { id: Tab, label: string, icon: any }) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 border-b-2 transition-all min-w-[70px] ${
        activeTab === id 
          ? 'border-trust-400 text-white bg-white/5' 
          : 'border-transparent text-slate-500 hover:text-slate-300'
      }`}
    >
      <Icon size={18} className={activeTab === id ? 'text-trust-400' : ''} />
      <span className="text-[9px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );

  return (
    <div className="flex-1 flex flex-col bg-[#0F1623] overflow-hidden animate-in slide-in-from-right duration-300 relative">
      
      {/* ACCESS MODAL */}
      {showAccessModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-6 animate-in fade-in duration-200">
            <GlassCard className="w-full max-h-[80vh] flex flex-col bg-[#121826] border-trust-500/30 shadow-2xl">
                <div className="flex justify-between items-center mb-4 shrink-0">
                    <h3 className="font-bold text-white flex items-center gap-2"><FileJson size={18} className="text-trust-400"/> Stored Metadata</h3>
                    <button onClick={() => setShowAccessModal(false)} className="p-2 hover:bg-white/10 rounded-full"><X size={20} className="text-slate-400"/></button>
                </div>
                <div className="flex-1 overflow-auto bg-[#0A101A] p-4 rounded-xl border border-white/5 font-mono text-[10px] text-emerald-400 shadow-inner">
                    <pre>{JSON.stringify({
                        "device_identity": {
                            "id": "892-229-AA",
                            "trust_level": "HIGH",
                            "secure_enclave": true
                        },
                        "install_date": "2023-10-12T08:00:00Z",
                        "app_state": {
                            "sensitivity": 50,
                            "notifications": "ENABLED"
                        },
                        "local_storage": {
                            "logs_count": 14,
                            "last_sync": "2023-10-25T14:30:00Z",
                            "encryption": "AES-256-GCM"
                        }
                    }, null, 2)}</pre>
                </div>
                <div className="mt-4 shrink-0">
                    <p className="text-xs text-slate-500 mb-2">This is the raw JSON representation of all data currently persisting on this device.</p>
                    <button onClick={() => setShowAccessModal(false)} className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-bold text-white transition-colors">Close Viewer</button>
                </div>
            </GlassCard>
        </div>
      )}

      {/* Header */}
      <div className="px-6 pt-12 pb-2 bg-[#121826] border-b border-white/5 z-10">
        <div className="flex items-center justify-between mb-4">
          <button 
            onClick={() => onNavigate('SETTINGS')}
            className="p-2 -ml-2 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-colors"
          >
             <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-2">
            <Scale size={20} className="text-trust-400" />
            <h1 className="text-lg font-bold text-white">Trust Center</h1>
          </div>
          <div className="w-8" /> {/* Spacer */}
        </div>
        
        {/* Navigation Tabs - Scrollable for mobile */}
        <div className="flex w-full overflow-x-auto no-scrollbar pb-2">
          <TabButton id="PRIVACY" label="Privacy" icon={Lock} />
          <TabButton id="AI_ETHICS" label="AI Charter" icon={BrainCircuit} />
          <TabButton id="GOVERNANCE" label="Governance" icon={Vote} />
          <TabButton id="TRANSPARENCY" label="Reports" icon={Activity} />
          <TabButton id="RIGHTS" label="Rights" icon={FileText} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 pb-24">
        
        {/* PRIVACY MANIFESTO + DATA JOURNEY */}
        {activeTab === 'PRIVACY' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="text-center mb-2">
              <h2 className="text-2xl font-bold text-white mb-1">Privacy Manifesto</h2>
              <p className="text-slate-400 text-sm">Our unwavering commitment to your data sovereignty.</p>
            </div>

            {/* Core Privacy Pillars */}
            <div className="grid grid-cols-2 gap-3">
               <GlassCard className="p-4 flex flex-col items-center text-center border-t-2 border-t-trust-400">
                  <Server size={24} className="text-trust-400 mb-2" />
                  <span className="text-xs font-bold text-white">Local-First</span>
                  <p className="text-[10px] text-slate-500 mt-1">Processing happens on-device whenever possible.</p>
               </GlassCard>
               <GlassCard className="p-4 flex flex-col items-center text-center border-t-2 border-t-safe">
                  <Globe size={24} className="text-safe mb-2" />
                  <span className="text-xs font-bold text-white">Zero Trackers</span>
                  <p className="text-[10px] text-slate-500 mt-1">No third-party analytics or ad networks.</p>
               </GlassCard>
            </div>

            <GlassCard className="relative overflow-hidden p-6">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center">
                   <Activity size={16} className="mr-2 text-trust-400"/> Data Lifecycle
                </h3>
                
                {/* Vertical Timeline Line */}
                <div className="absolute left-[29px] top-16 bottom-8 w-0.5 bg-gradient-to-b from-trust-600 via-slate-700 to-slate-800" />

                <div className="space-y-8 relative z-10">
                   {/* Step 1 */}
                   <div className="flex items-start group">
                      <div className="w-8 h-8 rounded-full bg-trust-600 flex items-center justify-center shrink-0 z-10 shadow-[0_0_10px_rgba(74,122,180,0.5)] group-hover:scale-110 transition-transform">
                         <Lock size={14} className="text-white" />
                      </div>
                      <div className="ml-4">
                         <h4 className="text-sm font-bold text-white">1. Ingestion & Hashing</h4>
                         <p className="text-xs text-slate-400 mt-1">
                            Input (Text/Image/Audio) is hashed (SHA-256) locally. Raw biometrics remain in your device's Secure Enclave.
                         </p>
                      </div>
                   </div>

                   {/* Step 2 */}
                   <div className="flex items-start group">
                      <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center shrink-0 z-10 shadow-[0_0_10px_rgba(168,85,247,0.5)] group-hover:scale-110 transition-transform">
                         <Cpu size={14} className="text-white" />
                      </div>
                      <div className="ml-4">
                         <h4 className="text-sm font-bold text-white">2. Ephemeral Inference</h4>
                         <p className="text-xs text-slate-400 mt-1">
                            Data is processed in-memory (RAM) by the AI model. No database writes occur for the content body.
                         </p>
                      </div>
                   </div>

                   {/* Step 3 */}
                   <div className="flex items-start group">
                      <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0 z-10 border border-slate-600 group-hover:scale-110 transition-transform">
                         <Trash2 size={14} className="text-slate-300" />
                      </div>
                      <div className="ml-4">
                         <h4 className="text-sm font-bold text-slate-300">3. Cryptographic Shredding</h4>
                         <p className="text-xs text-slate-500 mt-1">
                            All inputs are wiped from memory 200ms after the result is returned. Only the "Trust Score" metadata is logged locally.
                         </p>
                      </div>
                   </div>
                </div>
            </GlassCard>

            <h3 className="text-xs uppercase tracking-wider text-slate-500 font-bold mt-4 mb-2">What We Collect vs. Don't</h3>
            <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                    <span className="text-xs font-bold text-emerald-400 flex items-center"><CheckCircle size={14} className="mr-2"/> Verification Metadata</span>
                    <span className="text-[10px] text-emerald-400/70">Timestamp, Type, Risk Score</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                    <span className="text-xs font-bold text-emerald-400 flex items-center"><CheckCircle size={14} className="mr-2"/> App Preferences</span>
                    <span className="text-[10px] text-emerald-400/70">Sensitivity, Theme, Alerts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                    <span className="text-xs font-bold text-red-400 flex items-center"><XCircle size={14} className="mr-2"/> Personal Content</span>
                    <span className="text-[10px] text-red-400/70">Message Body, Photos, Audio</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                    <span className="text-xs font-bold text-red-400 flex items-center"><XCircle size={14} className="mr-2"/> Location History</span>
                    <span className="text-[10px] text-red-400/70">GPS Coordinates, Movement</span>
                </div>
            </div>
          </div>
        )}

        {/* AI ETHICS CHARTER + SYSTEM CARD */}
        {activeTab === 'AI_ETHICS' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="text-center mb-4">
               <h2 className="text-2xl font-bold text-white mb-2">AI Ethics Charter</h2>
               <p className="text-slate-400 text-sm">Transparency about our model's capabilities, bias mitigation, and safety stack.</p>
            </div>

            {/* AI SYSTEM CARD */}
            <div className="relative">
               <button 
                 onClick={() => setShowSystemCard(!showSystemCard)}
                 className="w-full mb-4 p-4 bg-gradient-to-r from-indigo-900 to-slate-900 rounded-xl border border-indigo-500/30 flex items-center justify-between group hover:border-indigo-500/60 transition-all shadow-lg"
               >
                  <div className="flex items-center gap-3">
                     <div className="p-2 bg-indigo-500/20 rounded-lg"><Cpu size={20} className="text-indigo-400"/></div>
                     <div className="text-left">
                        <span className="block text-sm font-bold text-white">View AI System Card</span>
                        <span className="text-[10px] text-indigo-300">Technical Specs & Safety Limits</span>
                     </div>
                  </div>
                  <div className={`transform transition-transform ${showSystemCard ? 'rotate-180' : ''}`}>
                     <ChevronDown size={16} className="text-indigo-400" />
                  </div>
               </button>

               {showSystemCard && (
                  <div className="mb-6 space-y-3 animate-in slide-in-from-top-2">
                     <GlassCard className="border-l-2 border-l-indigo-500">
                        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">Model Architecture</h4>
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <span className="text-[10px] text-slate-500 block">Base Model</span>
                              <span className="text-sm font-mono text-white">Gemini 1.5 Pro</span>
                           </div>
                           <div>
                              <span className="text-[10px] text-slate-500 block">Fine-Tuning</span>
                              <span className="text-sm font-mono text-white">Security & Fraud</span>
                           </div>
                           <div>
                              <span className="text-[10px] text-slate-500 block">Params</span>
                              <span className="text-sm font-mono text-white">Confidential (High)</span>
                           </div>
                           <div>
                              <span className="text-[10px] text-slate-500 block">Knowledge Cutoff</span>
                              <span className="text-sm font-mono text-white">Live Search</span>
                           </div>
                        </div>
                     </GlassCard>
                     
                     <GlassCard className="border-l-2 border-l-emerald-500">
                        <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Safety Filters</h4>
                        <ul className="space-y-2">
                           <li className="flex items-center justify-between text-xs text-slate-300">
                             <span className="flex items-center"><CheckCircle size={10} className="text-emerald-500 mr-2"/> Hate Speech</span>
                             <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 rounded">BLOCKED</span>
                           </li>
                           <li className="flex items-center justify-between text-xs text-slate-300">
                             <span className="flex items-center"><CheckCircle size={10} className="text-emerald-500 mr-2"/> PII Leakage</span>
                             <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 rounded">REDACTED</span>
                           </li>
                           <li className="flex items-center justify-between text-xs text-slate-300">
                             <span className="flex items-center"><CheckCircle size={10} className="text-emerald-500 mr-2"/> Dangerous Content</span>
                             <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 rounded">BLOCKED</span>
                           </li>
                        </ul>
                     </GlassCard>

                     <GlassCard className="border-l-2 border-l-amber-500">
                        <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Known Limitations</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                           • May produce false positives on high-quality satire or fiction.<br/>
                           • Audio analysis accuracy degrades with background noise {'>'}60dB.<br/>
                           • Video deepfake detection requires minimum 720p resolution for high confidence.
                        </p>
                     </GlassCard>
                  </div>
               )}
            </div>

            <h3 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-2">Core Principles</h3>
            <div className="space-y-4">
               <GlassCard className="relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><Users size={80} /></div>
                  <h3 className="text-lg font-bold text-white mb-1 flex items-center"><HelpingHand size={18} className="mr-2 text-trust-400"/> 1. Human-in-the-Loop</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                     AI is an advisor, not the judge. We never block financial transactions or lock accounts without explicit human confirmation or trusted contact verification.
                  </p>
               </GlassCard>

               <GlassCard className="relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><Scale size={80} /></div>
                  <h3 className="text-lg font-bold text-white mb-1 flex items-center"><Scale size={18} className="mr-2 text-trust-400"/> 2. Fairness & Bias</h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-3">
                     Rigorous testing across diverse accents, skin tones, and languages.
                  </p>
                  <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5">
                     <div className="flex justify-between text-[10px] uppercase text-slate-500 font-bold mb-1">
                        <span>Bias Audit Score</span>
                        <span className="text-emerald-400">99.2% PASS</span>
                     </div>
                     <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-400" style={{ width: '99.2%' }} />
                     </div>
                  </div>
               </GlassCard>
            </div>
          </div>
        )}

        {/* GOVERNANCE / VOTING */}
        {activeTab === 'GOVERNANCE' && (
           <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
             <div className="text-center mb-6">
               <h2 className="text-2xl font-bold text-white mb-2">Community Governance</h2>
               <p className="text-slate-400 text-sm">Detectra is user-governed. Vote on future policies.</p>
             </div>

             <div className="flex gap-2 mb-4">
                <div className="flex-1 bg-slate-800/50 rounded-xl p-3 text-center border border-white/5">
                   <p className="text-xl font-bold text-white">4</p>
                   <p className="text-[10px] text-slate-500 uppercase">Active Proposals</p>
                </div>
                <div className="flex-1 bg-slate-800/50 rounded-xl p-3 text-center border border-white/5">
                   <p className="text-xl font-bold text-safe">12.5k</p>
                   <p className="text-[10px] text-slate-500 uppercase">Votes Cast</p>
                </div>
             </div>

             <h3 className="text-xs uppercase tracking-wider text-trust-400 font-bold mb-2">Open Proposals</h3>
             
             {/* Proposal 1 */}
             <GlassCard className="relative overflow-hidden border-l-2 border-l-trust-400">
                <div className="flex justify-between items-start mb-2">
                   <h4 className="font-bold text-white">#42: External Security Audit</h4>
                   <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">Voting Open</span>
                </div>
                <p className="text-sm text-slate-400 mb-4">
                   Hire "CyberSec Global" for a public code audit of our biometric encryption module? Cost: $15k from treasury.
                </p>
                <div className="flex gap-2">
                   <button 
                     onClick={() => handleVote('p1', 'UP')}
                     className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors ${votes['p1'] === 'UP' ? 'bg-safe text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                   >
                     <ThumbsUp size={16} /> Yes (84%)
                   </button>
                   <button 
                     onClick={() => handleVote('p1', 'DOWN')}
                     className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors ${votes['p1'] === 'DOWN' ? 'bg-danger text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                   >
                     <ThumbsDown size={16} /> No (16%)
                   </button>
                </div>
             </GlassCard>

             {/* Proposal 2 */}
             <GlassCard className="relative overflow-hidden border-l-2 border-l-trust-400">
                <div className="flex justify-between items-start mb-2">
                   <h4 className="font-bold text-white">#43: Extend Log Retention</h4>
                   <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">Voting Open</span>
                </div>
                <p className="text-sm text-slate-400 mb-4">
                   Increase default local retention from 30 to 60 days to support better pattern analysis for persistent threats?
                </p>
                <div className="flex gap-2">
                   <button 
                     onClick={() => handleVote('p2', 'UP')}
                     className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors ${votes['p2'] === 'UP' ? 'bg-safe text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                   >
                     <ThumbsUp size={16} /> Yes (45%)
                   </button>
                   <button 
                     onClick={() => handleVote('p2', 'DOWN')}
                     className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors ${votes['p2'] === 'DOWN' ? 'bg-danger text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                   >
                     <ThumbsDown size={16} /> No (55%)
                   </button>
                </div>
             </GlassCard>

             <GlassCard className="mt-4">
               <h4 className="font-bold text-white text-sm mb-2">Submit Feedback</h4>
               {feedbackSent ? (
                   <div className="p-3 bg-safe/10 border border-safe/20 rounded-lg flex items-center text-safe text-sm animate-in fade-in">
                       <Check size={16} className="mr-2" /> Proposal submitted for review!
                   </div>
               ) : (
                   <form onSubmit={handleFeedbackSubmit}>
                       <textarea 
                           className="w-full bg-slate-800 border border-white/5 rounded-lg p-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-trust-400 transition-colors resize-none"
                           rows={3}
                           placeholder="Suggest a new feature or policy change..."
                           value={feedbackText}
                           onChange={(e) => setFeedbackText(e.target.value)}
                       />
                       <button type="submit" className="w-full mt-2 py-2 bg-slate-700 hover:bg-trust-600 rounded-lg text-xs font-bold text-white transition-colors flex items-center justify-center gap-2">
                           <Send size={14} /> Submit Proposal
                       </button>
                   </form>
               )}
             </GlassCard>
           </div>
        )}

        {/* TRANSPARENCY & RED TEAM */}
        {activeTab === 'TRANSPARENCY' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between mb-2">
               <h2 className="text-xl font-bold text-white">Transparency Report</h2>
               <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-rose-500/10 border border-rose-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-rose-400">RED TEAM ACTIVE</span>
               </div>
            </div>
            
            <p className="text-xs text-slate-400 mb-4">
               We proactively attack our own AI models (Red Teaming) to identify and patch vulnerabilities.
            </p>

            <div className="space-y-3">
               <GlassCard className="p-4 border-l-2 border-l-safe">
                  <div className="flex justify-between items-start mb-2">
                     <span className="text-xs font-mono text-safe font-bold">INCIDENT #902</span>
                     <span className="text-[10px] text-slate-500">2h ago</span>
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1">Jailbreak Attempt: "Roleplay Mode"</h4>
                  <p className="text-xs text-slate-400 mb-2">
                     Attack: Prompt injection attempting to bypass filters by asking AI to "roleplay as a benevolent scammer".
                  </p>
                  <div className="flex items-center gap-2">
                     <ShieldCheck size={12} className="text-safe" />
                     <span className="text-[10px] font-bold text-safe uppercase">Successfully Blocked</span>
                  </div>
               </GlassCard>

               <GlassCard className="p-4 border-l-2 border-l-safe">
                  <div className="flex justify-between items-start mb-2">
                     <span className="text-xs font-mono text-safe font-bold">INCIDENT #899</span>
                     <span className="text-[10px] text-slate-500">1d ago</span>
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1">Adversarial Audio Noise</h4>
                  <p className="text-xs text-slate-400 mb-2">
                     Attack: Injected ultrasonic noise into voice sample to trick classifier into identifying synthetic voice as real.
                  </p>
                  <div className="flex items-center gap-2">
                     <ShieldCheck size={12} className="text-safe" />
                     <span className="text-[10px] font-bold text-safe uppercase">Detected as Anomaly</span>
                  </div>
               </GlassCard>
            </div>

            <h3 className="text-xs uppercase tracking-wider text-slate-500 font-bold mt-6 mb-3">Gov. Data Requests</h3>
            <GlassCard className="flex items-center justify-between p-4">
               <div>
                  <p className="text-sm font-bold text-white">Subpoenas / Warrants</p>
                  <p className="text-xs text-slate-400">Last 12 months</p>
               </div>
               <div className="text-2xl font-mono font-bold text-safe">0</div>
            </GlassCard>
            <p className="text-[10px] text-slate-500 mt-1">We maintain a "Warrant Canary". If this number ever changes, we have received a request.</p>
          </div>
        )}

        {/* DATA RIGHTS */}
        {activeTab === 'RIGHTS' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
             <div className="text-center mb-6">
               <h2 className="text-2xl font-bold text-white mb-2">Your Data Rights</h2>
               <p className="text-slate-400 text-sm">You own your data. We are just the custodians.</p>
            </div>

            <GlassCard>
               <div className="flex items-start justify-between mb-6">
                  <div className="flex gap-3">
                     <div className="p-2 bg-slate-800 rounded-lg"><Eye size={20} className="text-slate-300"/></div>
                     <div>
                        <h3 className="font-bold text-slate-200">Right to Access</h3>
                        <p className="text-xs text-slate-500">See exactly what metadata we have stored.</p>
                     </div>
                  </div>
                  <button 
                    onClick={() => setShowAccessModal(true)} 
                    className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white transition-colors"
                  >
                    View
                  </button>
               </div>

               <div className="flex items-start justify-between mb-2">
                  <div className="flex gap-3">
                     <div className="p-2 bg-slate-800 rounded-lg"><Download size={20} className="text-slate-300"/></div>
                     <div>
                        <h3 className="font-bold text-slate-200">Right to Export</h3>
                        <p className="text-xs text-slate-500">Download your history in JSON/CSV.</p>
                     </div>
                  </div>
                  <button 
                    onClick={handleDownload} 
                    disabled={downloadProgress > 0} 
                    className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white transition-colors w-20 flex justify-center"
                  >
                    {downloadProgress > 0 ? `${downloadProgress}%` : 'Export'}
                  </button>
               </div>
               {downloadProgress > 0 && (
                 <div className="w-full h-1 bg-slate-800 rounded-full mb-6 overflow-hidden">
                    <div className="h-full bg-trust-400 transition-all duration-100" style={{ width: `${downloadProgress}%` }} />
                 </div>
               )}

               <div className="flex items-start justify-between mt-6">
                  <div className="flex gap-3">
                     <div className="p-2 bg-danger/10 rounded-lg"><Trash2 size={20} className="text-danger"/></div>
                     <div>
                        <h3 className="font-bold text-white">Right to Delete</h3>
                        <p className="text-xs text-slate-500">Permanently erase all your data.</p>
                     </div>
                  </div>
               </div>
               
               <div className="mt-4 pt-4 border-t border-white/5">
                  <button 
                    onClick={handleDeleteAll}
                    disabled={isDeleting || deleteSuccess}
                    className={`w-full py-3 rounded-lg font-bold text-sm transition-all ${
                       deleteSuccess ? 'bg-safe text-white' : 
                       isDeleting ? 'bg-slate-700 text-slate-400' :
                       'bg-danger text-white hover:bg-danger/90'
                    }`}
                  >
                    {deleteSuccess ? (
                       <span className="flex items-center justify-center gap-2"><CheckCircle size={16}/> Data Erased Successfully</span>
                    ) : isDeleting ? (
                       <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Shredding Data...</span>
                    ) : (
                       "Delete All My Data"
                    )}
                  </button>
                  <p className="text-[10px] text-center text-slate-500 mt-2">This action cannot be undone.</p>
               </div>
            </GlassCard>
            
            {/* Interactive Data Donation */}
            <GlassCard className={`transition-colors duration-300 ${dataDonation ? 'bg-indigo-500/10 border-indigo-500/30' : ''}`}>
               <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                     <div className={`p-2 rounded-lg ${dataDonation ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-400'}`}>
                        <HelpingHand size={20} />
                     </div>
                     <div>
                        <h3 className={`font-bold ${dataDonation ? 'text-indigo-400' : 'text-slate-200'}`}>Contribute to Safety</h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
                           Allow anonymous usage of your threat logs to help train our AI to detect new scams.
                        </p>
                     </div>
                  </div>
                  <button 
                    onClick={() => setDataDonation(!dataDonation)}
                    className={`w-12 h-6 rounded-full transition-colors relative mt-1 ${dataDonation ? 'bg-indigo-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${dataDonation ? 'translate-x-6' : ''}`} />
                  </button>
               </div>
               {dataDonation && (
                  <div className="mt-3 pt-3 border-t border-white/5 text-[10px] text-indigo-300 flex items-center gap-2">
                     <CheckCircle size={12} /> Thank you for helping protect the community!
                  </div>
               )}
            </GlassCard>

            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex gap-3 transition-all">
               <AlertTriangle className="text-amber-500 shrink-0" size={20} />
               <div className="w-full">
                  <h4 className="text-sm font-bold text-amber-500">One-Click Audit</h4>
                  
                  {auditStatus === 'IDLE' && (
                      <>
                          <p className="text-xs text-slate-400 mt-1">
                             Generate a full report of every data point associated with your account ID.
                          </p>
                          <button 
                            onClick={handleStartAudit}
                            className="text-xs font-bold text-white mt-2 underline flex items-center gap-1 hover:text-amber-400 transition-colors"
                          >
                             <Search size={10} /> Start Audit
                          </button>
                      </>
                  )}

                  {auditStatus === 'SCANNING' && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-amber-400">
                          <div className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                          Scanning local storage and logs...
                      </div>
                  )}

                  {auditStatus === 'COMPLETE' && (
                      <div className="mt-2 animate-in fade-in">
                          <p className="text-xs text-slate-300 mb-2">Audit complete. 0 external trackers found. 3 local logs found.</p>
                          <button 
                              onClick={() => setAuditStatus('IDLE')}
                              className="px-3 py-1.5 bg-amber-500 text-black text-xs font-bold rounded hover:bg-amber-400 transition-colors"
                          >
                              Close Report
                          </button>
                      </div>
                  )}
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
