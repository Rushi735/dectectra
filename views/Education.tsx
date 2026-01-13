import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { ViewState, ContentType } from '../types';
import { 
  ArrowLeft, BookOpen, GraduationCap, Shield, 
  AlertTriangle, CheckCircle, Smartphone, UserCheck, 
  Play, Heart, Baby, Eye, Zap, Flame, Globe,
  MapPin, Clock, Trophy, ChevronRight, Share2, Star,
  X, ArrowRight, Lightbulb, Map
} from 'lucide-react';

interface EducationProps {
  onNavigate: (view: ViewState, context?: ContentType) => void;
  simpleMode: boolean;
  onToggleSimpleMode: (enabled: boolean) => void;
  onQuizSuccess: () => void;
}

// --- DATA ---

const DAILY_TIPS = [
  { title: "URL Lookalikes", content: "Attackers replace 'o' with '0' (amazon.com vs amaz0n.com). Always look at the address bar.", cat: "PHISHING" },
  { title: "QR Quishing", content: "QR codes in public can be pasted over. Verify the URL before inputting data.", cat: "PHYSICAL" },
  { title: "Urgency Traps", content: "Any message saying 'Act in 5 minutes or else' is 99% a scam.", cat: "PSYCHOLOGY" },
];

const LIVE_THREATS = [
  { id: 1, type: "UPI_SCAM", loc: "Mumbai", desc: "Fake 'failed transaction' SMS asking for PIN", time: "10m ago", severity: "HIGH", count: 42, pattern: "Sender requests screen share to 'fix' payment." },
  { id: 2, type: "DEEPFAKE", loc: "Delhi", desc: "AI Video of celebrity promoting betting app", time: "2h ago", severity: "MED", count: 128, pattern: "Lip-sync off by 200ms." },
  { id: 3, type: "COURIER", loc: "Bangalore", desc: "FedEx 'drugs in parcel' call scam", time: "4h ago", severity: "HIGH", count: 15, pattern: "Caller claims to be 'Narcotics Bureau'." },
];

const LESSON_DATA = {
  1: {
    title: "Spotting Deepfakes",
    slides: [
      { title: "The Blink Test", text: "Humans blink every 2-10s. Early AI models often forget to make subjects blink, or they blink weirdly fast.", icon: Eye },
      { title: "Skin Texture", text: "Real skin has pores and wrinkles. AI skin often looks 'smooth' or plastic-like, especially on foreheads.", icon: UserCheck },
      { title: "The Chin Glitch", text: "When the face turns sideways, AI often loses track of the jawline. Watch for blurring at the edges.", icon: Smartphone },
    ]
  },
  2: {
    title: "UPI Safety 101",
    slides: [
      { title: "PIN is for GIVING", text: "You only enter your UPI PIN to DEDUCT money. If receiving money, NO PIN is needed.", icon: Zap },
      { title: "Collect Requests", text: "Scammers send 'Collect' requests disguised as refunds. Read the screen carefully!", icon: AlertTriangle },
    ]
  },
  3: {
    title: "Social Engineering",
    slides: [
      { title: "Emotional Hacking", text: "Hackers hack humans, not computers. They use Fear (Arrest), Greed (Lottery), or Urgency.", icon: Heart },
      { title: "The 'Grandson' Call", text: "AI can clone voices from 3 seconds of audio. If a relative calls asking for money, hang up and call them back.", icon: PhoneIcon },
    ]
  }
};

const QUICK_LESSONS = [
  { id: 1, title: "Spotting Deepfakes", time: "3 min", progress: 65, color: "text-purple-400", bg: "bg-purple-500/10", icon: Eye },
  { id: 2, title: "UPI Safety 101", time: "2 min", progress: 0, color: "text-emerald-400", bg: "bg-emerald-500/10", icon: Zap },
  { id: 3, title: "Social Engineering", time: "4 min", progress: 30, color: "text-blue-400", bg: "bg-blue-500/10", icon: UserCheck },
];

const QUIZ_QUESTIONS = [
  {
    q: "You receive a WhatsApp from 'Dad' from a new number asking for ₹5,000 urgently. What do you do?",
    options: ["Send money immediately", "Call his old number to verify", "Ask for a photo"],
    correct: 1,
    explanation: "AI voice cloning is real. Always verify via a trusted secondary channel (old phone number) before sending money."
  }
];

