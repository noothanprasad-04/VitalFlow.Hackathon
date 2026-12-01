import React, { useState } from 'react';
import { Activity, HeartPulse, ChevronRight, ChevronLeft, ShieldAlert } from 'lucide-react';
import { useVitals } from '../../contexts/VitalsContext';

export default function GlobalEmergencyControls() {
  const [isOpen, setIsOpen] = useState(true);
  const [activeMode, setActiveMode] = useState<'NORMAL' | 'LOW_BPM' | 'CRITICAL'>('NORMAL');
  const { setSimulationMode } = useVitals();

  const handleModeChange = (mode: 'NORMAL' | 'LOW_BPM' | 'CRITICAL') => {
    setActiveMode(mode);
    setSimulationMode(mode);
  };

  return (
    <div className={`fixed left-0 top-1/4 z-[100] transition-all duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-[280px]'}`}>
      <div className="bg-slate-900 w-[280px] p-5 rounded-r-3xl shadow-[20px_0_40px_rgba(0,0,0,0.2)] border-y border-r border-slate-700 relative flex flex-col gap-3">
        
        {/* Toggle Button */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="absolute -right-10 top-1/2 -translate-y-1/2 bg-slate-900 w-10 h-16 rounded-r-xl flex items-center justify-center border-y border-r border-slate-700 shadow-xl hover:bg-slate-800 transition-colors"
        >
          {isOpen ? <ChevronLeft className="w-6 h-6 text-slate-400"/> : <ChevronRight className="w-6 h-6 text-brand-400 animate-pulse"/>}
        </button>

        <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-3">
          <ShieldAlert className="w-6 h-6 text-rose-500" />
          <div>
            <h4 className="text-white font-black text-sm uppercase tracking-wider">Demo Control</h4>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Global Simulation</p>
          </div>
        </div>

        {/* Buttons */}
        <button 
          onClick={() => handleModeChange('NORMAL')}
          className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-between border-2 ${
            activeMode === 'NORMAL' 
              ? 'bg-emerald-500 border-emerald-400 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-emerald-900/30 hover:border-emerald-500/50 hover:text-emerald-400'
          }`}
        >
          Normal Mode <Activity className="w-4 h-4" />
        </button>

        <button 
          onClick={() => handleModeChange('LOW_BPM')}
          className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-between border-2 ${
            activeMode === 'LOW_BPM' 
              ? 'bg-amber-500 border-amber-400 text-white shadow-[0_0_20px_rgba(245,158,11,0.3)]' 
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-amber-900/30 hover:border-amber-500/50 hover:text-amber-400'
          }`}
        >
          Low BPM Mode <HeartPulse className="w-4 h-4" />
        </button>

        <button 
          onClick={() => handleModeChange('CRITICAL')}
          className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-between border-2 ${
            activeMode === 'CRITICAL' 
              ? 'bg-rose-600 border-rose-500 text-white shadow-[0_0_20px_rgba(225,29,72,0.4)]' 
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-rose-900/30 hover:border-rose-500/50 hover:text-rose-400'
          }`}
        >
          Critical Mode <ShieldAlert className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
}
