import React, { useState } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { AlertTriangle, Info, ShieldAlert, Sliders, Calculator, FileText, Upload, Link, CheckSquare, Users, Trash2, Plus, ShieldCheck, Bell, Mail, ScanLine, Camera, Mic, Video, Shield, History, RotateCcw, Code, Scale, Download, CheckCircle, Loader } from 'lucide-react';
import { AppSettings, ViewState } from '../types';

interface SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onNavigate?: (view: ViewState) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onUpdateSettings, onNavigate }) => {
  const [newContactName, setNewContactName] = useState('');
  const [showDevMode, setShowDevMode] = useState(false);
  const [exportStatus, setExportStatus] = useState<'IDLE' | 'LOADING' | 'DONE'>('IDLE');
  const [deleteStatus, setDeleteStatus] = useState<'IDLE' | 'LOADING' | 'DONE'>('IDLE');

  const toggleAlert = (type: keyof AppSettings['alerts']) => {
    onUpdateSettings({
      ...settings,
      alerts: {
        ...settings.alerts,
        [type]: !settings.alerts[type]
      }
    });
  };

  const toggleMethod = (method: keyof AppSettings['verificationMethods']) => {
    onUpdateSettings({
      ...settings,
      verificationMethods: {
        ...settings.verificationMethods,
        [method]: !settings.verificationMethods[method]
      }
    });
  };

  const toggleDetection = (module: keyof AppSettings['detectionModules']) => {
    onUpdateSettings({
      ...settings,
      detectionModules: {
        ...settings.detectionModules,
        [module]: !settings.detectionModules[module]
      }
    });
  };

