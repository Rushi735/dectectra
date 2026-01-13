import React, { useState, useEffect, useRef } from 'react';
import { Shield, Mail, Lock, Eye, EyeOff, Check, ArrowLeft, AlertCircle, ScanFace, User } from 'lucide-react';
import { signInWithGoogle, signInWithGithub, requestPasswordReset } from '../services/firebase';

interface AuthProps {
  onLogin: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  onRegister: (email: string, password: string, name: string) => Promise<{ success: boolean; message?: string }>;
  onBiometricLogin: () => Promise<boolean>;
  onSocialLogin?: (user: any) => Promise<void>;
}

type AuthMode = 'LOGIN' | 'REGISTER' | 'FORGOT_PASSWORD';

// --- Premium UI Components ---

const useTypewriter = (text: string, speed: number = 50, delay: number = 0) => {
  const [displayText, setDisplayText] = useState('');
  useEffect(() => {
    const startTimeout = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        setDisplayText(text.slice(0, i + 1));
        i++;
        if (i > text.length) clearInterval(interval);
      }, speed);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(startTimeout);
  }, [text, speed, delay]);
  return displayText;
};

const SecurityBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-b from-[#0A1E3C] via-[#121826] to-[#0A1E3C] animate-gradient-y" />
    {/* Animated Grid Overlay */}
    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
    <div className="absolute inset-0 flex items-center justify-center opacity-5 animate-pulse-slow">
      <Shield className="text-white w-[280px] h-[280px] md:w-[360px] md:h-[360px] lg:w-[400px] lg:h-[400px]" />
    </div>
    <div className="absolute top-0 left-0 w-full h-1/2 bg-trust-600/10 blur-[120px]" />
    <div className="absolute bottom-0 right-0 w-full h-1/2 bg-trust-900/20 blur-[100px]" />
  </div>
);

