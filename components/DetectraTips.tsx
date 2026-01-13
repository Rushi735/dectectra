import React, { useState } from 'react';
import { GlassCard } from './ui/GlassCard';
import { 
  AlertTriangle, Siren, Phone, Shield, Lock, Globe, ChevronRight, 
  X, BookOpen, CreditCard, Smartphone, UserPlus, FileText, 
  ExternalLink, CheckCircle, Flame, Lightbulb, TrendingUp, Search,
  CornerDownRight, Copy, Share2, ShieldAlert, ArrowLeft, Eye, MessageCircle,
  WifiOff, Ban, KeyRound, ShieldCheck, MapPin
} from 'lucide-react';

// --- RICH CONTENT DATA ---

// Helper Icon
const HookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <path d="M15 3h6v6" />
    <path d="M10 14L21 3" />
  </svg>
);

const THREAT_LIBRARY = {
  PHISHING: {
    title: "Phishing & Social Eng.",
    description: "Manipulation techniques used to steal data.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    icon: <HookIcon />,
    modules: [
      {
        title: "The 'Urgency' Trap",
        content: "Scammers create artificial panic to bypass your logic.",
        points: [
          "Scenario: 'Your account will be blocked in 10 minutes.'",
          "Reality: Banks give weeks of notice via official mail, never instant SMS threats.",
          "Action: Ignore the link. Login to the official app directly to check status."
        ]
      },
      {
        title: "Courier / Fedex Scam",
        content: "Claims of illegal items found in a parcel under your name.",
        points: [
          "The Script: 'A parcel with drugs/passports was seized. You are under digital arrest.'",
          "Red Flag: 'Digital Arrest' does not exist in law. Police never take statements via Skype/WhatsApp video calls.",
          "Action: Record the call if possible, then hang up."
        ]
      },
      {
        title: "Smishing (SMS) & Links",
        content: "Malicious links sent via text message.",
        points: [
          "Pattern: Short links (bit.ly) asking for PAN/KYC updates.",
          "APK Fraud: Asking you to download a 'Support App' (like AnyDesk/TeamViewer). This gives them full control of your phone.",
          "Rule: NEVER install an app sent via SMS link."
        ]
      }
    ]
  },
  FINANCE: {
    title: "Financial & UPI Fraud",
    description: "Scams targeting your wallet and bank.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    icon: <CreditCard size={18} />,
    modules: [
      {
        title: "UPI 'Scan to Receive'",
        content: "The most common payment scam.",
        points: [
          "The Lie: 'Scan this QR code and enter PIN to receive your refund/prize.'",
          "The Truth: UPI PIN is ONLY for SENDING money. You never need a PIN to receive money.",
          "Action: If asked for a PIN to receive funds, block the user immediately."
        ]
      },
      {
        title: "Fake Investment Schemes",
        content: "Ponzi schemes on Telegram/WhatsApp.",
        points: [
          "The Hook: 'Part-time job: Like YouTube videos for ₹50'.",
          "The Trap: They pay small amounts first to build trust, then demand a large 'deposit' for a 'VIP Task'.",
          "Outcome: Once you deposit big money, they block you."
        ]
      },
      {
        title: "Credit Card Limit Increase",
        content: "Offers to upgrade your card limit instantly.",
        points: [
          "Technique: Asking for OTP to 'authorize' the limit increase.",
          "Reality: The OTP is actually authorizing a transaction to their wallet.",
          "Rule: Read the OTP SMS message carefully. It always states the purpose (e.g., 'Payment of ₹50,000')."
        ]
      }
    ]
  },
  DIGITAL: {
    title: "Deepfakes & AI Threats",
    description: "Synthetic media and identity theft.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    icon: <Smartphone size={18} />,
    modules: [
      {
        title: "AI Voice Cloning",
        content: "Cloning a loved one's voice to ask for money.",
        points: [
          "Scenario: A call from an unknown number sounding exactly like your child/parent crying about an accident.",
          "Defense: Establish a 'Family Safe Word' offline. Ask the caller for it.",
          "Check: Hang up and call your relative's known number."
        ]
      },
      {
        title: "Video Call Face Swaps",
        content: "Real-time deepfakes in video calls.",
        points: [
          "Scenario: Your 'Boss' video calls asking for an urgent wire transfer.",
          "Detection: Ask them to turn their head side-to-side (AI masks often glitch at angles).",
          "Action: Call them back on a regular cell line to verify."
        ]
      }
    ]
  },
  PREVENTION: {
    title: "Prevention Toolkit",
    description: "Daily habits to stay bulletproof.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    icon: <ShieldCheck size={18} />,
    modules: [
      {
        title: "Device Hygiene",
        content: "Hardening your phone against attacks.",
        points: [
          "App Permissions: Check which apps have 'Accessibility' access. Revoke it for everything except essential tools.",
          "Screen Sharing: Never enable screen sharing (Zoom/AnyDesk) while your banking app is open.",
          "Updates: Keep your OS updated to patch security holes."
        ]
      },
      {
        title: "The Golden Hour",
        content: "What to do if you get scammed.",
        points: [
          "Minute 0: Disconnect internet (Airplane Mode) if malware is suspected.",
          "Minute 5: Call 1930 (Cyber Crime Helpline) to freeze the transaction.",
          "Minute 10: Call your bank to block cards.",
          "Hour 1: File a report at cybercrime.gov.in."
        ]
      }
    ]
  }
};

