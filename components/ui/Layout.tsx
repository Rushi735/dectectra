import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#121826] text-slate-50 font-sans flex justify-center overflow-hidden">
      <div className="w-full max-w-md bg-[#121826] h-screen flex flex-col relative shadow-2xl">
         {/* Background Ambient Glow */}
         {/* Deep Navy/Teal Top Left - Subtle */}
        <div className="absolute top-[-10%] left-[-20%] w-[80%] h-[40%] bg-[#1A3A6B]/20 rounded-full blur-[100px] pointer-events-none" />
        {/* Deep Plum Bottom Right - Subtle */}
        <div className="absolute bottom-[-10%] right-[-20%] w-[60%] h-[40%] bg-[#802797]/15 rounded-full blur-[80px] pointer-events-none" />
        
        {children}
      </div>
    </div>
  );
};