// --- CONFETTI ENGINE ---
const ConfettiCanvas = ({ active }: { active: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: any[] = [];
    const colors = ['#2BA6A4', '#FBBF24', '#EF4444', '#9333EA', '#FFFFFF'];

    for (let i = 0; i < 100; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15 - 5,
        size: Math.random() * 5 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 100
      });
    }

    let animationId: number;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let activeParticles = false;

      particles.forEach(p => {
        if (p.life > 0) {
          activeParticles = true;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.3; // Gravity
          p.life--;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      });

      if (activeParticles) {
        animationId = requestAnimationFrame(render);
      }
    };
    render();
    return () => cancelAnimationFrame(animationId);
  }, [active]);

  return <canvas ref={canvasRef} width={window.innerWidth} height={window.innerHeight} className="fixed inset-0 pointer-events-none z-[100]" />;
};


// --- COMPONENTS ---

export const Education: React.FC<EducationProps> = ({ onNavigate, simpleMode, onToggleSimpleMode, onQuizSuccess }) => {
  // State
  const [activeQuiz, setActiveQuiz] = useState<number | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);
  const [quizStreak, setQuizStreak] = useState(4);
  const [showConfetti, setShowConfetti] = useState(false);
  const [rewardCollected, setRewardCollected] = useState(false);
  
  // Lesson Viewer State
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Threat Detail State
  const [selectedThreat, setSelectedThreat] = useState<typeof LIVE_THREATS[0] | null>(null);

  // Daily Tip Rotation
  const dayIndex = new Date().getDate() % DAILY_TIPS.length;
  const currentTip = DAILY_TIPS[dayIndex];

  // -- Handlers --

  const handleAnswer = (index: number) => {
    if (activeQuiz !== null) {
       setShowQuizResult(true);
    }
  };

  const handleCollectReward = () => {
    if (rewardCollected) return;
    setShowConfetti(true);
    setRewardCollected(true);
    setQuizStreak(s => s + 1);
    onQuizSuccess();
    
    // Auto-close after celebration
    setTimeout(() => {
        setShowConfetti(false);
        setShowQuizResult(false);
        setActiveQuiz(null);
    }, 4000);
  };

  const openLesson = (id: number) => {
    setActiveLessonId(id);
    setCurrentSlide(0);
  };

  const nextSlide = () => {
    if (!activeLessonId) return;
    const slides = LESSON_DATA[activeLessonId as keyof typeof LESSON_DATA].slides;
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(s => s + 1);
    } else {
      setActiveLessonId(null); // Finish
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) setCurrentSlide(s => s - 1);
  };

  const shareContent = async (title: string, text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: 'https://detectra.app' });
      } catch (e) { console.log('Share dismissed'); }
    } else {
      alert("Copied to clipboard!");
    }
  };

  // --- STYLE HELPERS ---
  const containerClass = simpleMode ? "bg-black" : "bg-[#0F1623]";
  const textClass = simpleMode ? "text-white" : "text-slate-300";
  const headingClass = simpleMode ? "text-white font-black uppercase tracking-wider" : "text-white font-bold";
  const cardClass = simpleMode 
    ? "bg-black border-2 border-white p-4 rounded-none shadow-none" 
    : ""; // GlassCard handles default

  // Wrapper component to switch between GlassCard and Simple Div
  const AdaptiveCard = ({ children, className = "", onClick }: any) => {
    if (simpleMode) {
      return (
        <div onClick={onClick} className={`${cardClass} ${className} mb-4`}>
          {children}
        </div>
      );
    }
    return <GlassCard onClick={onClick} className={className}>{children}</GlassCard>;
  };

  // --- RENDERERS ---

  // 1. LESSON VIEWER OVERLAY (Stories Style)
  const renderLessonViewer = () => {
    if (!activeLessonId) return null;
    const lesson = LESSON_DATA[activeLessonId as keyof typeof LESSON_DATA];
    const slide = lesson.slides[currentSlide];
    const SlideIcon = slide.icon;

    return (
      <div className={`fixed inset-0 z-[60] flex flex-col animate-in fade-in duration-300 ${simpleMode ? 'bg-black' : 'bg-[#0F1623]'}`}>
         {/* Progress Bar */}
         <div className="flex gap-1 px-2 pt-4 pb-4 bg-gradient-to-b from-black/50 to-transparent absolute top-0 w-full z-20">
            {lesson.slides.map((_, idx) => (
              <div key={idx} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                 <div 
                   className={`h-full bg-white transition-all duration-300 ${idx < currentSlide ? 'w-full' : idx === currentSlide ? 'w-full animate-[loading_5s_linear]' : 'w-0'}`} 
                 />
              </div>
            ))}
         </div>

         {/* Close Button */}
         <button 
           onClick={() => setActiveLessonId(null)}
           className="absolute top-8 right-4 z-20 p-2 bg-black/40 rounded-full text-white backdrop-blur-md border border-white/20"
         >
           <X size={24} />
         </button>

         {/* Content Area */}
         <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative" onClick={nextSlide}>
            {/* Tap Zones */}
            <div className="absolute left-0 top-0 bottom-0 w-1/3 z-10" onClick={(e) => { e.stopPropagation(); prevSlide(); }} />
            <div className="absolute right-0 top-0 bottom-0 w-2/3 z-10" onClick={(e) => { e.stopPropagation(); nextSlide(); }} />

            <div className={`w-32 h-32 flex items-center justify-center mb-8 ${simpleMode ? 'border-4 border-white rounded-none bg-black' : 'rounded-3xl bg-gradient-to-tr from-trust-600 to-emerald-500 shadow-[0_0_40px_rgba(43,166,164,0.3)] animate-bounce-slow'}`}>
               <SlideIcon size={64} className="text-white" />
            </div>
            
            <h2 className={`text-3xl mb-4 leading-tight ${simpleMode ? 'font-black uppercase' : 'font-black'}`}>{slide.title}</h2>
            <p className={`text-lg leading-relaxed font-medium ${simpleMode ? 'text-white' : 'text-slate-300'}`}>{slide.text}</p>
            
            <div className="absolute bottom-12 text-slate-500 text-sm font-bold uppercase tracking-widest animate-pulse">
               {currentSlide === lesson.slides.length - 1 ? "Tap to Finish" : "Tap for Next"}
            </div>
         </div>
      </div>
    );
  };

  // 2. THREAT DETAIL OVERLAY
  const renderThreatDetail = () => {
    if (!selectedThreat) return null;
    return (
      <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
         <div className={`w-full max-w-sm m-4 overflow-hidden animate-in slide-in-from-bottom duration-300 ${simpleMode ? 'bg-black border-2 border-white rounded-none' : 'bg-[#1A2235] rounded-3xl border border-white/10'}`}>
            <div className={`${simpleMode ? 'bg-white text-black p-4' : 'bg-danger/20 p-6 border-b border-white/5'} flex justify-center`}>
               <div className={`w-20 h-20 flex items-center justify-center ${simpleMode ? 'border-4 border-black rounded-none' : 'rounded-full bg-danger/20 border-4 border-danger/30'}`}>
                  <AlertTriangle size={40} className={simpleMode ? 'text-black' : 'text-danger'} />
               </div>
            </div>
            <div className="p-6">
               <h3 className={`text-xl font-bold mb-1 ${simpleMode ? 'text-white uppercase' : 'text-white'}`}>{selectedThreat.type.replace('_', ' ')}</h3>
               <p className={`text-sm mb-4 flex items-center gap-2 ${simpleMode ? 'text-white' : 'text-slate-400'}`}>
                  <MapPin size={14}/> {selectedThreat.loc} • {selectedThreat.time}
               </p>
               
               <div className={`p-4 mb-4 ${simpleMode ? 'border border-white bg-transparent' : 'bg-slate-800/50 rounded-xl border border-white/5'}`}>
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">Attack Pattern</p>
                  <p className={`text-sm ${simpleMode ? 'text-white font-bold' : 'text-slate-200'}`}>{selectedThreat.pattern}</p>
               </div>

               <div className="flex justify-between items-center mb-6">
                  <div className="text-center">
                     <span className="block text-2xl font-bold text-white">{selectedThreat.count}</span>
                     <span className="text-[10px] text-slate-500 uppercase">Reports</span>
                  </div>
                  <div className="h-8 w-px bg-white/10" />
                  <div className="text-center">
                     <span className="block text-2xl font-bold text-danger">{selectedThreat.severity}</span>
                     <span className="text-[10px] text-slate-500 uppercase">Risk Level</span>
                  </div>
               </div>

               <div className="flex gap-3">
                  <button 
                    onClick={() => setSelectedThreat(null)}
                    className={`flex-1 py-3 font-bold ${simpleMode ? 'bg-transparent border border-white text-white' : 'bg-slate-800 rounded-xl text-slate-300'}`}
                  >
                    Close
                  </button>
                  <button 
                    onClick={() => { setSelectedThreat(null); onNavigate('VERIFY'); }}
                    className={`flex-1 py-3 font-bold ${simpleMode ? 'bg-white text-black' : 'bg-gradient-to-r from-danger to-red-600 rounded-xl text-white shadow-lg shadow-red-900/20'}`}
                  >
                    Verify This
                  </button>
               </div>
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className={`flex-1 flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 ${containerClass}`}>
      {showConfetti && <ConfettiCanvas active={showConfetti} />}
      {renderLessonViewer()}
      {renderThreatDetail()}

      {/* Header */}
      <div className={`px-6 pt-12 pb-6 z-10 sticky top-0 ${simpleMode ? 'bg-black border-b-2 border-white' : 'bg-[#121826] border-b border-white/5'}`}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => onNavigate('DASHBOARD')}
              className="p-2 -ml-2 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-colors"
            >
               <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <GraduationCap className="text-trust-400" /> {simpleMode ? 'ACADEMY' : 'Security Academy'}
            </h1>
          </div>
          
          <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${simpleMode ? 'bg-white text-black' : 'bg-amber-500/10 border border-amber-500/20'}`}>
             <Flame size={14} className={simpleMode ? 'text-black fill-black' : 'text-amber-500 fill-amber-500 animate-pulse'} />
             <span className={`text-xs font-bold ${simpleMode ? 'text-black' : 'text-amber-500'}`}>{quizStreak} Day Streak</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 space-y-8">
        
        {/* DAILY TIP CARD */}
        <section>
           <h2 className={`text-xs uppercase tracking-wider font-bold mb-3 flex items-center gap-2 ${simpleMode ? 'text-white' : 'text-slate-400'}`}>
              <Star size={14} className="text-yellow-400" /> Daily Intelligence
           </h2>
           <AdaptiveCard className={`relative overflow-hidden ${simpleMode ? '' : 'border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-500/10 to-transparent'}`}>
              {!simpleMode && (
                 <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Lightbulb size={80} />
                 </div>
              )}
              <div className="relative z-10">
                 <span className={`text-[10px] font-bold px-2 py-0.5 rounded mb-2 inline-block ${simpleMode ? 'bg-white text-black' : 'text-yellow-500 bg-yellow-500/10 border border-yellow-500/20'}`}>
                    {currentTip.cat}
                 </span>
                 <h3 className={`text-lg font-bold mb-2 ${simpleMode ? 'text-white uppercase' : 'text-white'}`}>{currentTip.title}</h3>
                 <p className={`text-sm leading-relaxed mb-4 ${textClass}`}>{currentTip.content}</p>
                 <div className="flex gap-2">
                    <button 
                      onClick={() => shareContent(currentTip.title, currentTip.content)}
                      className={`flex-1 py-2 text-xs font-bold transition-colors flex items-center justify-center gap-2 active:scale-95 ${simpleMode ? 'bg-white text-black' : 'bg-slate-800 hover:bg-slate-700 rounded-lg text-white'}`}
                    >
                       <Share2 size={14} /> Share Tip
                    </button>
                 </div>
              </div>
           </AdaptiveCard>
        </section>

        {/* QUICK LESSONS */}
        <section>
           <h2 className={`text-xs uppercase tracking-wider font-bold mb-3 flex items-center gap-2 ${simpleMode ? 'text-white' : 'text-slate-400'}`}>
              <Clock size={14} className="text-trust-400" /> 3-Minute Lessons
           </h2>
           <div className="space-y-3">
              {QUICK_LESSONS.map(lesson => (
                 <AdaptiveCard 
                   key={lesson.id} 
                   onClick={() => openLesson(lesson.id)}
                   className={`p-3 flex items-center gap-4 cursor-pointer transition-colors group active:scale-[0.98] ${simpleMode ? 'hover:bg-white hover:text-black' : 'hover:bg-slate-800'}`}
                 >
                    <div className={`w-12 h-12 flex items-center justify-center shrink-0 ${simpleMode ? 'border border-white' : `rounded-xl ${lesson.bg}`}`}>
                       <lesson.icon size={24} className={simpleMode ? 'text-current' : lesson.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                       <div className="flex justify-between items-center mb-1">
                          <h4 className={`text-sm font-bold truncate ${simpleMode ? 'text-current' : 'text-slate-200'}`}>{lesson.title}</h4>
                          <span className="text-[10px] font-mono opacity-70">{lesson.time}</span>
                       </div>
                       <div className={`w-full h-1.5 overflow-hidden ${simpleMode ? 'border border-current' : 'bg-slate-800 rounded-full'}`}>
                          <div className={`h-full ${simpleMode ? 'bg-current' : (lesson.progress === 100 ? 'bg-emerald-500' : 'bg-trust-500')}`} style={{ width: `${lesson.progress}%` }} />
                       </div>
                       <p className="text-[10px] mt-1 opacity-70">{lesson.progress === 0 ? 'Start Lesson' : `${lesson.progress}% Complete`}</p>
                    </div>
                    {!simpleMode && (
                       <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 group-hover:bg-trust-600 group-hover:text-white transition-colors">
                          <Play size={12} fill="currentColor" />
                       </div>
                    )}
                 </AdaptiveCard>
              ))}
           </div>
        </section>

        {/* LIVE THREAT FEED */}
        <section>
           <div className="flex justify-between items-center mb-3">
              <h2 className={`text-xs uppercase tracking-wider font-bold flex items-center gap-2 ${simpleMode ? 'text-white' : 'text-slate-400'}`}>
                 <Globe size={14} className="text-danger" /> Live Threat Feed
              </h2>
              <span className="text-[10px] flex items-center gap-1 text-danger animate-pulse">
                 <div className="w-1.5 h-1.5 bg-danger rounded-full" /> LIVE
              </span>
           </div>
           
           <div className="h-48 overflow-y-auto pr-1 space-y-2 relative">
              {/* Fade Overlay for scrolling effect */}
              {!simpleMode && <div className="sticky top-0 h-4 bg-gradient-to-b from-[#0F1623] to-transparent z-10 pointer-events-none" />}
              
              {LIVE_THREATS.map(threat => (
                 <AdaptiveCard 
                   key={threat.id} 
                   onClick={() => setSelectedThreat(threat)}
                   className={`p-3 cursor-pointer transition-colors active:scale-[0.99] ${simpleMode ? 'border-2 border-white' : 'border-l-2 border-l-danger bg-danger/5 hover:bg-danger/10'}`}
                 >
                    <div className="flex justify-between items-start mb-1">
                       <span className="text-[10px] font-bold text-danger flex items-center gap-1">
                          <AlertTriangle size={10} /> {threat.type}
                       </span>
                       <span className="text-[10px] opacity-70">{threat.time}</span>
                    </div>
                    <p className={`text-xs font-medium mb-1 truncate ${simpleMode ? 'text-white' : 'text-slate-300'}`}>{threat.desc}</p>
                    <div className="flex justify-between items-center">
                       <div className="flex items-center gap-2 text-[10px] opacity-70">
                          <MapPin size={10} /> {threat.loc}
                       </div>
                       <span className="text-[9px] opacity-50 flex items-center gap-1">
                          Tap for details <ArrowRight size={8} />
                       </span>
                    </div>
                 </AdaptiveCard>
              ))}
              
              {!simpleMode && <div className="sticky bottom-0 h-8 bg-gradient-to-t from-[#0F1623] to-transparent z-10 pointer-events-none" />}
           </div>
        </section>

        {/* INTERACTIVE QUIZ CARD */}
        <section>
           <h2 className={`text-xs uppercase tracking-wider font-bold mb-3 flex items-center gap-2 ${simpleMode ? 'text-white' : 'text-slate-400'}`}>
              <Trophy size={14} className="text-purple-400" /> Daily Challenge
           </h2>
           
           <AdaptiveCard className={`relative overflow-hidden min-h-[220px] flex flex-col justify-center ${simpleMode ? '' : 'border-trust-600/30'}`}>
              {!simpleMode && (
                 <div className="absolute -right-10 -bottom-10 opacity-5 text-trust-400">
                    <Shield size={150} />
                 </div>
              )}

              {!showQuizResult ? (
                 <div className="relative z-10">
                    <div className="flex justify-between items-center mb-4">
                       <span className={`text-[10px] font-bold px-2 py-1 rounded ${simpleMode ? 'bg-white text-black' : 'bg-purple-500/20 text-purple-400'}`}>QUESTION OF THE DAY</span>
                       <span className="text-[10px] opacity-70">100 XP</span>
                    </div>
                    <h3 className={`text-lg font-bold mb-6 leading-snug ${simpleMode ? 'text-white uppercase' : 'text-white'}`}>
                       {QUIZ_QUESTIONS[0].q}
                    </h3>
                    <div className="space-y-2">
                       {QUIZ_QUESTIONS[0].options.map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => { setActiveQuiz(0); handleAnswer(idx); }}
                            className={`w-full p-3 text-left rounded-lg transition-all text-sm active:scale-[0.98] ${simpleMode ? 'border border-white hover:bg-white hover:text-black' : 'bg-slate-800/80 hover:bg-trust-600/30 border border-white/5 hover:border-trust-400/50 text-slate-200'}`}
                          >
                            {opt}
                          </button>
                       ))}
                    </div>
                 </div>
              ) : (
                 <div className="text-center animate-in zoom-in duration-300 relative z-10 py-4">
                    <div className={`w-16 h-16 flex items-center justify-center mx-auto mb-4 ${simpleMode ? 'border-4 border-white' : 'bg-emerald-500/20 rounded-full border border-emerald-500/30'}`}>
                       <CheckCircle size={32} className={simpleMode ? 'text-white' : 'text-emerald-400'} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Correct!</h3>
                    <p className={`text-sm mb-6 leading-relaxed p-3 ${simpleMode ? 'border border-white' : 'text-slate-300 bg-slate-800/50 rounded-lg border border-white/5'}`}>
                       {QUIZ_QUESTIONS[0].explanation}
                    </p>
                    <button 
                      onClick={handleCollectReward}
                      disabled={rewardCollected}
                      className={`w-full py-3 font-bold transition-all shadow-lg ${simpleMode ? 'bg-white text-black' : 'bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-xl text-white shadow-emerald-900/20 hover:scale-105'} ${rewardCollected ? 'opacity-50' : ''}`}
                    >
                      {rewardCollected ? "Reward Collected" : "Collect Reward (+5 Trust)"}
                    </button>
                 </div>
              )}
           </AdaptiveCard>
        </section>

        {/* VULNERABLE USER TOGGLE */}
        <section>
           <AdaptiveCard className={`flex items-center justify-between p-4 ${simpleMode ? 'border-2 border-white' : 'bg-slate-800/30'}`}>
              <div className="flex items-center gap-3">
                 <div className={`p-2 rounded-lg ${simpleMode ? 'bg-white text-black' : 'bg-slate-700'}`}>
                    <Heart size={20} className={simpleMode ? 'text-black' : 'text-pink-400'} />
                 </div>
                 <div>
                    <h4 className={`text-sm font-bold ${simpleMode ? 'text-white' : 'text-white'}`}>Simple Mode</h4>
                    <p className="text-[10px] text-slate-400">High contrast, larger text, simplified UI.</p>
                 </div>
              </div>
              <button 
                onClick={() => onToggleSimpleMode(!simpleMode)}
                className={`w-12 h-6 rounded-full transition-colors relative ${simpleMode ? 'bg-pink-500' : 'bg-slate-700'}`}
              >
                <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${simpleMode ? 'translate-x-6' : ''}`} />
              </button>
           </AdaptiveCard>
        </section>

      </div>
    </div>
  );
};

function PhoneIcon(props: any) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}