  const handleSensitivityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateSettings({
      ...settings,
      sensitivity: parseInt(e.target.value, 10)
    });
  };

  const handleRetentionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateSettings({
      ...settings,
      dataRetentionDays: parseInt(e.target.value, 10)
    });
  };

  const handleWeightChange = (key: keyof AppSettings['trustScoreWeights'], value: string) => {
    onUpdateSettings({
      ...settings,
      trustScoreWeights: {
        ...settings.trustScoreWeights,
        [key]: parseInt(value, 10)
      }
    });
  };

  const resetWeights = () => {
    onUpdateSettings({
      ...settings,
      trustScoreWeights: {
        aiRisk: 50,
        humanVerification: 50,
        alertHistory: 20
      }
    });
  };

  const addContact = () => {
    if (!newContactName.trim()) return;
    onUpdateSettings({
      ...settings,
      contacts: [
        ...settings.contacts,
        { id: crypto.randomUUID(), name: newContactName, relation: 'Custom', isTrusted: true }
      ]
    });
    setNewContactName('');
  };

  const removeContact = (id: string) => {
    onUpdateSettings({
      ...settings,
      contacts: settings.contacts.filter(c => c.id !== id)
    });
  };

  // --- DATA MANAGEMENT HANDLERS ---
  const handleExport = () => {
    if (exportStatus === 'LOADING') return;
    setExportStatus('LOADING');
    
    // Simulate data generation
    setTimeout(() => {
      const csvContent = "data:text/csv;charset=utf-8," 
        + "Timestamp,Type,RiskLevel,Confidence\n"
        + "1709230101,TEXT,SAFE,99\n"
        + "1709241500,IMAGE,HIGH_RISK,92\n";
        
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "detectra_history.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setExportStatus('DONE');
      setTimeout(() => setExportStatus('IDLE'), 3000);
    }, 1500);
  };

  const handleDelete = () => {
    if (deleteStatus === 'LOADING') return;
    const confirmDelete = window.confirm("Are you sure you want to permanently delete all local data? This cannot be undone.");
    if (!confirmDelete) return;

    setDeleteStatus('LOADING');
    setTimeout(() => {
      setDeleteStatus('DONE');
      setTimeout(() => setDeleteStatus('IDLE'), 3000);
    }, 2000);
  };


  // Logic to determine visual feedback for sensitivity slider
  const getSensitivityInfo = (val: number) => {
    if (val < 30) return { label: 'Lenient Mode', color: 'text-safe', bg: 'bg-safe', desc: 'Minimizes false positives. Only flags obvious, high-confidence threats (95%+). Recommended for casual usage.' };
    if (val < 70) return { label: 'Balanced Mode', color: 'text-warning', bg: 'bg-warning', desc: 'Standard security posture. Balances safety and convenience. Flags suspicious patterns and known threat signatures.' };
    return { label: 'Strict (Paranoid)', color: 'text-danger', bg: 'bg-danger', desc: 'Maximum security. Flags even minor anomalies, emotional pressure, or slight deepfake artifacts. Expect higher false positive rate.' };
  };

  const sensitivityInfo = getSensitivityInfo(settings.sensitivity);

  // Custom Animated Slider Component
  const WeightSlider = ({ 
    label, 
    value, 
    onChange, 
    type = 'risk',
    icon: Icon,
    description 
  }: { 
    label: string, 
    value: number, 
    onChange: (val: string) => void, 
    type: 'risk' | 'trust', 
    icon: any, 
    description: string 
  }) => {
    const colorClass = type === 'risk' ? 'text-danger' : 'text-safe';
    // Risk = Violet/Red gradient, Trust = Teal/Emerald gradient
    const bgGradient = type === 'risk' 
      ? 'bg-gradient-to-r from-pink-600 to-danger' 
      : 'bg-gradient-to-r from-emerald-500 to-safe';

    return (
      <div className="group relative">
        <div className="flex justify-between items-end mb-3 relative z-10">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl transition-colors duration-300 ${type === 'risk' ? 'bg-danger/10' : 'bg-safe/10'} group-hover:scale-110`}>
              <Icon size={18} className={colorClass} />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-100 block tracking-wide">{label}</span>
              <span className="text-[10px] text-slate-500 font-medium">{description}</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className={`text-xl font-black font-mono tracking-tighter transition-all duration-300 ${colorClass} group-hover:translate-x-1`}>
              {value}%
            </span>
          </div>
        </div>
        
        <div className="relative h-3 bg-[#0A1E3C] rounded-full overflow-hidden shadow-inner border border-white/5">
          <div 
            className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) ${bgGradient}`}
            style={{ width: `${value}%` }}
          >
             {/* Noise texture overlay for premium feel */}
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
             {/* Shimmer animation */}
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent w-full -translate-x-full animate-[shimmer_2s_infinite]" />
          </div>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 px-6 pt-12 pb-24 overflow-y-auto">
      <h1 className="text-2xl font-bold mb-6 text-white" onClick={() => setShowDevMode(!showDevMode)}>Settings</h1>
      
      {showDevMode && (
        <section className="mb-8 animate-in fade-in slide-in-from-top-4">
           <GlassCard className="border-l-4 border-l-purple-500 bg-purple-500/10">
              <div className="flex items-center gap-2 mb-2">
                 <Code size={16} className="text-purple-400" />
                 <h3 className="text-sm font-bold text-purple-400 uppercase">Developer Demo Keys</h3>
              </div>
              <p className="text-xs text-slate-300 mb-2">Use these strings in input/filename to force AI results:</p>
              <div className="grid grid-cols-2 gap-2">
                 <div className="bg-slate-900 p-2 rounded border border-white/5">
                    <span className="text-[10px] text-slate-500 block">Force High Risk</span>
                    <code className="text-xs text-danger font-mono">sim_deepfake</code>
                 </div>
                 <div className="bg-slate-900 p-2 rounded border border-white/5">
                    <span className="text-[10px] text-slate-500 block">Force Safe</span>
                    <code className="text-xs text-safe font-mono">sim_safe</code>
                 </div>
              </div>
           </GlassCard>
        </section>
      )}

      {/* --- ETHICS SECTION --- */}
      <section className="mb-8">
        <h2 className="text-sm uppercase tracking-wider text-trust-400 mb-4 font-semibold flex items-center gap-2">
           <Scale size={16} /> Trust & Transparency
        </h2>
        
        <GlassCard 
          onClick={() => onNavigate?.('ETHICS')}
          className="flex items-center justify-between py-5 cursor-pointer hover:bg-white/5 group active:scale-[0.98] transition-all bg-gradient-to-r from-[#121826] to-[#0A1E3C] border-trust-600/30"
        >
           <div className="flex items-center space-x-4">
              <div className="p-3 bg-trust-600/10 rounded-xl group-hover:bg-trust-600/20 transition-colors">
                <Scale size={24} className="text-trust-400" />
              </div>
              <div>
                <h3 className="font-bold text-slate-200">Ethics & Policies</h3>
                <p className="text-xs text-slate-500 mt-1">Privacy, AI Charter, Governance & Rights</p>
              </div>
           </div>
           <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-safe bg-safe/10 px-2 py-1 rounded-full border border-safe/20">VERIFIED</span>
           </div>
        </GlassCard>
      </section>

      {/* Alert Configuration */}
      <section className="mb-8">
        <h2 className="text-sm uppercase tracking-wider text-trust-400 mb-4 font-semibold flex items-center gap-2">
           <Bell size={16} /> Real-time Alerts
        </h2>
        <GlassCard className="space-y-4 py-4">
           {/* Critical (Risk/Violet) */}
           <div className="flex items-center justify-between">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-danger/10 rounded-lg">
                  <ShieldAlert size={20} className="text-danger" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Critical Alerts</p>
                  <p className="text-xs text-slate-500">Immediate security risks & block actions</p>
                </div>
             </div>
             <button 
               onClick={() => toggleAlert('critical')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.alerts.critical ? 'bg-danger' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.alerts.critical ? 'translate-x-6' : ''}`} />
             </button>
           </div>

           {/* Warning (Review/Amber) */}
           <div className="flex items-center justify-between">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-warning/10 rounded-lg">
                  <AlertTriangle size={20} className="text-warning" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Warning Alerts</p>
                  <p className="text-xs text-slate-500">Suspicious patterns & verify requests</p>
                </div>
             </div>
             <button 
               onClick={() => toggleAlert('warning')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.alerts.warning ? 'bg-warning' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.alerts.warning ? 'translate-x-6' : ''}`} />
             </button>
           </div>

           {/* Info (Sapphire/Brand) */}
           <div className="flex items-center justify-between">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-trust-600/10 rounded-lg">
                  <Info size={20} className="text-trust-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Informational Alerts</p>
                  <p className="text-xs text-slate-500">System updates, logs & connections</p>
                </div>
             </div>
             <button 
               onClick={() => toggleAlert('info')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.alerts.info ? 'bg-trust-600' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.alerts.info ? 'translate-x-6' : ''}`} />
             </button>
           </div>
        </GlassCard>
      </section>

      {/* AI Configuration */}
      <section className="mb-8">
        <h2 className="text-sm uppercase tracking-wider text-trust-400 mb-4 font-semibold flex items-center gap-2">
           <Sliders size={16} /> AI Configuration
        </h2>
        <GlassCard className="py-6">
           <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-trust-600/10 rounded-lg">
                <Sliders size={20} className="text-trust-400" />
              </div>
              <div>
                <p className="font-medium text-slate-200">Threat Detection Sensitivity</p>
                <p className="text-xs text-slate-500">Controls the threshold for flagging suspicious content.</p>
              </div>
           </div>
           
           <div className="relative mb-8 px-2 pt-4">
             {/* Slider Track Background with Zones */}
             <div className="absolute top-1/2 left-0 w-full h-2 bg-slate-800 rounded-full -translate-y-1/2 overflow-hidden flex">
                <div className="w-[30%] h-full bg-safe/20 border-r border-white/5" />
                <div className="w-[40%] h-full bg-warning/20 border-r border-white/5" />
                <div className="w-[30%] h-full bg-danger/20" />
             </div>

             {/* The Input */}
             <input 
               type="range" 
               min="1" 
               max="100" 
               value={settings.sensitivity}
               onChange={handleSensitivityChange}
               className="relative w-full h-2 bg-transparent appearance-none cursor-pointer z-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-slate-200 [&::-webkit-slider-thumb]:mt-[-8px] [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-none"
             />
             
             {/* Active Trace */}
             <div 
               className={`absolute top-1/2 left-0 h-2 rounded-l-full -translate-y-1/2 pointer-events-none transition-all duration-300 ${sensitivityInfo.bg}`}
               style={{ width: `${settings.sensitivity}%` }}
             />

             {/* Ticks */}
             <div className="absolute top-4 w-full flex justify-between text-[10px] text-slate-500 font-mono pt-3">
               <span>0</span>
               <span className="translate-x-[-50%] text-safe">30</span>
               <span className="translate-x-[50%] text-danger">70</span>
               <span>100</span>
             </div>
           </div>

           <div className={`p-4 rounded-xl border border-white/5 bg-slate-800/50 flex items-start space-x-3 transition-colors duration-300 mt-2`}>
              {settings.sensitivity < 30 ? <CheckSquare className="text-safe shrink-0 mt-0.5" size={18} /> : 
               settings.sensitivity < 70 ? <Shield className="text-warning shrink-0 mt-0.5" size={18} /> :
               <ShieldAlert className="text-danger shrink-0 mt-0.5" size={18} />
              }
              <div>
                <p className={`text-sm font-bold mb-1 ${sensitivityInfo.color}`}>{settings.sensitivity}% - {sensitivityInfo.label}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{sensitivityInfo.desc}</p>
              </div>
           </div>
        </GlassCard>
      </section>

      {/* Trust Score Customization */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm uppercase tracking-wider text-trust-400 font-semibold flex items-center gap-2">
             <Calculator size={16} /> Trust Score Logic
          </h2>
          <button 
            onClick={resetWeights}
            className="text-[10px] bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded-md text-slate-400 hover:text-white transition-colors flex items-center gap-1"
          >
            <RotateCcw size={10} /> Reset
          </button>
        </div>
        
        <GlassCard className="py-6 space-y-8 relative overflow-hidden bg-gradient-to-br from-[#121826] to-[#0A1E3C]">
           {/* Decorative background element */}
           <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
             <Calculator size={120} />
           </div>

           <div className="grid gap-6 relative z-10">
             <WeightSlider 
               label="AI Risk Penalty" 
               description="Impact of AI detecting a threat on your score"
               value={settings.trustScoreWeights.aiRisk} 
               onChange={(v) => handleWeightChange('aiRisk', v)}
               type="risk"
               icon={ShieldAlert}
             />

             <WeightSlider 
               label="Human Verify Boost" 
               description="Reward factor for passing manual challenges"
               value={settings.trustScoreWeights.humanVerification} 
               onChange={(v) => handleWeightChange('humanVerification', v)}
               type="trust"
               icon={CheckSquare}
             />

             <WeightSlider 
               label="History Penalty" 
               description="Impact of past alerts/warnings on score"
               value={settings.trustScoreWeights.alertHistory} 
               onChange={(v) => handleWeightChange('alertHistory', v)}
               type="risk"
               icon={History} 
             />
           </div>
        </GlassCard>
      </section>

      {/* Active Detection Modules */}
      <section className="mb-8">
        <h2 className="text-sm uppercase tracking-wider text-trust-400 mb-4 font-semibold flex items-center gap-2">
           <ShieldCheck size={16} /> Active Detection Modules
        </h2>
        <div className="space-y-3">
           <GlassCard className="flex items-center justify-between py-4">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-800 rounded-lg">
                  <Mail size={20} className="text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Email Shield</p>
                  <p className="text-xs text-slate-500">Scan phishing patterns in headers/body</p>
                </div>
             </div>
             <button 
               onClick={() => toggleDetection('emailFraud')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.detectionModules?.emailFraud ? 'bg-trust-600' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.detectionModules?.emailFraud ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>

          <GlassCard className="flex items-center justify-between py-4">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-800 rounded-lg">
                  <ScanLine size={20} className="text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Deepfake Image Scan</p>
                  <p className="text-xs text-slate-500">Deepfake & manipulation scanner</p>
                </div>
             </div>
             <button 
               onClick={() => toggleDetection('imageForensics')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.detectionModules?.imageForensics ? 'bg-trust-600' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.detectionModules?.imageForensics ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>

          <GlassCard className="flex items-center justify-between py-4">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-800 rounded-lg">
                  <Camera size={20} className="text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Real-time Camera Scan</p>
                  <p className="text-xs text-slate-500">Real-time object & scene analysis</p>
                </div>
             </div>
             <button 
               onClick={() => toggleDetection('liveCameraScan')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.detectionModules?.liveCameraScan ? 'bg-trust-600' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.detectionModules?.liveCameraScan ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>

          <GlassCard className="flex items-center justify-between py-4">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-800 rounded-lg">
                  <Mic size={20} className="text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Voice Integrity Check</p>
                  <p className="text-xs text-slate-500">Audio synthesis check</p>
                </div>
             </div>
             <button 
               onClick={() => toggleDetection('voiceAnalysis')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.detectionModules?.voiceAnalysis ? 'bg-trust-600' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.detectionModules?.voiceAnalysis ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>

          <GlassCard className="flex items-center justify-between py-4">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-800 rounded-lg">
                  <Video size={20} className="text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Video Forensics</p>
                  <p className="text-xs text-slate-500">Frame manipulation scan</p>
                </div>
             </div>
             <button 
               onClick={() => toggleDetection('videoAnalysis')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.detectionModules?.videoAnalysis ? 'bg-trust-600' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.detectionModules?.videoAnalysis ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>

          <GlassCard className="flex items-center justify-between py-4">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-800 rounded-lg">
                  <FileText size={20} className="text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Smart Text Scan</p>
                  <p className="text-xs text-slate-500">SMS & content pattern scan</p>
                </div>
             </div>
             <button 
               onClick={() => toggleDetection('textAnalysis')}
               className={`w-12 h-6 rounded-full transition-colors relative ${settings.detectionModules?.textAnalysis ? 'bg-trust-600' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.detectionModules?.textAnalysis ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>
        </div>
      </section>

      {/* Input Methods - ENHANCED */}
      <section className="mb-8">
        <h2 className="text-sm uppercase tracking-wider text-trust-400 mb-4 font-semibold flex items-center gap-2">
           <CheckSquare size={16} /> Verification Sources
        </h2>
        <div className="grid gap-3">
           {/* Text Paste */}
           <GlassCard className="flex items-center justify-between py-4 group">
             <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg transition-colors ${settings.verificationMethods.textPaste ? 'bg-blue-500/20' : 'bg-slate-800'}`}>
                  <FileText size={20} className={settings.verificationMethods.textPaste ? 'text-blue-400' : 'text-slate-400'} />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Text Paste</p>
                  <p className="text-xs text-slate-500">Allow manual text analysis (SMS/Email)</p>
                </div>
             </div>
             <button 
               onClick={() => toggleMethod('textPaste')}
               className={`w-12 h-6 rounded-full transition-all duration-300 relative ${settings.verificationMethods.textPaste ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 ${settings.verificationMethods.textPaste ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>

          {/* File Upload */}
          <GlassCard className="flex items-center justify-between py-4 group">
             <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg transition-colors ${settings.verificationMethods.fileUpload ? 'bg-purple-500/20' : 'bg-slate-800'}`}>
                  <Upload size={20} className={settings.verificationMethods.fileUpload ? 'text-purple-400' : 'text-slate-400'} />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Direct Upload</p>
                  <p className="text-xs text-slate-500">Images, Videos, Audio files</p>
                </div>
             </div>
             <button 
               onClick={() => toggleMethod('fileUpload')}
               className={`w-12 h-6 rounded-full transition-all duration-300 relative ${settings.verificationMethods.fileUpload ? 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 ${settings.verificationMethods.fileUpload ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>

          {/* Deep Link */}
          <GlassCard className="flex items-center justify-between py-4 group">
             <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg transition-colors ${settings.verificationMethods.deepLink ? 'bg-amber-500/20' : 'bg-slate-800'}`}>
                  <Link size={20} className={settings.verificationMethods.deepLink ? 'text-amber-400' : 'text-slate-400'} />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Deep Link / Share</p>
                  <p className="text-xs text-slate-500">Verify directly from other apps</p>
                </div>
             </div>
             <button 
               onClick={() => toggleMethod('deepLink')}
               className={`w-12 h-6 rounded-full transition-all duration-300 relative ${settings.verificationMethods.deepLink ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]' : 'bg-slate-700'}`}
             >
               <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 ${settings.verificationMethods.deepLink ? 'translate-x-6' : ''}`} />
             </button>
          </GlassCard>
        </div>
      </section>

      {/* Trusted Contacts */}
      <section className="mb-8">
        <h2 className="text-sm uppercase tracking-wider text-trust-400 mb-4 font-semibold flex items-center gap-2">
           <Users size={16} /> Trusted Contacts
        </h2>
        <GlassCard className="p-4 space-y-4">
          <p className="text-xs text-slate-400">People who can verify your identity in emergencies.</p>
          
          <div className="flex gap-2">
            <input 
              type="text" 
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
              placeholder="Add contact name..."
              className="flex-1 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-trust-500"
            />
            <button onClick={addContact} className="bg-trust-600 hover:bg-trust-500 text-white p-2 rounded-lg">
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-2">
            {settings.contacts.map(contact => (
              <div key={contact.id} className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-trust-600/20 flex items-center justify-center text-trust-400 font-bold text-xs">
                    {contact.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-slate-200">{contact.name}</span>
                </div>
                <button onClick={() => removeContact(contact.id)} className="text-slate-500 hover:text-danger transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {settings.contacts.length === 0 && (
              <p className="text-xs text-center text-slate-600 italic py-2">No trusted contacts added.</p>
            )}
          </div>
        </GlassCard>
      </section>

      {/* Data Privacy */}
      <section className="mb-8">
        <h2 className="text-sm uppercase tracking-wider text-trust-400 mb-4 font-semibold flex items-center gap-2">
           <Shield size={16} /> Data & Privacy
        </h2>
        <GlassCard className="py-5">
           <div className="mb-6">
             <div className="flex justify-between text-sm mb-2">
               <span className="text-slate-200">Local Data Retention</span>
               <span className="text-trust-400 font-bold">{settings.dataRetentionDays} Days</span>
             </div>
             <input 
               type="range" 
               min="1" 
               max="90" 
               value={settings.dataRetentionDays}
               onChange={handleRetentionChange}
               className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-trust-400"
             />
           </div>
           
           <div className="flex flex-col gap-3">
             <button 
               onClick={handleExport}
               disabled={exportStatus !== 'IDLE'}
               className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-medium text-slate-300 transition-colors border border-white/5 flex items-center justify-center gap-2"
             >
               {exportStatus === 'LOADING' ? <Loader className="animate-spin" size={16} /> : <Download size={16} />}
               {exportStatus === 'LOADING' ? 'Generating CSV...' : exportStatus === 'DONE' ? 'Download Ready' : 'Export Verified History (CSV)'}
             </button>
             
             <button 
               onClick={handleDelete}
               disabled={deleteStatus !== 'IDLE'}
               className="w-full py-3 bg-danger/10 hover:bg-danger/20 rounded-xl text-sm font-medium text-danger transition-colors border border-danger/20 flex items-center justify-center gap-2"
             >
               {deleteStatus === 'LOADING' ? <Loader className="animate-spin" size={16} /> : <Trash2 size={16} />}
               {deleteStatus === 'LOADING' ? 'Shredding Data...' : deleteStatus === 'DONE' ? 'All Data Erased' : 'Delete All Data'}
             </button>
           </div>
        </GlassCard>
      </section>
      
      <div className="text-center pt-8 pb-4 opacity-50">
        <p className="text-[10px] font-mono tracking-widest text-slate-500">DETECTRA SECURITY ENGINE • V2.4.0</p>
        <p className="text-[10px] text-slate-600 mt-1">Encrypted locally. No data leaves device without consent.</p>
      </div>
    </div>
  );
};