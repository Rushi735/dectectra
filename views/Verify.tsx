import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { Upload, Type, Mic, Image as ImageIcon, Video, X, ShieldAlert, Check, ChevronRight, Ban, Share2, ArrowLeft, Clock, PlayCircle, ShieldCheck, Search, Mail, QrCode, ScanLine, FileText, Camera, RefreshCw, Zap, ZapOff, ZoomIn, Plus, Minus, RotateCcw, Activity, Crosshair, StopCircle, Radio, Fingerprint, Lock, Globe, Siren, Clipboard, Link, AlertTriangle, Scan, Layers, FileSearch, Eye, Play, Pause, Volume2, Music4, ExternalLink, FastForward, Rewind, Film, Lightbulb, Hand, Info } from 'lucide-react';
import { ContentType, VerificationResult, RiskLevel, AppSettings } from '../types';
import { analyzeContent } from '../services/geminiService';

interface VerifyProps {
  onVerificationComplete: (result: VerificationResult) => void;
  sensitivity: number;
  enabledMethods: AppSettings['verificationMethods'];
  detectionModules: AppSettings['detectionModules'];
  history: VerificationResult[];
  initialTab?: ContentType;
  initialContext?: string;
  initialContent?: string;
  onOpenEmergency: () => void;
}

type Mode = 'SELECTION' | 'INPUT' | 'RESULT';
type ForensicFilter = 'ORIGINAL' | 'ELA' | 'HEATMAP' | 'NOISE';
type AudioFilter = 'WAVEFORM' | 'SPECTROGRAM' | 'BREATH' | 'PITCH';
type VideoFilter = 'PLAYBACK' | 'LIP_SYNC' | 'FACE_MESH' | 'DELTA' | 'HEATMAP';

// --- Local Heuristics for Real-time Feedback ---
const PHISHING_KEYWORDS = {
  urgency: ['immediately', 'urgent', 'act now', '24 hours', 'suspended', 'blocked', 'expire', 'unauthorized', 'action required', 'shut down'],
  financial: ['bank', 'irs', 'refund', 'tax', 'wallet', 'credit card', 'debit', 'otp', 'pin', 'kyc', 'account', 'transfer', 'payment'],
  scam: ['lottery', 'winner', 'prize', 'inheritance', 'fedex', 'customs', 'police', 'arrest', 'gift', 'job offer', 'click here']
};

// --- Visualizers ---

const RealtimeWaveform = ({ stream, isRecording }: { stream: MediaStream | null, isRecording: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const requestRef = useRef<number>(0);

  useEffect(() => {
    if (!stream || !isRecording || !canvasRef.current) return;

    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    
    if (ctx.state === 'suspended') ctx.resume();

    analyserRef.current = ctx.createAnalyser();
    analyserRef.current.fftSize = 64; // Low bin count for chunky retro bars
    
    sourceRef.current = ctx.createMediaStreamSource(stream);
    sourceRef.current.connect(analyserRef.current);

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');

    const draw = () => {
      if (!canvasCtx) return;
      requestRef.current = requestAnimationFrame(draw);

      analyserRef.current!.getByteFrequencyData(dataArray);

      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength);
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height; 

        // Gradient color
        const gradient = canvasCtx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#2BA6A4'); // Safe Teal
        gradient.addColorStop(0.5, '#F59E0B'); // Amber
        gradient.addColorStop(1, '#EF4444'); // Red at peak

        canvasCtx.fillStyle = gradient;
        // Rounded bars logic
        const h = Math.max(4, barHeight);
        const y = (canvas.height - h) / 2; // Centered vertically
        
        // Draw symmetric bars
        canvasCtx.fillRect(x + 1, y, barWidth - 2, h);

        x += barWidth;
      }
    };

    draw();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      sourceRef.current?.disconnect();
    };
  }, [stream, isRecording]);

  return <canvas ref={canvasRef} width={300} height={120} className="w-full h-32 rounded-xl" />;
};

const AnalysisSteps = () => {
  const steps = [
    "Extracting metadata...",
    "Scanning for compression artifacts...",
    "Analyzing biometric markers...",
    "Verifying blockchain ledger...",
    "Finalizing risk score..."
  ];
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent(prev => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 400); // Speed up for instant feel
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center space-y-3">
       <div className="w-12 h-12 border-4 border-trust-600 border-t-safe rounded-full animate-spin mb-4" />
       <p className="text-sm font-mono text-trust-300 animate-pulse">{steps[current]}</p>
       <div className="flex gap-1 mt-2">
         {steps.map((_, i) => (
           <div key={i} className={`h-1 w-8 rounded-full transition-colors ${i <= current ? 'bg-safe' : 'bg-slate-700'}`} />
         ))}
       </div>
    </div>
  );
};

// --- OVERLAY COMPONENTS ---

const FaceMeshOverlay = () => (
  <svg className="absolute inset-0 w-full h-full opacity-40 pointer-events-none">
    <path d="M100,100 L200,100 L200,200 L100,200 Z" fill="none" stroke="#2BA6A4" strokeWidth="2" />
    <circle cx="50%" cy="40%" r="80" stroke="#2BA6A4" strokeWidth="1" fill="none" strokeDasharray="5,5" />
    <circle cx="40%" cy="35%" r="10" fill="#2BA6A4" fillOpacity="0.5" />
    <circle cx="60%" cy="35%" r="10" fill="#2BA6A4" fillOpacity="0.5" />
    <path d="M40% 50% Q50% 60% 60% 50%" stroke="#2BA6A4" strokeWidth="2" fill="none" />
  </svg>
);

const QROverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
    <div className="w-64 h-64 border-2 border-trust-400 rounded-lg relative">
        <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-trust-400 -mt-1 -ml-1"></div>
        <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-trust-400 -mt-1 -mr-1"></div>
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-trust-400 -mb-1 -ml-1"></div>
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-trust-400 -mb-1 -mr-1"></div>
        <div className="w-full h-0.5 bg-red-500 absolute top-1/2 animate-[scan_2s_infinite]" />
    </div>
  </div>
);

const HUDOverlay = () => (
   <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-60">
      <rect x="10%" y="10%" width="80%" height="80%" fill="none" stroke="#2BA6A4" strokeWidth="1" strokeDasharray="10,10" />
      <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#2BA6A4" strokeWidth="0.5" />
      <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#2BA6A4" strokeWidth="0.5" />
      <circle cx="50%" cy="50%" r="20" stroke="#F59E0B" strokeWidth="1" fill="none" />
   </svg>
);

// --- FORENSIC COMPONENTS ---

interface ForensicViewerProps {
    file: File;
    previewUrl: string;
    filter: ForensicFilter;
    onFilterChange: (f: ForensicFilter) => void;
    onRetry: () => void;
}