interface TipsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'EMERGENCY' | 'LEARN';
}

export const TipsModal: React.FC<TipsModalProps> = ({ isOpen, onClose, defaultTab = 'EMERGENCY' }) => {
  const [activeTab, setActiveTab] = useState<'EMERGENCY' | 'LEARN'>(defaultTab);
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof THREAT_LIBRARY | null>(null);
  const [expandedModule, setExpandedModule] = useState<number | null>(null);

  React.useEffect(() => {
    if (isOpen) setActiveTab(defaultTab);
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg h-[85vh] bg-[#121826] rounded-3xl border border-white/10 shadow-2xl flex flex-col overflow-hidden relative">
        
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#0A101A]">
           <div className="flex gap-2">
              <button 
                onClick={() => setActiveTab('EMERGENCY')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'EMERGENCY' ? 'bg-danger text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-slate-800 text-slate-400'}`}
              >
                EMERGENCY
              </button>
              <button 
                onClick={() => { setActiveTab('LEARN'); setSelectedCategory(null); }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'LEARN' ? 'bg-trust-600 text-white shadow-[0_0_15px_rgba(26,58,107,0.4)]' : 'bg-slate-800 text-slate-400'}`}
              >
                KNOWLEDGE BASE
              </button>
           </div>
           <button onClick={onClose} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-400">
              <X size={18} />
           </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 relative">
           
           {/* EMERGENCY TAB */}
           {activeTab === 'EMERGENCY' && (
             <div className="space-y-6 animate-in slide-in-from-right duration-300">
                <div className="text-center py-4">
                   <div className="w-20 h-20 bg-danger/20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-danger animate-pulse">
                      <Siren size={40} className="text-danger" />
                   </div>
                   <h2 className="text-2xl font-black text-white">PANIC MODE</h2>
                   <p className="text-slate-400 text-sm mt-1">If you suspect you've just been scammed, act now.</p>
                </div>

                <GlassCard className="border-l-4 border-l-danger bg-danger/5">
                   <h3 className="text-sm font-bold text-danger mb-3 flex items-center gap-2">
                      <WifiOff size={16} /> 1. STOP THE BLEEDING
                   </h3>
                   <ul className="space-y-3">
                      <li className="flex items-start gap-3">
                         <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white shrink-0 border border-white/10">1</div>
                         <p className="text-xs text-slate-300"><strong>Turn on Airplane Mode</strong> immediately to cut off remote access tools (AnyDesk/TeamViewer).</p>
                      </li>
                      <li className="flex items-start gap-3">
                         <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white shrink-0 border border-white/10">2</div>
                         <p className="text-xs text-slate-300"><strong>Uninstall</strong> any recent apps you were asked to download.</p>
                      </li>
                   </ul>
                </GlassCard>

                <div className="grid grid-cols-2 gap-3">
                   <button className="p-4 bg-slate-800 rounded-xl border border-white/10 flex flex-col items-center justify-center gap-2 hover:bg-slate-700 active:scale-95 transition-all group">
                      <Phone size={24} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                      <span className="text-sm font-bold text-white">Call 1930</span>
                      <span className="text-[10px] text-slate-500">Cyber Crime Helpline</span>
                   </button>
                   <button className="p-4 bg-slate-800 rounded-xl border border-white/10 flex flex-col items-center justify-center gap-2 hover:bg-slate-700 active:scale-95 transition-all group">
                      <Ban size={24} className="text-amber-400 group-hover:scale-110 transition-transform" />
                      <span className="text-sm font-bold text-white">Block Cards</span>
                      <span className="text-[10px] text-slate-500">Call Your Bank</span>
                   </button>
                </div>

                <GlassCard>
                   <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                      <FileText size={16} className="text-trust-400" /> Evidence Collection
                   </h3>
                   <p className="text-xs text-slate-400 mb-3">Before you wipe your phone, save evidence for the police report.</p>
                   <div className="flex gap-2">
                      <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300">Screenshots</span>
                      <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300">Transaction IDs</span>
                      <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300">Phone Numbers</span>
                   </div>
                </GlassCard>
             </div>
           )}

           {/* LEARN TAB - CATEGORIES */}
           {activeTab === 'LEARN' && !selectedCategory && (
             <div className="space-y-4 animate-in slide-in-from-right duration-300">
                <div className="mb-6">
                   <h2 className="text-xl font-bold text-white">Threat Library</h2>
                   <p className="text-xs text-slate-400">Master the methods used by attackers.</p>
                </div>
                
                {Object.entries(THREAT_LIBRARY).map(([key, data]) => (
                   <GlassCard 
                     key={key} 
                     onClick={() => setSelectedCategory(key as keyof typeof THREAT_LIBRARY)}
                     className="flex items-center gap-4 p-4 cursor-pointer hover:bg-white/5 active:scale-[0.98] transition-all group"
                   >
                      <div className={`w-12 h-12 rounded-xl ${data.bg} flex items-center justify-center ${data.color} shrink-0`}>
                         {data.icon}
                      </div>
                      <div className="flex-1">
                         <h3 className="font-bold text-slate-200 text-sm">{data.title}</h3>
                         <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{data.description}</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-600 group-hover:text-white" />
                   </GlassCard>
                ))}
             </div>
           )}

           {/* LEARN TAB - DETAIL VIEW */}
           {activeTab === 'LEARN' && selectedCategory && (
             <div className="space-y-4 animate-in slide-in-from-right duration-300">
                <button 
                  onClick={() => { setSelectedCategory(null); setExpandedModule(null); }}
                  className="flex items-center text-xs font-bold text-slate-400 hover:text-white mb-4"
                >
                   <ArrowLeft size={14} className="mr-1" /> Back to Library
                </button>

                <div className="flex items-center gap-3 mb-6">
                   <div className={`p-2 rounded-lg ${THREAT_LIBRARY[selectedCategory].bg} ${THREAT_LIBRARY[selectedCategory].color}`}>
                      {THREAT_LIBRARY[selectedCategory].icon}
                   </div>
                   <h2 className="text-xl font-bold text-white">{THREAT_LIBRARY[selectedCategory].title}</h2>
                </div>

                <div className="space-y-3">
                   {THREAT_LIBRARY[selectedCategory].modules.map((mod, idx) => (
                      <GlassCard 
                        key={idx}
                        onClick={() => setExpandedModule(expandedModule === idx ? null : idx)}
                        className={`cursor-pointer transition-all duration-300 overflow-hidden ${expandedModule === idx ? 'border-trust-500/50 bg-trust-900/10' : ''}`}
                      >
                         <div className="flex justify-between items-center">
                            <h3 className="text-sm font-bold text-slate-200">{mod.title}</h3>
                            <ChevronRight size={16} className={`text-slate-500 transition-transform ${expandedModule === idx ? 'rotate-90' : ''}`} />
                         </div>
                         
                         {expandedModule === idx && (
                            <div className="mt-3 pt-3 border-t border-white/5 animate-in fade-in">
                               <p className="text-xs text-slate-400 mb-3 italic">"{mod.content}"</p>
                               <div className="space-y-2">
                                  {mod.points.map((point, pIdx) => (
                                     <div key={pIdx} className="flex gap-2">
                                        <div className="mt-1.5 w-1 h-1 rounded-full bg-trust-400 shrink-0" />
                                        <p className="text-xs text-slate-300 leading-relaxed">{point}</p>
                                     </div>
                                  ))}
                               </div>
                            </div>
                         )}
                      </GlassCard>
                   ))}
                </div>
             </div>
           )}

        </div>
      </div>
    </div>
  );
};

export const TipsHeroCard = ({ onClick }: { onClick: () => void }) => {
  return (
    <div 
      onClick={onClick}
      className="relative w-full h-32 rounded-2xl overflow-hidden cursor-pointer group mb-6 shadow-xl"
    >
       {/* Background Image/Gradient */}
       <div className="absolute inset-0 bg-gradient-to-r from-slate-900 to-slate-800" />
       <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
       
       {/* Decorative Elements */}
       <div className="absolute right-0 bottom-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl transform translate-x-10 translate-y-10" />
       <div className="absolute top-4 right-4 animate-pulse">
          <ShieldAlert className="text-amber-500 opacity-20" size={64} />
       </div>

       <div className="absolute inset-0 p-5 flex flex-col justify-center z-10">
          <div className="flex items-center gap-2 mb-1">
             <span className="px-2 py-0.5 bg-amber-500/20 border border-amber-500/30 rounded text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                Emergency Guide
             </span>
          </div>
          <h3 className="text-lg font-bold text-white leading-tight">Scam Prevention & <br/> First Response</h3>
          <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-300 group-hover:text-white transition-colors">
             <span>Learn actions to take immediately</span>
             <ArrowLeft size={14} className="rotate-180" />
          </div>
       </div>
    </div>
  );
};

export const TipsFab = ({ onClick }: { onClick: () => void }) => {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-24 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-tr from-danger to-rose-500 shadow-[0_4px_20px_rgba(225,29,72,0.4)] flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all duration-300 animate-in zoom-in slide-in-from-bottom-4"
      aria-label="Emergency Tips"
    >
      <Siren size={24} className="animate-pulse" />
      <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping" />
      <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#121826]" />
    </button>
  );
};
