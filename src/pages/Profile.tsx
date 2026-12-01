import React from 'react';
import { User, Activity, Clock, ShieldAlert, HeartPulse, FileText, Stethoscope, Phone } from 'lucide-react';
import { useVitals } from '../contexts/VitalsContext';

const MEDICAL_HISTORY = [
  { date: '02 May 2026', event: 'Cardiology Review', status: 'Stable', type: 'Normal' },
  { date: '18 Apr 2026', event: 'AI Risk Alert Generated', risk: 72, status: 'Observation', type: 'Warning' },
  { date: '05 Mar 2026', event: 'Low BPM Event', bpm: 55, status: 'Warning', type: 'Warning' },
  { date: '10 Feb 2026', event: 'Elevated BPM Episode', bpm: 124, status: 'Warning', type: 'Warning' },
  { date: '15 Jan 2026', event: 'Routine Health Checkup', status: 'Normal', type: 'Normal' },
];

export default function Profile() {
  const { vitals } = useVitals();

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 font-sans animate-fade-in-up">
      
      {/* HEADER */}
      <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-2xl text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5"><User className="w-64 h-64"/></div>
        
        <div className="relative z-10 flex items-center gap-6">
          <div className="w-24 h-24 bg-brand-500 rounded-full flex items-center justify-center text-4xl font-black border-4 border-slate-800 shadow-xl">
            A
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight">Arjun</h1>
            <div className="flex gap-3 mt-2">
              <span className="px-3 py-1 bg-slate-800 rounded-md text-xs font-bold text-slate-300 uppercase tracking-widest border border-slate-700">ID: VF-2026-001</span>
              <span className="px-3 py-1 bg-brand-500/20 text-brand-400 rounded-md text-xs font-bold uppercase tracking-widest border border-brand-500/30">Monitoring Since: Jan 2026</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* DEMOGRAPHICS */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4 border-b border-slate-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-brand-600"/> Patient Demographics
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Age</span>
                <span className="font-black text-slate-900">22</span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Gender</span>
                <span className="font-black text-slate-900">Male</span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Height</span>
                <span className="font-black text-slate-900">175 cm</span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Weight</span>
                <span className="font-black text-slate-900">72 kg</span>
              </div>
              <div className="bg-brand-50 p-4 rounded-xl border border-brand-100 flex justify-between items-center">
                <span className="text-brand-600 font-bold uppercase text-[10px] tracking-widest">Blood Group</span>
                <span className="font-black text-brand-900 text-xl">O+</span>
              </div>
            </div>
          </div>

          {/* MEDICAL TEAM & CONTACT */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4 border-b border-slate-100 pb-3 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-600"/> Assigned Team & Contacts
            </h3>
            <div className="space-y-4 text-sm">
              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                <p className="text-emerald-600 font-bold uppercase text-[10px] tracking-widest mb-1 flex items-center gap-1"><Stethoscope className="w-3 h-3"/> Assigned Doctor</p>
                <p className="font-black text-emerald-950 text-lg">Dr. Rakesh Kumar</p>
                <p className="text-xs font-bold text-emerald-700 mt-1">MBBS, MD (Cardiology)</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mb-1 flex items-center gap-1"><User className="w-3 h-3"/> Guardian Contact</p>
                <p className="font-black text-slate-900">Ramesh Kumar</p>
                <p className="text-xs font-bold text-slate-500 mt-1 flex items-center gap-2"><Phone className="w-3 h-3"/> +91 XXXXXXXXXX</p>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* LIVE TELEMETRY DASHBOARD */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <HeartPulse className="w-6 h-6 text-brand-600"/> Live Vitals Telemetry
              </h3>
              <span className={`px-4 py-1 rounded-full text-xs font-black tracking-widest uppercase border ${
                vitals.emergencyStatus === 'CRITICAL' ? 'bg-rose-100 text-rose-700 border-rose-200 animate-pulse' :
                vitals.emergencyStatus === 'WARNING' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                'bg-emerald-100 text-emerald-700 border-emerald-200'
              }`}>
                {vitals.emergencyStatus}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center shadow-inner">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mb-2">Current BPM</span>
                <span className={`text-4xl font-black ${
                  vitals.emergencyStatus === 'CRITICAL' ? 'text-rose-600' : 
                  vitals.emergencyStatus === 'WARNING' ? 'text-amber-500' : 'text-slate-800'
                }`}>{vitals.bpm}</span>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center shadow-inner">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mb-2">Current SpO2</span>
                <span className="text-4xl font-black text-slate-800">{vitals.spo2}%</span>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center shadow-inner">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mb-2">Current AI Risk</span>
                <span className={`text-4xl font-black ${
                  vitals.riskScore >= 80 ? 'text-rose-600' : 
                  vitals.riskScore >= 40 ? 'text-amber-500' : 'text-slate-800'
                }`}>{vitals.riskScore}</span>
              </div>
            </div>
          </div>

          {/* MEDICAL HISTORY TIMELINE */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8 flex items-center gap-2">
              <FileText className="w-6 h-6 text-brand-600"/> Clinical Medical History
            </h3>
            
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              {MEDICAL_HISTORY.map((history, idx) => (
                <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  {/* Timeline dot */}
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-slate-200 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-md ${
                    history.type === 'Warning' ? 'bg-amber-400' : 'bg-brand-500'
                  }`}>
                    {history.type === 'Warning' ? <Activity className="w-4 h-4 text-white"/> : <Clock className="w-4 h-4 text-white"/>}
                  </div>
                  
                  {/* Timeline Card */}
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-slate-100 bg-slate-50 shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-400">{history.date}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        history.status === 'Warning' ? 'bg-amber-100 text-amber-700' :
                        history.status === 'Observation' ? 'bg-blue-100 text-blue-700' :
                        'bg-emerald-100 text-emerald-700'
                      }`}>
                        {history.status}
                      </span>
                    </div>
                    <h4 className="font-black text-slate-800 text-sm">{history.event}</h4>
                    {(history.bpm || history.risk) && (
                      <div className="mt-3 flex gap-2">
                        {history.bpm && <span className="text-xs font-bold text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-200">BPM: {history.bpm}</span>}
                        {history.risk && <span className="text-xs font-bold text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-200">Risk: {history.risk}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