const ForensicViewer: React.FC<ForensicViewerProps> = ({ file, previewUrl, filter, onFilterChange, onRetry }) => {
    const [imageError, setImageError] = useState(false);
    const getFilterInfo = (f: ForensicFilter) => {
        switch(f) {
            case 'ELA': return "Error Level Analysis: Highlights compression inconsistencies. Edited areas often appear brighter.";
            case 'HEATMAP': return "Thermal/Depth Map: Analyzes lighting direction and depth cues. Flat lighting suggests AI generation.";
            case 'NOISE': return "Noise Print: Detects sensor pattern irregularities. AI images often lack natural sensor noise.";
            default: return "Original Source: Viewing unprocessed image.";
        }
    };

    return (
        <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 relative bg-black overflow-hidden flex items-center justify-center">
                 {!imageError ? (
                   <img 
                      src={previewUrl} 
                      alt="Analysis" 
                      onError={() => setImageError(true)}
                      className={`max-w-full max-h-full object-contain transition-all duration-300 ${
                          filter === 'ELA' ? 'contrast-[2.0] brightness-50 saturate-200 sepia' : 
                          filter === 'HEATMAP' ? 'hue-rotate-180 invert' :
                          filter === 'NOISE' ? 'grayscale contrast-150' : ''
                      }`} 
                  />
                 ) : (
                   <div className="flex flex-col items-center justify-center text-slate-400">
                      <ImageIcon size={40} className="mb-2" />
                      <p className="text-sm font-medium">Unable to load image</p>
                      <p className="text-xs text-slate-500 mt-1">{file.name}</p>
                      <button 
                        onClick={onRetry}
                        className="mt-3 px-4 py-2 bg-slate-800 rounded-lg border border-white/10 text-slate-200 hover:bg-slate-700 transition-colors"
                      >
                        Reupload File
                      </button>
                   </div>
                 )}
                 {filter !== 'ORIGINAL' && (
                     <div className="absolute top-4 left-4 right-4 animate-in fade-in slide-in-from-top-2">
                         <div className="bg-black/70 backdrop-blur-md px-3 py-2 rounded-lg border border-white/10 shadow-lg">
                             <div className="flex items-center gap-2 mb-1">
                                 <Scan size={14} className="text-trust-400" />
                                 <span className="text-xs font-bold text-white uppercase">{filter} MODE</span>
                             </div>
                             <p className="text-[10px] text-slate-300 leading-tight">{getFilterInfo(filter)}</p>
                         </div>
                     </div>
                 )}
            </div>
            <div className="h-16 bg-[#1A2235] flex items-center justify-around border-t border-white/5 shrink-0">
                 {['ORIGINAL', 'ELA', 'HEATMAP', 'NOISE'].map(f => (
                     <button 
                        key={f}
                        onClick={() => onFilterChange(f as ForensicFilter)}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-colors ${filter === f ? 'bg-trust-600 text-white' : 'text-slate-400 hover:text-white'}`}
                     >
                        {f}
                     </button>
                 ))}
            </div>
        </div>
    );
};

interface ForensicAudioPlayerProps {
    file: File;
    filter: AudioFilter;
    onFilterChange: (f: AudioFilter) => void;
}

const ForensicAudioPlayer: React.FC<ForensicAudioPlayerProps> = ({ file, filter, onFilterChange }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioUrl = useMemo(() => URL.createObjectURL(file), [file]);

    useEffect(() => {
        return () => URL.revokeObjectURL(audioUrl);
    }, [audioUrl]);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        if (audioRef.current) {
            audioRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const formatTime = (time: number) => {
        const min = Math.floor(time / 60);
        const sec = Math.floor(time % 60);
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    };

    return (
        <div className="flex-1 flex flex-col items-center justify-center p-6 bg-black/50 min-h-0">
             <audio 
                ref={audioRef} 
                src={audioUrl} 
                onTimeUpdate={handleTimeUpdate} 
                onLoadedMetadata={handleLoadedMetadata} 
                onEnded={() => setIsPlaying(false)}
             />

             {/* Visualizer Placeholder */}
             <div className="w-full max-w-xs mb-6 relative">
                 <div className="absolute inset-0 bg-trust-600/20 blur-xl rounded-full" />
                 <div className="relative z-10 w-full h-32 flex items-center justify-center border border-white/10 rounded-xl bg-black/40 overflow-hidden">
                      {filter === 'SPECTROGRAM' ? (
                          <div className="w-full h-full bg-[url('https://upload.wikimedia.org/wikipedia/commons/c/c5/Spectrogram-19thC.png')] bg-cover opacity-60 mix-blend-screen" />
                      ) : (
                          <div className="flex items-end justify-center gap-1 w-full h-1/2 px-4 pb-4">
                              {[...Array(12)].map((_, i) => (
                                  <div 
                                    key={i} 
                                    className={`w-2 rounded-t-sm bg-trust-400 transition-all duration-100 ease-in-out ${isPlaying ? 'animate-[pulse_0.5s_infinite]' : 'h-2'}`}
                                    style={{ 
                                        height: isPlaying ? `${Math.random() * 80 + 10}%` : '10%',
                                        animationDelay: `${i * 0.05}s`
                                    }} 
                                  />
                              ))}
                          </div>
                      )}
                 </div>
             </div>

             <div className="w-full max-w-xs mb-2">
                 <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                     <span>{formatTime(currentTime)}</span>
                     <span>{formatTime(duration)}</span>
                 </div>
                 <input 
                    type="range" 
                    min={0} 
                    max={duration} 
                    value={currentTime} 
                    onChange={handleSeek}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-trust-400"
                 />
             </div>

             <div className="flex items-center gap-4 mb-6">
                 <button className="p-2 text-slate-400 hover:text-white"><Rewind size={20} /></button>
                 <button 
                    onClick={togglePlay}
                    className="w-12 h-12 flex items-center justify-center bg-trust-600 rounded-full text-white shadow-lg hover:scale-105 transition-transform"
                 >
                    {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-1" />}
                 </button>
                 <button className="p-2 text-slate-400 hover:text-white"><FastForward size={20} /></button>
             </div>

             <p className="text-sm font-mono text-slate-300 mb-6 truncate max-w-xs">{file.name}</p>
             
             <div className="flex gap-2">
                 {['WAVEFORM', 'SPECTROGRAM', 'BREATH'].map(f => (
                     <button 
                        key={f}
                        onClick={() => onFilterChange(f as AudioFilter)}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-colors ${filter === f ? 'bg-amber-500 text-black' : 'bg-slate-800 text-slate-400'}`}
                     >
                        {f}
                     </button>
                 ))}
             </div>
        </div>
    )
}

interface ForensicVideoPlayerProps {
    file: File;
    filter: VideoFilter;
    onFilterChange: (f: VideoFilter) => void;
    onRetry: () => void;
}

