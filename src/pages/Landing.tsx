import React from 'react';
import { HeartPulse, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-blue-50 text-slate-900 font-sans flex flex-col relative overflow-hidden">
      
      <nav className="absolute top-0 left-0 w-full z-50 flex items-center justify-between px-8 lg:px-16 py-8">
        <div className="flex items-center gap-3">
          <div className="bg-brand-600 p-2.5 rounded-2xl shadow-lg">
            <HeartPulse className="w-7 h-7 text-white" />
          </div>
          <span className="text-xl font-black tracking-tight text-slate-900">VITALFLOW</span>
        </div>
      </nav>

      <main className="flex-1 flex flex-col lg:flex-row relative z-10 w-full">
        
        {/* Left Side: Typography */}
        <div className="w-full lg:w-5/12 flex flex-col justify-center px-8 lg:px-24 pt-32 lg:pt-0 z-20">
          <h1 className="text-6xl lg:text-8xl font-black tracking-tighter text-slate-900 mb-6 drop-shadow-sm leading-tight">
            VITALFLOW
          </h1>
          <p className="text-lg lg:text-xl font-bold text-slate-500 max-w-md mb-12 tracking-wide leading-relaxed border-l-4 border-brand-500 pl-4">
            AI-Powered Smart Healthcare Monitoring & Emergency Response Platform
          </p>
          
          <div>
            <button 
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-full font-black shadow-2xl hover:bg-slate-800 transition-all text-lg group"
            >
              Launch VitalFlow <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right Side: Simple Image with enhanced visuals */}
        <div className="w-full lg:w-7/12 relative flex items-center justify-center p-8">
          
          {/* Enhanced Blue Glow Behind Heart */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-500/30 rounded-full blur-[120px] -z-10 animate-pulse"></div>
          
          {/* Floating Wrapper */}
          <style>
            {`
              @keyframes custom-float {
                0% { transform: translateY(-10px); }
                50% { transform: translateY(10px); }
                100% { transform: translateY(-10px); }
              }
              .animate-custom-float {
                animation: custom-float 4s ease-in-out infinite;
              }

              @keyframes strict-heartbeat {
                0% { transform: scale(1); }
                15% { transform: scale(1.08); }
                30% { transform: scale(1); }
                45% { transform: scale(1.04); }
                60% { transform: scale(1); }
                100% { transform: scale(1); }
              }
              .animate-strict-heartbeat {
                animation: strict-heartbeat 1s infinite cubic-bezier(0.25, 0.46, 0.45, 0.94);
              }
            `}
          </style>

          <div className="animate-custom-float relative z-10 w-full flex justify-center">
            <img 
              src="/3d-heart.png" 
              alt="Anatomical Heart" 
              className="w-full max-w-[650px] lg:max-w-[750px] object-contain drop-shadow-[0_20px_50px_rgba(14,165,233,0.3)] animate-strict-heartbeat"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        </div>
        
      </main>

    </div>
  );
}
