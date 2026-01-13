import React, { useEffect, useState } from 'react';
import { generateTrustChallenge } from '../services/geminiService';
import { ShieldCheck, Timer, AlertTriangle } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';

interface HumanChallengeProps {
  context: string;
  onSuccess: () => void;
  onFailure: () => void;
}

export const HumanChallenge: React.FC<HumanChallengeProps> = ({ context, onSuccess, onFailure }) => {
  const [question, setQuestion] = useState<string>("Initializing secure channel...");
  const [timeLeft, setTimeLeft] = useState(15);
  const [answer, setAnswer] = useState('');
  
  useEffect(() => {
    let mounted = true;
    generateTrustChallenge(context).then(q => {
      if (mounted) setQuestion(q);
    });
    
    const timer = setInterval(() => {
       setTimeLeft(prev => {
         if (prev <= 1) {
           clearInterval(timer);
           onFailure();
           return 0;
         }
         return prev - 1;
       });
    }, 1000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [context, onFailure]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim().length > 2) {
      onSuccess();
    }
  };

  // Dynamic Color Logic: Sapphire -> Amber -> Violet
  const getTimerColor = () => {
    if (timeLeft > 10) return 'border-trust-500 text-trust-400';
    if (timeLeft > 5) return 'border-warning text-warning';
    return 'border-danger text-danger animate-pulse';
  };

  return (
    <div className="absolute inset-0 z-[60] bg-[#121826]/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
       <div className="mb-8 relative">
         <div className={`w-28 h-28 rounded-full border-4 flex items-center justify-center transition-colors duration-500 ${getTimerColor()}`}>
            <span className="text-5xl font-bold font-mono text-white">{timeLeft}</span>
         </div>
         <div className="absolute -top-2 -right-2 bg-slate-900 rounded-full p-2 border border-slate-700">
            <Timer size={24} className={timeLeft <= 5 ? 'text-danger' : 'text-trust-400'} />
         </div>
       </div>

       <h2 className="text-2xl font-bold text-center mb-2 text-white">Security Verification</h2>
       <p className="text-center text-slate-400 mb-8 max-w-xs text-sm">
         Unusual activity detected. Please verify your identity.
       </p>

       <GlassCard className="w-full mb-6 border-l-4 border-l-warning bg-warning/5">
         <div className="flex items-start space-x-3">
            <AlertTriangle className="text-warning shrink-0 mt-1" size={20} />
            <div>
              <p className="text-xs uppercase tracking-wider text-warning font-bold mb-1">Challenge Question</p>
              <p className="text-lg font-medium text-slate-100">{question}</p>
            </div>
         </div>
       </GlassCard>

       <form onSubmit={handleSubmit} className="w-full">
         <input
           type="text"
           value={answer}
           onChange={(e) => setAnswer(e.target.value)}
           placeholder="Type answer here..."
           className="w-full bg-slate-800/50 border border-slate-600 rounded-xl p-4 text-lg outline-none focus:border-trust-500 mb-6 text-slate-50 placeholder:text-slate-600 transition-colors focus:bg-slate-800"
           autoFocus
         />
         
         <div className="flex gap-4">
           <button 
             type="button" 
             onClick={onFailure}
             className="flex-1 py-4 rounded-xl font-semibold text-danger bg-danger/10 hover:bg-danger/20 border border-danger/30 transition-colors"
           >
             Deny
           </button>
           <button 
             type="submit"
             className="flex-1 py-4 rounded-xl font-bold bg-gradient-to-r from-trust-700 to-trust-500 hover:from-trust-600 hover:to-trust-400 text-white shadow-lg shadow-trust-900/50 transition-all active:scale-[0.98]"
           >
             Verify Identity
           </button>
         </div>
       </form>
    </div>
  );
};