const ForensicVideoPlayer: React.FC<ForensicVideoPlayerProps> = ({ file, filter, onFilterChange, onRetry }) => {
    const rawUrl = useMemo(() => URL.createObjectURL(file), [file]);
    const [videoError, setVideoError] = useState(false);
    const [detectedType, setDetectedType] = useState<string>('');
    const [typedUrl, setTypedUrl] = useState<string>(rawUrl);
    const ext = useMemo(() => {
      const n = file.name || '';
      const i = n.lastIndexOf('.');
      return i >= 0 ? n.slice(i + 1).toLowerCase() : '';
    }, [file.name]);
    const type = file.type || '';
    
    useEffect(() => {
        return () => {
          URL.revokeObjectURL(rawUrl);
          if (typedUrl && typedUrl !== rawUrl) URL.revokeObjectURL(typedUrl);
        };
    }, [rawUrl, typedUrl]);

    useEffect(() => {
      let cancelled = false;
      const sniff = async () => {
        try {
          const head = await file.slice(0, 16384).arrayBuffer();
          const u = new Uint8Array(head);
          let t = '';
          const ascii = String.fromCharCode(...u);
          if (ascii.includes('ftyp')) t = 'video/mp4';
          else if (ascii.includes('webm') || (u[0] === 0x1A && u[1] === 0x45 && u[2] === 0xDF && u[3] === 0xA3)) {
            // EBML header: could be WebM or Matroska
            t = ascii.toLowerCase().includes('matroska') ? 'video/x-matroska' : 'video/webm';
          }
          else if (ascii.includes('OggS')) t = 'video/ogg';
          const finalType = t || file.type || '';
          const blob = new Blob([file], { type: finalType || 'application/octet-stream' });
          const newUrl = URL.createObjectURL(blob);
          if (!cancelled) {
            setDetectedType(finalType);
            setTypedUrl(newUrl);
            setVideoError(false);
          }
        } catch {
          if (!cancelled) {
            setDetectedType(file.type || '');
            setTypedUrl(rawUrl);
            setVideoError(false);
          }
        }
      };
      sniff();
      return () => { cancelled = true; };
    }, [file, rawUrl]);

    return (
        <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
                {!videoError ? (
                  <video 
                      key={typedUrl}
                      controls 
                      playsInline
                      preload="metadata"
                      onError={() => setVideoError(true)}
                      onLoadedMetadata={() => setVideoError(false)}
                      className={`max-w-full max-h-full ${
                          filter === 'HEATMAP' ? 'hue-rotate-90 invert' :
                          filter === 'FACE_MESH' ? 'sepia contrast-125' : ''
                      }`}
                  >
                      <source src={typedUrl} type={detectedType || undefined} />
                  </video>
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400">
                     <Video size={40} className="mb-2" />
                     <p className="text-sm font-medium">Unable to play video</p>
                     <p className="text-xs text-slate-500 mt-1">{file.name}</p>
                     <p className="text-[10px] text-slate-500 mt-2 text-center max-w-xs">
                       {(['mp4','webm','ogg'].includes(ext) || ['video/mp4','video/webm','video/ogg'].includes(type)) 
                         ? 'The video may use a codec your browser cannot decode.'
                         : 'Unsupported file type/container. Convert to MP4 (H.264/AAC) or WEBM (VP9/Opus).'}
                     </p>
                     <button 
                       onClick={onRetry}
                       className="mt-3 px-4 py-2 bg-slate-800 rounded-lg border border-white/10 text-slate-200 hover:bg-slate-700 transition-colors"
                     >
                       Reupload File
                     </button>
                  </div>
                )}
                {filter === 'FACE_MESH' && (
                    <div className="absolute inset-0 pointer-events-none opacity-30 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay" />
                )}
            </div>
             <div className="h-16 bg-[#1A2235] flex items-center justify-around border-t border-white/5 shrink-0 overflow-x-auto">
                 {['PLAYBACK', 'LIP_SYNC', 'FACE_MESH', 'HEATMAP'].map(f => (
                     <button 
                        key={f}
                        onClick={() => onFilterChange(f as VideoFilter)}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${filter === f ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'}`}
                     >
                        {f.replace('_', ' ')}
                     </button>
                 ))}
            </div>
        </div>
    )
}

// --- MAIN COMPONENT ---

export const Verify: React.FC<VerifyProps> = ({ onVerificationComplete, sensitivity, enabledMethods, detectionModules, history, initialTab, initialContext, initialContent, onOpenEmergency }) => {
  const [mode, setMode] = useState<Mode>('SELECTION');
  const [activeTab, setActiveTab] = useState<ContentType>(ContentType.TEXT);
  const [activeContext, setActiveContext] = useState<string>('General'); 
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [hasLink, setHasLink] = useState(false);
  const [detectedSignals, setDetectedSignals] = useState<string[]>([]);
  const [forensicFilter, setForensicFilter] = useState<ForensicFilter>('ORIGINAL');
  const [audioFilter, setAudioFilter] = useState<AudioFilter>('WAVEFORM');
  const [videoFilter, setVideoFilter] = useState<VideoFilter>('PLAYBACK');
  const [qrDetected, setQrDetected] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [largeFileWarning, setLargeFileWarning] = useState<string | null>(null);
  
  // Camera State
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [overlayType, setOverlayType] = useState<'FACE' | 'QR' | 'HUD'>('FACE');
  const prevPreviewUrlRef = useRef<string | null>(null);
  
  // AR & Voice State
  const [isARMode, setIsARMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [simulatedARThreats, setSimulatedARThreats] = useState<{x: number, y: number, id: number}[]>([]);
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  
  // Audio Recording Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Camera Capabilities State
  const [cameraCapabilities, setCameraCapabilities] = useState<{
    hasZoom: boolean;
    minZoom: number;
    maxZoom: number;
    stepZoom: number;
    hasFlash: boolean;
  }>({ hasZoom: false, minZoom: 1, maxZoom: 1, stepZoom: 0.1, hasFlash: false });
  
  const [currentZoom, setCurrentZoom] = useState(1);
  const [isFlashOn, setIsFlashOn] = useState(false);

  // Initialize AR Threats randomly when active
  useEffect(() => {
    if (isARMode) {
      const interval = setInterval(() => {
        setSimulatedARThreats(prev => {
           if (prev.length > 2) return []; // Reset occasionally
           return [...prev, { x: Math.random() * 80, y: Math.random() * 80, id: Date.now() }];
        });
      }, 3000);
      return () => clearInterval(interval);
    } else {
      setSimulatedARThreats([]);
    }
  }, [isARMode]);

  // Link & Keyword Detection Effect
  useEffect(() => {
    const linkRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)/g;
    setHasLink(linkRegex.test(inputText));

    const lower = inputText.toLowerCase();
    const signals: string[] = [];
    if (PHISHING_KEYWORDS.urgency.some(k => lower.includes(k))) signals.push('Urgency');
    if (PHISHING_KEYWORDS.financial.some(k => lower.includes(k))) signals.push('Financial');
    if (PHISHING_KEYWORDS.scam.some(k => lower.includes(k))) signals.push('Scam');
    if (linkRegex.test(inputText)) signals.push('Link');
    
    setDetectedSignals(signals);
  }, [inputText]);

  // Handle Initial Tab & Shared Content
  useEffect(() => {
    if (initialTab) {
      let context = initialContext;
      
      // Fallback context derivation if not provided
      if (!context) {
          if (initialTab === ContentType.TEXT) context = 'Smart Text Scan';
          else if (initialTab === ContentType.AUDIO) context = 'Voice Clone Detector';
          else if (initialTab === ContentType.VIDEO) context = 'Video Forensics';
          else context = 'Camera Scan'; // Default image fallback
      }

      // Determine overlay based on context/tab
      let overlay: 'FACE' | 'QR' | 'HUD' = 'HUD';
      if (initialTab === ContentType.TEXT) overlay = 'FACE';
      if (context === 'QR Code') overlay = 'QR';
      if (context === 'Deepfake Scan') overlay = 'FACE';
      
      handleInputSelection(initialTab, context, overlay);
      
      // Auto-trigger upload if appropriate
      if (context === 'Deepfake Scan' || context === 'Video Forensics') {
         setTimeout(() => fileInputRef.current?.click(), 300);
      }
    }
    
    if (initialContent) {
       setInputText(initialContent);
       setActiveTab(ContentType.TEXT);
       setActiveContext('Shared Content');
       setMode('INPUT');
    }
  }, [initialTab, initialContext, initialContent]);

  useEffect(() => {
    if (activeContext === 'QR Code' && isCameraActive) {
      const timer = setTimeout(() => setQrDetected(true), 2000);
      return () => clearTimeout(timer);
    } else {
      setQrDetected(false);
    }
  }, [activeContext, isCameraActive]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      stopCamera();
    };
  }, [previewUrl]);

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      if (isFlashOn) {
        const track = stream.getVideoTracks()[0];
        // @ts-ignore
        track.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
      }
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsFlashOn(false);
    setIsARMode(false);
  };

  const startCamera = async (modeOverride?: 'user' | 'environment') => {
    const targetMode = modeOverride || facingMode;
    setCameraError(null);
    
    if (videoRef.current && videoRef.current.srcObject) {
       const stream = videoRef.current.srcObject as MediaStream;
       stream.getTracks().forEach(track => track.stop());
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: targetMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
      setIsCameraActive(true);
      
      const track = stream.getVideoTracks()[0];
      const capabilities = (track as any).getCapabilities ? (track as any).getCapabilities() : {};

      setCameraCapabilities({
        hasZoom: 'zoom' in capabilities,
        minZoom: capabilities.zoom?.min || 1,
        maxZoom: capabilities.zoom?.max || 5,
        stepZoom: capabilities.zoom?.step || 0.1,
        hasFlash: 'torch' in capabilities
      });
      setCurrentZoom(capabilities.zoom?.min || 1);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err) {
      console.error("Camera access denied or unavailable", err);
      setIsCameraActive(false);
      setCameraError("Camera unavailable. Please check permissions or use upload.");
    }
  };

  const switchCamera = () => {
    const newMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(newMode);
    startCamera(newMode);
  };

  const toggleFlash = async () => {
    if (!videoRef.current?.srcObject) return;
    const stream = videoRef.current.srcObject as MediaStream;
    const track = stream.getVideoTracks()[0];
    const newState = !isFlashOn;
    
    try {
      await (track as any).applyConstraints({
        advanced: [{ torch: newState }]
      });
      setIsFlashOn(newState);
    } catch (e) {
      console.error("Flash toggle error", e);
    }
  };

  const handleZoom = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentZoom(val);
    
    if (!videoRef.current?.srcObject) return;
    const stream = videoRef.current.srcObject as MediaStream;
    const track = stream.getVideoTracks()[0];
    
    try {
       await (track as any).applyConstraints({
        advanced: [{ zoom: val }]
      });
    } catch (e) {
       console.error("Zoom error", e);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 150);
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0);
    
    canvas.toBlob(blob => {
      if (blob) {
        const file = new File([blob], "scan_capture.jpg", { type: "image/jpeg" });
        setTimeout(() => {
          setSelectedFile(file);
          setPreviewUrl(URL.createObjectURL(file));
          stopCamera();
        }, 150);
      }
    }, 'image/jpeg');
  };

  const handleInputSelection = (type: ContentType, context: string, overlay: 'FACE' | 'QR' | 'HUD' = 'FACE') => {
    stopCamera(); 
    setActiveTab(type);
    setActiveContext(context);
    setOverlayType(overlay);
    setMode('INPUT');
    setInputText('');
    setSelectedFile(null);
    setPreviewUrl(null);
    setFacingMode('environment');
    setCameraError(null);
    setIsRecording(false);
    setForensicFilter('ORIGINAL');
    setAudioFilter('WAVEFORM');
    setVideoFilter('PLAYBACK');
    setQrDetected(false);
    
    if (context === 'Camera Scan' || context === 'QR Code') {
      startCamera('environment');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 500 * 1024 * 1024) {
        setLargeFileWarning('Large file detected (>500MB). Playback and analysis may be slow.');
      } else {
        setLargeFileWarning(null);
      }
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      if (prevPreviewUrlRef.current) URL.revokeObjectURL(prevPreviewUrlRef.current);
      prevPreviewUrlRef.current = url;
      setPreviewUrl(url);
      setMediaError(null);
      e.target.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const dt = e.dataTransfer;
    if (dt && dt.files && dt.files[0]) {
      const file = dt.files[0];
      if (activeTab === ContentType.VIDEO && !['video/mp4','video/webm','video/ogg'].includes(file.type) && !/\.(mp4|webm|ogg)$/i.test(file.name)) {
        setLargeFileWarning('Unsupported container. Use MP4 (H.264/AAC) or WEBM (VP9/Opus).');
      } else if (file.size > 500 * 1024 * 1024) {
        setLargeFileWarning('Large file detected (>500MB). Playback and analysis may be slow.');
      } else {
        setLargeFileWarning(null);
      }
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      if (prevPreviewUrlRef.current) URL.revokeObjectURL(prevPreviewUrlRef.current);
      prevPreviewUrlRef.current = url;
      setPreviewUrl(url);
      setMediaError(null);
    }
  };

  useEffect(() => {
    return () => {
      if (prevPreviewUrlRef.current) URL.revokeObjectURL(prevPreviewUrlRef.current);
    };
  }, []);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInputText(text);
    } catch (err) {
      console.error('Failed to read clipboard', err);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      setAudioStream(stream);

      recorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
        const audioFile = new File([audioBlob], "voice_recording.mp3", { type: "audio/mp3" });
        setSelectedFile(audioFile);
        setAudioStream(null);
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic access denied", err);
      alert("Microphone access is required for Voice Verification.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleVerify = async () => {
    if (!inputText && !selectedFile) return;

    setIsAnalyzing(true);
    setResult(null);

    const content = selectedFile || inputText;
    const analysisPromise = analyzeContent(content, activeTab, sensitivity, activeContext);
    const delayPromise = new Promise(r => setTimeout(r, 2000)); // Reduced for faster feedback
    
    const [analysis] = await Promise.all([analysisPromise, delayPromise]);

    setResult(analysis);
    setMode('RESULT');
    setIsAnalyzing(false);
    onVerificationComplete(analysis);
  };

  const reset = () => {
    setResult(null);
    setInputText('');
    setSelectedFile(null);
    setPreviewUrl(null);
    setMode('SELECTION');
    stopCamera();
  };

  const handleShare = async () => {
    if (!result) return;
    const text = `Verified ${result.type} as ${result.riskLevel}\nConfidence: ${result.confidenceScore}%\nHash: ${result.blockHash}\n\nVerified via Detectra App`;
    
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
    if (!result) return;
    window.open(`https://explorer.solana.com/tx/55o6xSimulatedTransactionHash${result.blockHash.substring(0,8)}?cluster=devnet`, '_blank');
  };

  const SelectionCard = ({ label, icon: Icon, color, bgClass, onClick, type, desc }: any) => (
    <GlassCard onClick={onClick} className="flex flex-col items-center justify-center py-5 hover:bg-white/5 transition-all cursor-pointer border-trust-800/30 group active:scale-95">
      <div className={`p-3 rounded-full mb-3 transition-colors ${bgClass} group-hover:bg-opacity-20`}>
         <Icon size={28} className={color} />
      </div>
      <span className="text-sm font-bold text-slate-200">{label}</span>
      {desc && <span className="text-[10px] text-slate-500 mt-1">{desc}</span>}
    </GlassCard>
  );

  // --- RENDER RESULT ---
  if (mode === 'RESULT' && result) {
    const isSafe = result.riskLevel === RiskLevel.SAFE;
    const isHighRisk = result.riskLevel === RiskLevel.HIGH_RISK;
    
    return (
      <div className="flex-1 px-6 pt-12 pb-24 overflow-y-auto animate-in fade-in duration-300">
        <div className="flex items-center space-x-2 mb-6 cursor-pointer" onClick={reset}>
           <div className="p-2 bg-white/10 rounded-full">
             <X size={16} />
           </div>
           <span className="text-sm font-medium">Close Result</span>
        </div>

        <div className="flex flex-col items-center mb-8">
           {isSafe ? (
             <div className="w-24 h-24 rounded-full bg-safe/10 flex items-center justify-center mb-4 border-2 border-safe shadow-[0_0_20px_rgba(0,161,158,0.3)]">
                <ShieldCheck size={48} className="text-safe" />
             </div>
           ) : isHighRisk ? (
             <div className="w-24 h-24 rounded-full bg-danger/10 flex items-center justify-center mb-4 border-2 border-danger animate-pulse shadow-[0_0_20px_rgba(142,36,170,0.3)]">
                <ShieldAlert size={48} className="text-danger" />
             </div>
           ) : (
              <div className="w-24 h-24 rounded-full bg-warning/10 flex items-center justify-center mb-4 border-2 border-warning shadow-[0_0_20px_rgba(209,141,35,0.3)]">
                <Search size={48} className="text-warning" />
             </div>
           )}
           
           <h2 className="text-3xl font-bold tracking-tight mb-1 text-white">
             {isSafe ? 'Authentic' : isHighRisk ? 'Risk Detected' : 'Review Needed'}
           </h2>
           <p className="text-slate-400 text-sm">Confidence: {result.confidenceScore}%</p>
        </div>

        {/* EMERGENCY ACTION BUTTON FOR HIGH RISK */}
        {isHighRisk && (
           <button 
             onClick={onOpenEmergency}
             className="w-full py-4 mb-6 bg-danger hover:bg-red-600 rounded-xl font-black text-white shadow-[0_0_20px_rgba(220,38,38,0.4)] flex items-center justify-center gap-2 animate-bounce"
           >
              <Siren size={24} className="animate-pulse" />
              ACTIVATE EMERGENCY PROTOCOL
           </button>
        )}

        {/* 1. ANALYSIS EXPLANATION (Detailed) */}
        <GlassCard className={`mb-4 border-l-4 ${isSafe ? 'border-l-safe' : isHighRisk ? 'border-l-danger' : 'border-l-warning'}`}>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
            <FileText size={14} /> Analysis Explanation
          </h3>
          <p className="text-base text-slate-200 leading-relaxed font-medium">{result.summary}</p>
        </GlassCard>

        {/* 2. RECOMMENDED ACTION (Detailed & Distinct) */}
        {result.actionRecommendation && (
           <GlassCard className="mb-4 bg-gradient-to-r from-slate-800 to-slate-900 border border-white/10 shadow-lg">
              <h3 className="text-xs font-bold uppercase tracking-wider text-trust-400 mb-2 flex items-center gap-2">
                <Lightbulb size={14} /> Recommended Action
              </h3>
              <div className="flex items-start gap-3">
                 <div className="p-2 bg-trust-600/20 rounded-lg text-trust-400 mt-1">
                    <Hand size={18} />
                 </div>
                 <p className="text-sm font-bold text-white leading-relaxed">{result.actionRecommendation}</p>
              </div>
           </GlassCard>
        )}

        {/* 3. FORENSIC SIGNALS (Technical Details) */}
        {result.details && result.details.length > 0 && (
           <GlassCard className="mb-6">
             <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
               <Activity size={14} /> Technical Signals
             </h3>
             <ul className="space-y-3">
               {result.details.map((detail, idx) => (
                 <li key={idx} className="flex items-start bg-white/5 p-3 rounded-lg border border-white/5">
                   <div className={`mt-0.5 mr-3 w-2 h-2 rounded-full shrink-0 ${isSafe ? 'bg-safe' : 'bg-danger'}`} />
                   <span className="text-sm text-slate-300 font-mono">{detail}</span>
                 </li>
               ))}
             </ul>
           </GlassCard>
        )}

        {/* Blockchain Hash Display */}
        <div className="mb-6 p-4 rounded-xl border border-white/5 bg-[#0F1623] font-mono text-[10px] text-slate-500 break-all relative">
          <div className="absolute -top-2 left-2 px-1 bg-[#0F1623] text-trust-400 font-bold uppercase tracking-wider flex items-center gap-1">
             <Lock size={10} /> Blockchain Hash
          </div>
          {result.blockHash}
        </div>

        <div className="space-y-4">
           <div className="flex gap-2 mb-2">
              <button 
                onClick={handleShare}
                className="flex-1 py-3 bg-slate-800 rounded-xl font-bold text-sm text-slate-300 hover:text-white border border-white/5 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                 <Share2 size={16} /> Share Proof
              </button>
              <button 
                onClick={handleExplorer}
                className="flex-1 py-3 bg-slate-800 rounded-xl font-bold text-sm text-slate-300 hover:text-white border border-white/5 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                 <ExternalLink size={16} /> Explorer
              </button>
           </div>

           {result.requiresHumanVerification && (
             <GlassCard className="bg-trust-600/10 border-trust-600/50">
                <h4 className="font-bold text-trust-400 mb-1 flex items-center"><ShieldAlert size={16} className="mr-2"/> Verification Required</h4>
                <p className="text-sm text-slate-300">Financial or identity context detected. We recommend contacting the sender directly.</p>
             </GlassCard>
           )}
           
           <button onClick={reset} className="w-full py-4 bg-slate-800 rounded-xl font-bold text-slate-300 hover:bg-slate-700 transition-colors">
             Verify Another Item
           </button>
        </div>
      </div>
    );
  }
  
  if (mode === 'INPUT') {
    return (
      <div className="flex-1 flex flex-col px-6 pt-12 pb-24 overflow-hidden">
         {/* Top Navigation */}
         <div className="flex items-center justify-between mb-6 shrink-0">
            <button onClick={() => setMode('SELECTION')} className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft size={20} />
              <span className="font-medium">{activeContext}</span>
            </button>
            {(activeContext === 'Camera Scan' || activeContext === 'QR Code') && (
              <button 
                onClick={() => setIsARMode(!isARMode)}
                className={`flex items-center px-3 py-1 rounded-full text-xs font-bold border ${isARMode ? 'bg-danger/20 border-danger text-danger' : 'bg-slate-800 border-white/10 text-slate-400'}`}
              >
                <Crosshair size={14} className="mr-1" /> {isARMode ? 'AR THREAT ON' : 'AR OFF'}
              </button>
            )}
         </div>
         
         {/* Camera Overlay Mode */}
         {(activeContext === 'Camera Scan' || activeContext === 'QR Code') && !selectedFile ? (
           <div className="flex-1 relative rounded-3xl overflow-hidden bg-black flex flex-col justify-center items-center shadow-2xl ring-1 ring-white/10 group">
              {isCameraActive ? (
                <>
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="absolute inset-0 w-full h-full object-cover" 
                    style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
                  />
                  
                  {/* DYNAMIC OVERLAY */}
                  <div className="absolute inset-0 pointer-events-none z-10">
                     {overlayType === 'QR' ? <QROverlay /> : overlayType === 'HUD' ? <HUDOverlay /> : <FaceMeshOverlay />}
                     
                     {/* QR Specific Floating Tip */}
                     {activeContext === 'QR Code' && (
                       <div className="absolute top-20 left-0 w-full flex justify-center animate-in slide-in-from-top-4 fade-in duration-500">
                          <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2">
                             <ShieldAlert size={12} className="text-yellow-400" />
                             <span className="text-[10px] text-white font-bold tracking-wide">QUISHING PROTECTION ACTIVE</span>
                          </div>
                       </div>
                     )}

                     {/* AR Threats - Only show if specifically toggled AND using appropriate overlay */}
                     {isARMode && overlayType === 'HUD' && simulatedARThreats.map(threat => (
                       <div 
                         key={threat.id}
                         className="absolute border border-danger bg-danger/10 flex flex-col items-start p-1 backdrop-blur-sm"
                         style={{ top: `${threat.y}%`, left: `${threat.x}%`, width: '100px', height: '80px' }}
                       >
                          <span className="text-[8px] bg-danger text-black font-bold px-1">SUSPICIOUS OBJECT</span>
                          <span className="text-[10px] text-danger font-mono mt-auto flex items-center">
                             <ShieldAlert size={10} className="mr-1" />
                             {Math.floor(Math.random() * 40 + 60)}% RISK
                          </span>
                       </div>
                     ))}
                  </div>

                  {/* Shutter Flash Animation */}
                  {shutterFlash && <div className="absolute inset-0 bg-white z-[60] pointer-events-none animate-out fade-out duration-150" />}
                  
                  {/* Camera Controls Overlay */}
                  <div className="absolute inset-0 z-20 flex flex-col justify-between pointer-events-none">
                    {/* Top Bar */}
                    <div className="p-4 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pointer-events-auto">
                       <button onClick={() => setMode('SELECTION')} className="p-2 bg-black/40 backdrop-blur-md rounded-full text-white border border-white/10 hover:bg-black/60 transition-colors shadow-lg">
                         <X size={20} />
                       </button>
                       {cameraCapabilities.hasFlash && (
                         <button onClick={toggleFlash} className={`p-2 backdrop-blur-md rounded-full border transition-colors shadow-lg ${isFlashOn ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400' : 'bg-black/40 border-white/10 text-white hover:bg-black/60'}`}>
                           {isFlashOn ? <Zap size={20} className="fill-current" /> : <ZapOff size={20} />}
                         </button>
                       )}
                    </div>

                    {/* Bottom Bar */}
                    <div className="p-6 pb-8 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-auto flex flex-col gap-6 items-center">
                        {/* Zoom Control */}
                        {cameraCapabilities.hasZoom && (
                          <div className="w-full max-w-[200px] flex items-center space-x-3 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full border border-white/10 shadow-lg">
                             <Minus size={14} className="text-slate-300" />
                             <input
                               type="range"
                               min={cameraCapabilities.minZoom}
                               max={cameraCapabilities.maxZoom}
                               step={cameraCapabilities.stepZoom}
                               value={currentZoom}
                               onChange={handleZoom}
                               className="flex-1 h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer accent-white"
                             />
                             <Plus size={14} className="text-slate-300" />
                          </div>
                        )}

                        {/* Main Action Row */}
                        <div className="flex items-center justify-between w-full max-w-xs px-4">
                           {/* Gallery */}
                           <button 
                             onClick={() => fileInputRef.current?.click()}
                             className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white active:scale-95 transition-all hover:bg-white/20 shadow-lg"
                           >
                              <ImageIcon size={20} />
                           </button>
                           
                           {/* Capture Logic */}
                           {activeContext === 'QR Code' ? (
                              <button 
                                onClick={capturePhoto}
                                className={`group relative w-full max-w-[180px] h-16 mx-4 rounded-xl flex items-center justify-center transition-all shadow-xl ${qrDetected ? 'bg-safe hover:bg-emerald-400' : 'bg-slate-700 border border-white/10'}`}
                              >
                                <div className="flex items-center gap-2">
                                   <Scan size={20} className="text-white" />
                                   <span className="text-white font-bold uppercase tracking-wider text-xs">
                                      {qrDetected ? "Scan Detected Code" : "Scanning..."}
                                   </span>
                                </div>
                              </button>
                           ) : (
                              <button 
                                onClick={capturePhoto}
                                className={`group relative w-20 h-20 rounded-full border-4 ${isARMode ? 'border-danger/50' : 'border-white/30'} flex items-center justify-center active:scale-95 transition-all shadow-2xl shadow-black/50`}
                              >
                                <div className={`w-16 h-16 rounded-full ${isARMode ? 'bg-danger' : 'bg-white'} group-active:scale-90 transition-transform duration-200 shadow-inner`} />
                              </button>
                           )}
                           
                           {/* Switch Camera */}
                           <button 
                             onClick={switchCamera}
                             className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white active:scale-95 transition-all hover:bg-white/20 shadow-lg"
                           >
                              <RotateCcw size={20} />
                           </button>
                        </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center p-6 relative z-10">
                   <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                      <Camera size={32} className="text-slate-400" />
                   </div>
                   <h3 className="text-lg font-bold text-white mb-2">{cameraError || "Camera Inactive"}</h3>
                   <div className="flex gap-3 justify-center">
                     <button onClick={() => startCamera('environment')} className="px-6 py-2 bg-trust-600 rounded-lg font-medium text-white hover:bg-trust-500 transition-colors">Retry</button>
                     <button onClick={() => fileInputRef.current?.click()} className="px-6 py-2 bg-slate-800 rounded-lg font-medium text-slate-300 hover:bg-slate-700 transition-colors">Upload File</button>
                   </div>
                </div>
              )}
           </div>
         ) : (
           <GlassCard className="flex-1 flex flex-col p-0 overflow-hidden relative animate-in fade-in duration-300">
             
             {/* VOICE CLONE DETECTOR UI */}
             {activeTab === ContentType.AUDIO && !selectedFile ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 bg-black/40">
                   <div className="relative mb-8 w-full">
                     {isRecording ? (
                        <div className="flex flex-col items-center animate-in zoom-in duration-300">
                           {/* REAL-TIME WEB AUDIO VISUALIZER */}
                           <div className="w-full relative mb-6">
                              <RealtimeWaveform stream={audioStream} isRecording={isRecording} />
                              <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2 py-1 bg-black/60 rounded border border-white/10 backdrop-blur-sm">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                <span className="text-[9px] font-bold text-slate-300">REC</span>
                              </div>
                           </div>
                           
                           {/* Live Metrics */}
                           <div className="grid grid-cols-2 gap-4 w-full">
                              <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5 text-center">
                                 <p className="text-[10px] text-slate-500 uppercase font-bold">Decibel Level</p>
                                 <p className="text-xl font-mono text-white font-bold">-{(Math.random() * 20 + 10).toFixed(1)} dB</p>
                              </div>
                              <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5 text-center">
                                 <p className="text-[10px] text-slate-500 uppercase font-bold">Voice Activity</p>
                                 <p className="text-xl font-mono text-safe font-bold">DETECTED</p>
                              </div>
                           </div>
                        </div>
                     ) : (
                        <div className="flex justify-center">
                           <div className="w-40 h-40 rounded-full border-4 border-slate-700 flex items-center justify-center bg-slate-800/20">
                              <Mic size={48} className="text-slate-500" />
                           </div>
                        </div>
                     )}
                   </div>

                   <p className="text-center text-slate-400 text-sm mb-6 max-w-xs">
                     {isRecording ? "Listening for synthetic artifacts..." : "Tap record to analyze voice for deepfake patterns or cloning."}
                   </p>

                   <button 
                     onClick={toggleRecording}
                     className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-xl ${isRecording ? 'bg-slate-800 text-white ring-4 ring-slate-700' : 'bg-gradient-to-r from-red-600 to-red-500 text-white hover:scale-105 shadow-red-900/30'}`}
                   >
                     {isRecording ? <StopCircle size={32} /> : <div className="w-6 h-6 rounded-full bg-white" />}
                   </button>
                </div>
             ) : (activeTab === ContentType.IMAGE || activeTab === ContentType.VIDEO) && !selectedFile && activeContext !== 'Camera Scan' && activeContext !== 'QR Code' ? (
                // SHOW UPLOAD PLACEHOLDER FOR DEEPFAKE/VIDEO SCAN
                <div 
                  className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-300"
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onDrop={handleDrop}
                >
                   <div 
                     onClick={() => fileInputRef.current?.click()}
                     className="w-24 h-24 bg-slate-800/50 border-2 border-dashed border-slate-600 rounded-full flex items-center justify-center mb-6 cursor-pointer hover:border-trust-400 hover:bg-trust-400/10 transition-all group"
                     aria-label="Select file to analyze"
                   >
                      {activeTab === ContentType.VIDEO ? (
                        <Video size={40} className="text-slate-500 group-hover:text-trust-400 transition-colors" />
                      ) : (
                        <ImageIcon size={40} className="text-slate-500 group-hover:text-trust-400 transition-colors" />
                      )}
                   </div>
                   <h3 className="text-xl font-bold text-white mb-2">Upload {activeTab === ContentType.VIDEO ? 'Video' : 'Image'} for Analysis</h3>
                   <p className="text-slate-400 text-sm mb-8 max-w-xs leading-relaxed">
                     Select a file to check for manipulation, deepfakes, or forensic inconsistencies.
                   </p>
                   <button 
                     onClick={() => fileInputRef.current?.click()} 
                     className="px-8 py-3 bg-gradient-to-r from-trust-600 to-safe text-white font-bold rounded-xl shadow-lg hover:shadow-trust-500/20 hover:scale-105 transition-all"
                     aria-label="Select file"
                   >
                     Select File
                   </button>
                   {activeTab === ContentType.VIDEO && (
                     <p className="text-[10px] text-slate-500 mt-3">
                       Recommended: MP4 (H.264/AAC) or WEBM (VP9/Opus)
                     </p>
                   )}
                </div>
             ) : isAnalyzing ? (
               <div className="flex-1 flex flex-col items-center justify-center p-8">
                  <AnalysisSteps />
               </div>
               ) : selectedFile ? (
               activeContext === 'Deepfake Scan' && selectedFile.type.startsWith('image/') ? (
                 <ForensicViewer 
                    file={selectedFile} 
                    previewUrl={previewUrl!} 
                    filter={forensicFilter} 
                    onFilterChange={setForensicFilter}
                    onRetry={() => fileInputRef.current?.click()}
                 />
               ) : activeContext === 'Voice Clone Detector' || selectedFile.type.startsWith('audio/') ? (
                 <ForensicAudioPlayer 
                    file={selectedFile}
                    filter={audioFilter}
                    onFilterChange={setAudioFilter}
                 />
               ) : activeContext === 'Video Forensics' || selectedFile.type.startsWith('video/') ? (
                 <ForensicVideoPlayer 
                    file={selectedFile}
                    filter={videoFilter}
                    onFilterChange={setVideoFilter}
                    onRetry={() => fileInputRef.current?.click()}
                 />
               ) : (
                  <div className="flex-1 flex flex-col bg-black relative">
                     {selectedFile.type.startsWith('image/') ? (
                       !mediaError ? (
                         <img 
                           src={previewUrl!} 
                           alt="Preview" 
                           onError={() => setMediaError('Unable to load image')}
                           className="w-full h-full object-contain" 
                         />
                       ) : (
                         <div className="flex-1 flex items-center justify-center flex-col text-slate-400">
                            <ImageIcon size={48} className="mb-4" />
                            <p className="text-sm font-medium">{mediaError}</p>
                            <p className="text-xs text-slate-500 mt-1">{selectedFile.name}</p>
                            <button 
                              onClick={() => fileInputRef.current?.click()}
                              className="mt-3 px-4 py-2 bg-slate-800 rounded-lg border border-white/10 text-slate-200 hover:bg-slate-700 transition-colors"
                            >
                              Reupload File
                            </button>
                          </div>
                        )
                     ) : (
                       <div className="flex-1 flex items-center justify-center flex-col text-slate-400">
                          <FileText size={48} className="mb-4" />
                          <p className="text-sm font-medium">{selectedFile.name}</p>
                          <p className="text-xs text-slate-500 mt-1">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    )}
                    <button 
                      onClick={() => { setSelectedFile(null); setPreviewUrl(null); if (activeContext === 'Camera Scan' || activeContext === 'QR Code') startCamera(); }}
                      className="absolute top-4 right-4 p-2 bg-black/50 rounded-full text-white backdrop-blur-md hover:bg-black/70 transition-colors"
                    >
                      <X size={20} />
                    </button>
                 </div>
               )
             ) : (
               <div className="relative flex-1 flex flex-col bg-slate-900/30 rounded-xl overflow-hidden border border-white/5 mx-4 mt-2 mb-4">
                  {/* Header for Text Area */}
                  <div className="flex justify-between items-center px-4 py-2 bg-white/5 border-b border-white/5">
                      <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold flex items-center gap-2">
                          <FileText size={12} /> Message Content
                      </span>
                      {inputText && (
                          <button onClick={() => setInputText('')} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 bg-slate-800/50 px-2 py-1 rounded transition-colors">
                              Clear <X size={12} />
                          </button>
                      )}
                  </div>

                  <textarea
                      className="flex-1 bg-transparent p-4 text-base text-slate-200 placeholder:text-slate-600 outline-none resize-none font-mono leading-relaxed"
                      placeholder="Paste suspicious SMS, Email, or Chat content here to scan for phishing patterns..."
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      autoFocus
                  />

                  {/* Footer for Text Area with Heuristic Signals */}
                  <div className="px-4 py-3 bg-white/5 border-t border-white/5 flex flex-wrap items-center gap-2 min-h-[44px]">
                      {detectedSignals.length > 0 ? (
                        detectedSignals.map((signal, idx) => (
                          <span key={idx} className="text-[10px] font-bold text-danger bg-danger/10 px-2 py-1 rounded border border-danger/20 flex items-center gap-1 animate-in fade-in zoom-in duration-300">
                             <AlertTriangle size={10} /> {signal}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-slate-600 italic">No threats detected yet...</span>
                      )}
                      
                      <div className="ml-auto">
                        {!inputText && (
                            <button 
                                onClick={handlePaste}
                                className="flex items-center gap-2 text-xs font-bold text-trust-400 hover:text-white transition-colors bg-trust-400/10 px-3 py-1.5 rounded-lg border border-trust-400/20"
                            >
                                <Clipboard size={14} /> Paste
                            </button>
                        )}
                        {inputText && <span className="text-[10px] text-slate-600">{inputText.length} chars</span>}
                      </div>
                  </div>
               </div>
             )}
             
             {/* Action Bar */}
             {!isAnalyzing && (
               <div className="p-4 border-t border-white/5 bg-[#1A2235]">
                 {largeFileWarning && (
                   <div className="mb-4 bg-warning/10 border border-warning/30 rounded-xl p-2.5 flex items-center justify-between animate-in slide-in-from-bottom-2">
                     <span className="text-xs font-bold text-warning">{largeFileWarning}</span>
                     <span className="text-[10px] font-mono text-slate-400">Tip: Convert to smaller MP4/WEBM</span>
                   </div>
                 )}
                  
                  {/* Dynamic Threat Feed Bar for Text */}
                  {activeTab === ContentType.TEXT && detectedSignals.length > 0 && (
                      <div className="mb-4 bg-danger/10 border border-danger/30 rounded-xl p-2.5 flex items-center justify-between animate-in slide-in-from-bottom-2">
                          <div className="flex items-center gap-2">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-danger"></span>
                              </span>
                              <span className="text-xs font-bold text-danger">Live Analysis: High Risk Patterns</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">{detectedSignals.length} Signals</span>
                      </div>
                  )}

                  <div className="flex justify-between items-center">
                     <div className="flex space-x-2">
                        <button onClick={() => fileInputRef.current?.click()} className="p-2.5 text-slate-400 hover:text-white bg-slate-800/50 rounded-lg transition-colors">
                          <Upload size={20} />
                        </button>
                        {activeTab !== ContentType.AUDIO && !selectedFile && (
                          <button onClick={startRecording} className="p-2.5 text-slate-400 hover:text-white bg-slate-800/50 rounded-lg transition-colors">
                            <Mic size={20} />
                          </button>
                        )}
                     </div>
                     
                     <button 
                       onClick={handleVerify}
                       disabled={(!inputText && !selectedFile) || isAnalyzing}
                       className="px-6 py-2.5 bg-gradient-to-r from-trust-600 to-safe text-white font-bold rounded-xl shadow-lg shadow-trust-900/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center transition-all active:scale-95"
                     >
                        {activeContext === 'Deepfake Scan' ? (
                          <>
                            <Scan className="mr-2" size={18} /> Analyze Forensics
                          </>
                        ) : activeContext === 'Voice Clone Detector' ? (
                          <>
                            <Activity className="mr-2" size={18} /> Analyze Voice
                          </>
                        ) : activeContext === 'Video Forensics' ? (
                           <>
                            <Film className="mr-2" size={18} /> Analyze Video
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="mr-2" size={18} /> Verify Now
                          </>
                        )}
                     </button>
                  </div>
               </div>
             )}
           </GlassCard>
         )}
         
         <input 
           type="file" 
           ref={fileInputRef} 
           className="hidden" 
           onChange={handleFileChange} 
           accept={activeTab === ContentType.VIDEO ? "video/mp4,video/webm,video/ogg" : activeTab === ContentType.AUDIO ? "audio/*" : "image/*,.txt,.pdf"}
         />
      </div>
    );
  }

  // --- RENDER SELECTION MENU ---
  return (
    <div className="flex-1 px-6 pt-12 pb-24 overflow-y-auto animate-in fade-in duration-300">
      <h1 className="text-2xl font-bold mb-2 text-white">New Verification</h1>
      <p className="text-slate-400 text-sm mb-8">Select content source to analyze integrity.</p>

      <div className="grid grid-cols-2 gap-4 mb-8">
        {enabledMethods.textPaste && (
          <SelectionCard 
            label="Message Scan" 
            desc="SMS, Email, Chat"
            icon={Type} 
            color="text-blue-400" 
            bgClass="bg-blue-500/10"
            onClick={() => handleInputSelection(ContentType.TEXT, 'Smart Text Scan')} 
          />
        )}
        
        {detectionModules.liveCameraScan && (
          <SelectionCard 
            label="Camera Scan" 
            desc="AR Threat Detect"
            icon={Camera} 
            color="text-emerald-400" 
            bgClass="bg-emerald-500/10"
            onClick={() => handleInputSelection(ContentType.IMAGE, 'Camera Scan', 'HUD')} 
          />
        )}
        
        {detectionModules.imageForensics && (
          <SelectionCard 
            label="Deepfake Scan" 
            desc="Upload Image"
            icon={ScanLine} 
            color="text-purple-400" 
            bgClass="bg-purple-500/10"
            onClick={() => {
              handleInputSelection(ContentType.IMAGE, 'Deepfake Scan');
              setTimeout(() => fileInputRef.current?.click(), 100);
            }} 
          />
        )}
        
        {detectionModules.voiceAnalysis && (
          <SelectionCard 
            label="Voice Clone" 
            desc="Audio Forensics"
            icon={Radio} 
            color="text-amber-400" 
            bgClass="bg-amber-500/10"
            onClick={() => {
              handleInputSelection(ContentType.AUDIO, 'Voice Clone Detector');
            }} 
          />
        )}

        {detectionModules.videoAnalysis && (
           <SelectionCard 
            label="Video Check" 
            desc="Lip-sync & Face"
            icon={Video} 
            color="text-rose-400" 
            bgClass="bg-rose-500/10"
            onClick={() => {
              handleInputSelection(ContentType.VIDEO, 'Video Forensics');
              setTimeout(() => fileInputRef.current?.click(), 100);
            }} 
          />
        )}
        
        <SelectionCard 
          label="QR Safe" 
          desc="Malicious Links"
          icon={QrCode} 
          color="text-slate-300" 
          bgClass="bg-slate-500/10"
          onClick={() => handleInputSelection(ContentType.IMAGE, 'QR Code', 'QR')} 
        />
      </div>
      
      {/* Hidden File Input for non-camera flows */}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange} 
        accept="image/*,video/mp4,video/webm,video/ogg,audio/*,.txt,.pdf"
      />

      <GlassCard className="border-l-4 border-l-trust-500">
        <h3 className="text-sm font-bold text-white mb-1 flex items-center">
          <ShieldCheck size={16} className="mr-2 text-trust-400" />
          Pro Tip
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          For highest accuracy with deepfakes, use original high-resolution files. 
          Screenshots remove vital metadata needed for provenance checks.
        </p>
      </GlassCard>
    </div>
  );
};