const AnimatedInput = ({ 
  label, 
  icon: Icon, 
  type = "text", 
  value, 
  onChange,
  placeholder,
  inputRef
}: { 
  label: string; 
  icon: any; 
  type?: string; 
  value: string; 
  onChange: (e: any) => void;
  placeholder: string;
  inputRef?: React.RefObject<HTMLInputElement>;
}) => {
  const [focused, setFocused] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPass ? 'text' : 'password') : type;

  return (
    <div className="group space-y-1.5">
      <label className={`text-xs font-semibold ml-1 transition-colors ${focused ? 'text-safe' : 'text-slate-400'}`}>
        {label}
      </label>
      <div className={`relative flex items-center bg-slate-900/50 border rounded-xl transition-all duration-300 ${
        focused 
          ? 'border-safe ring-1 ring-safe/20 shadow-[0_0_15px_rgba(43,166,164,0.1)]' 
          : 'border-slate-700 hover:border-slate-600'
      }`}>
        <div className={`pl-4 pr-3 ${focused ? 'text-safe' : 'text-slate-500'}`}>
          <Icon size={18} />
        </div>
        <input
          ref={inputRef}
          type={inputType}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-transparent border-none outline-none text-white py-3.5 pr-10 text-sm placeholder:text-slate-600"
          placeholder={placeholder}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 p-1 text-slate-500 hover:text-white transition-colors"
          >
            {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
};

const SocialButton = ({ 
  provider, 
  icon,
  onClick 
}: { 
  provider: string; 
  icon: React.ReactNode; 
  onClick: () => void;
}) => (
  <button 
    onClick={onClick}
    aria-label={`Continue with ${provider}`}
    className="flex items-center justify-center space-x-2 w-full py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all active:scale-[0.98] group"
  >
    <div className="w-5 h-5 flex items-center justify-center" aria-hidden="true">
      {icon}
    </div>
    <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
      {provider}
    </span>
  </button>
);

const PasswordStrengthMeter = ({ password }: { password: string }) => {
  // Strength Logic: Length > 8, Special Char, Number, Uppercase
  let strength = 0;
  if (password.length > 7) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  const labels = ["Weak", "Fair", "Good", "Strong", "Excellent"];
  const colors = ["bg-slate-700", "bg-danger", "bg-warning", "bg-safe", "bg-green-400"];
  const activeColor = strength === 0 && password.length > 0 ? "bg-danger" : colors[strength];

  return (
    <div className="mt-3 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex gap-1 h-1">
        {[1, 2, 3, 4].map((i) => (
          <div 
            key={i} 
            className={`flex-1 rounded-full transition-all duration-500 ${i <= strength ? activeColor : 'bg-slate-800'}`} 
          />
        ))}
      </div>
      <div className="flex justify-between items-center px-1">
        <span className={`text-[10px] uppercase font-bold tracking-wider ${strength > 0 ? activeColor.replace('bg-', 'text-') : 'text-slate-500'}`}>
           {password.length > 0 ? labels[strength] : 'Security Strength'}
        </span>
      </div>
    </div>
  );
};

// --- Main Auth Component ---

export const Auth: React.FC<AuthProps> = ({ onLogin, onRegister, onBiometricLogin, onSocialLogin }) => {
  const [mode, setMode] = useState<AuthMode>('LOGIN');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const titleText = useTypewriter("DETECTRA", 100, 200);
  const emailInputRef = useRef<HTMLInputElement>(null);

  // Reset state on mode switch
  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
    setName('');
    setAgreedToTerms(false);
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setIsLoading(true);

    try {
      if (mode === 'LOGIN') {
        const result = await onLogin(email, password);
        if (!result.success) setError(result.message || 'Authentication failed');
      } 
      else if (mode === 'REGISTER') {
        if (!name.trim()) {
           setError("Full Name is required.");
           setIsLoading(false);
           return;
        }
        if (!agreedToTerms) {
          setError("You must agree to the Terms of Service.");
          setIsLoading(false);
          return;
        }
        if (password !== confirmPassword) {
           setError("Passwords do not match.");
           setIsLoading(false);
           return;
        }
        if (password.length < 8) {
           setError("Password must be at least 8 characters.");
           setIsLoading(false);
           return;
        }
        // Auto-login logic handled in App.tsx upon success
        const result = await onRegister(email, password, name);
        if (!result.success) {
          setError(result.message || "Registration failed");
        }
      } 
      else if (mode === 'FORGOT_PASSWORD') {
        if (!email || !email.includes('@')) {
          setError("Enter a valid email address.");
          setIsLoading(false);
          return;
        }
        const res = await requestPasswordReset(email);
        if (res.success) {
          setSuccessMsg(`Reset link sent to ${email}`);
          setTimeout(() => setMode('LOGIN'), 3000);
        } else {
          setError(res.message || "Unable to send reset link.");
        }
      }
    } catch (err) {
      setError("An unexpected system error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometric = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const success = await onBiometricLogin();
      if (!success) setError("Biometric verification unavailable.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSocialLogin = async (provider: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      let result;
      if (provider === 'Google') {
        result = await signInWithGoogle();
      } else if (provider === 'GitHub') {
        result = await signInWithGithub();
      } else {
        throw new Error(`Provider ${provider} not supported`);
      }

      if (result.success && result.user) {
        if (onSocialLogin) {
          await onSocialLogin(result.user);
        } else {
          // Fallback if no handler provided (should not happen with updated App.tsx)
          setError("Social login configuration error.");
        }
      } else {
        // If the error message indicates missing config, provide a helpful message
        if (result.message && (result.message.includes("auth/configuration-not-found") || result.message.includes("auth/api-key-not-valid"))) {
           setError(`Configuration Error: Please update firebase.ts with your ${provider} credentials.`);
        } else {
           setError(result.message || `${provider} login failed.`);
        }
      }
    } catch (e: any) {
      setError(e.message || "Unable to connect to identity provider.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-[#0A1E3C] text-slate-50 min-h-screen">
      <SecurityBackground />
      
      <div className="flex-1 flex flex-col px-6 pt-12 relative z-10 justify-center max-w-md mx-auto w-full">
        
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center">
          <div className="relative group mb-4">
             <div className="absolute inset-0 bg-safe/20 blur-xl rounded-full group-hover:bg-safe/30 transition-all duration-500" />
             <div className="relative w-20 h-20 bg-white/5 rounded-2xl border border-white/20 flex items-center justify-center backdrop-blur-md shadow-2xl">
               <Shield size={40} className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
             </div>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white mb-1">
            {titleText}<span className="animate-blink text-safe">_</span>
          </h1>
          <p className="text-trust-300 font-medium text-sm tracking-widest uppercase opacity-80">Verify Before You Trust</p>
        </div>

        {/* Main Glass Card */}
        <div className="bg-[#121826]/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
           
           {/* Tab Switcher */}
           {mode !== 'FORGOT_PASSWORD' ? (
             <div className="flex p-1 bg-slate-900/60 rounded-xl mb-6 border border-white/5">
                <button 
                  onClick={() => setMode('LOGIN')}
                  className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all duration-300 ${mode === 'LOGIN' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => setMode('REGISTER')}
                  className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all duration-300 ${mode === 'REGISTER' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Sign Up
                </button>
             </div>
           ) : (
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white tracking-tight">Recovery</h2>
                <button onClick={() => setMode('LOGIN')} className="p-2 hover:bg-white/10 rounded-full transition-colors group">
                  <ArrowLeft size={20} className="text-slate-400 group-hover:text-white" />
                </button>
             </div>
           )}

           {/* Feedback Messages */}
           {error && (
             <div className="mb-6 p-3 bg-danger/10 border border-danger/30 rounded-xl flex items-start gap-3 text-sm text-slate-200 animate-shake">
               <AlertCircle size={18} className="text-danger shrink-0 mt-0.5" />
               <span className="leading-snug">{error}</span>
             </div>
           )}

           {successMsg && (
             <div className="mb-6 p-3 bg-safe/10 border border-safe/30 rounded-xl flex items-start gap-3 text-sm text-slate-200 animate-in fade-in slide-in-from-top-2">
               <Check size={18} className="text-safe shrink-0 mt-0.5" />
               <span className="leading-snug">{successMsg}</span>
             </div>
           )}

           <form onSubmit={handleSubmit} className="space-y-4">
             {mode === 'REGISTER' && (
                <AnimatedInput 
                  label="Full Name"
                  icon={User}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                />
             )}

             <AnimatedInput 
               label="Email Address"
               icon={Mail}
               type="email"
               value={email}
               onChange={(e) => setEmail(e.target.value)}
               placeholder="name@organization.com"
               inputRef={emailInputRef}
             />

             {mode !== 'FORGOT_PASSWORD' && (
               <div className="space-y-4">
                 <div className="relative">
                   <AnimatedInput 
                     label="Password"
                     icon={Lock}
                     type="password"
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     placeholder="••••••••••••"
                   />
                   {mode === 'LOGIN' && (
                     <button 
                       type="button" 
                       onClick={() => setMode('FORGOT_PASSWORD')}
                       className="absolute right-0 top-0 text-[10px] font-semibold text-trust-400 hover:text-white transition-colors uppercase tracking-wider"
                     >
                       Forgot?
                     </button>
                   )}
                 </div>

                 {mode === 'REGISTER' && (
                   <>
                      <PasswordStrengthMeter password={password} />
                      <AnimatedInput 
                        label="Confirm Password"
                        icon={Lock}
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••••••"
                      />
                      
                      {/* Standard Terms Checkbox */}
                      <div className="flex items-start gap-3 pt-2">
                        <div className="relative flex items-center">
                          <input 
                            type="checkbox" 
                            id="terms"
                            checked={agreedToTerms}
                            onChange={(e) => setAgreedToTerms(e.target.checked)}
                            className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-slate-600 bg-slate-800 transition-all checked:border-safe checked:bg-safe"
                          />
                          <Check size={14} className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 transition-opacity peer-checked:opacity-100" />
                        </div>
                        <label htmlFor="terms" className="text-xs text-slate-400 cursor-pointer select-none">
                          I agree to the <span className="text-white hover:underline">Terms of Service</span> and <span className="text-white hover:underline">Privacy Policy</span>.
                        </label>
                      </div>
                   </>
                 )}
               </div>
             )}

             <button
               type="submit"
               disabled={isLoading}
               className="w-full relative overflow-hidden group bg-gradient-to-r from-trust-600 to-safe hover:from-trust-500 hover:to-safe/90 py-4 rounded-xl font-bold text-white shadow-lg shadow-trust-900/50 mt-6 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
             >
               <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
               
               {isLoading ? (
                 <span className="flex items-center justify-center gap-2">
                   <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   Processing...
                 </span>
               ) : (
                 <span className="relative flex items-center justify-center gap-2">
                   {mode === 'LOGIN' ? 'Access Dashboard' : mode === 'REGISTER' ? 'Create Account' : 'Send Reset Link'}
                 </span>
               )}
             </button>
           </form>
           
           {/* Social Login Section */}
           {mode !== 'FORGOT_PASSWORD' && (
             <div className="mt-8">
               <div className="relative flex items-center justify-center mb-6">
                 <div className="absolute inset-x-0 h-px bg-white/10" />
                 <span className="relative bg-[#161d2d] px-3 text-[10px] text-slate-500 uppercase tracking-widest font-semibold rounded">
                   Or continue with
                 </span>
               </div>
               
               <div className="grid grid-cols-3 gap-3">
                 <SocialButton 
                   provider="Google"
                   onClick={() => handleSocialLogin('Google')}
                   icon={
                    <svg viewBox="0 0 24 24" className="w-full h-full">
                       <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                       <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                       <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z" fill="#FBBC05" />
                       <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                   }
                 />
                 <SocialButton 
                   provider="GitHub"
                   onClick={() => handleSocialLogin('GitHub')}
                   icon={
                     <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-white">
                       <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                     </svg>
                   }
                 />
                 <SocialButton 
                   provider="Email"
                   onClick={() => { 
                     setMode('LOGIN'); 
                     setTimeout(() => {
                       emailInputRef.current?.focus();
                     }, 100);
                   }}
                   icon={<Mail className="w-full h-full text-white" />}
                 />
               </div>
             </div>
           )}

           {/* Biometric & Footer Actions (Login Only) */}
           {mode === 'LOGIN' && (
             <div className="mt-6 pt-6 border-t border-white/5 text-center">
               <button 
                  onClick={handleBiometric}
                  disabled={isLoading}
                  className="flex flex-col items-center justify-center w-full group py-2"
               >
                  <div className="p-3 bg-slate-800/50 border border-white/5 rounded-2xl group-hover:border-safe/50 group-hover:bg-safe/10 transition-all duration-300 mb-2 shadow-lg">
                    <ScanFace size={28} className="text-slate-400 group-hover:text-safe transition-colors" />
                  </div>
                  <span className="text-xs text-slate-500 font-medium group-hover:text-safe transition-colors">Login with Face ID</span>
               </button>
             </div>
           )}
        </div>
        
        <div className="mt-8 text-center opacity-40 hover:opacity-100 transition-opacity duration-500">
           <p className="text-[10px] font-mono tracking-widest text-slate-500">SECURE ENCLAVE ACTIVE • V1.3.0</p>
        </div>
      </div>
      
      <style>{`
        .animate-blink { animation: blink 1s step-end infinite; }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes shake {
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }
      `}</style>
    </div>
  );
};
