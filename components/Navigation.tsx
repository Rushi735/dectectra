import React from 'react';
import { ShieldCheck, LayoutDashboard, History, Settings } from 'lucide-react';
import { ViewState } from '../types';

interface NavigationProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    { view: 'DASHBOARD' as ViewState, icon: LayoutDashboard, label: 'Home' },
    { view: 'VERIFY' as ViewState, icon: ShieldCheck, label: 'Verify' },
    { view: 'HISTORY' as ViewState, icon: History, label: 'History' },
    { view: 'SETTINGS' as ViewState, icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="glass absolute bottom-0 w-full pb-8 pt-4 px-6 flex justify-between items-center z-40 rounded-t-3xl border-t border-white/5 bg-[#121826]/80 backdrop-blur-xl">
      {navItems.map((item) => {
        const isActive = currentView === item.view;
        return (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view)}
            className={`flex flex-col items-center space-y-1 transition-all duration-300 ${isActive ? 'text-trust-400 translate-y-[-2px]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <div className={`p-1 rounded-full ${isActive ? 'bg-trust-900/50' : ''}`}>
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};