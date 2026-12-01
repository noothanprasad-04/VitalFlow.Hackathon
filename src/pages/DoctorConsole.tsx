import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Stethoscope, UserCircle, Activity, Heart, ShieldAlert, CheckCircle2, Shield, AlertTriangle } from 'lucide-react';
import { useVitals } from '../contexts/VitalsContext';

type PatientState = {
  id: string;
  name: string;
  bpm: number;
  spo2: number;
  risk: number;
  status: 'SAFE' | 'NORMAL' | 'WARNING' | 'CRITICAL';
  history: any[];
};

export default function DoctorConsole() {
  // Arjun uses our global true simulator
  const { vitals: arjunVitals } = useVitals();

  // Local simulator for other patients
  const [dummyPatients, setDummyPatients] = useState<PatientState[]>([
    { id: 'p2', name: 'Rahul', bpm: 72, spo2: 98, risk: 15, status: 'SAFE', history: [] },
    { id: 'p3', name: 'Priya', bpm: 85, spo2: 97, risk: 25, status: 'NORMAL', history: [] },
    { id: 'p4', name: 'John', bpm: 95, spo2: 95, risk: 45, status: 'WARNING', history: [] },
  ]);

  const [arjunHistory, setArjunHistory] = useState<any[]>([]);

  // Arjun's History Sync
  useEffect(() => {
    setArjunHistory(prev => {
      const newPoint = { 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
        bpm: arjunVitals.bpm, 
        spo2: arjunVitals.spo2, 
        risk: arjunVitals.riskScore 
      };
      const newHistory = [...prev, newPoint];
      if (newHistory.length > 20) return newHistory.slice(-20);
      return newHistory;
    });
  }, [arjunVitals.bpm, arjunVitals.spo2, arjunVitals.riskScore]);

  // Dummy Patients Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setDummyPatients(prev => prev.map(p => {
        let newBpm = p.bpm + (Math.floor(Math.random() * 5) - 2);
        let newSpo2 = p.spo2 + (Math.floor(Math.random() * 3) - 1);
        
        // Boundaries
        if (p.name === 'Rahul') { if (newBpm > 80) newBpm = 80; if (newBpm < 65) newBpm = 65; if (newSpo2 < 97) newSpo2 = 97; }
        if (p.name === 'Priya') { if (newBpm > 95) newBpm = 95; if (newBpm < 75) newBpm = 75; if (newSpo2 < 96) newSpo2 = 96; }
        if (p.name === 'John') { if (newBpm > 105) newBpm = 105; if (newBpm < 85) newBpm = 85; if (newSpo2 < 94) newSpo2 = 94; if (newSpo2 > 96) newSpo2 = 96; }
        if (newSpo2 > 100) newSpo2 = 100;

        const newRisk = Math.floor(Math.abs(newBpm - 75) * 1.5 + Math.abs(newSpo2 - 99) * 4);
        
        const newPoint = { 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
          bpm: newBpm, 
          spo2: newSpo2, 
          risk: newRisk 
        };

        const newHistory = [...p.history, newPoint];
        if (newHistory.length > 20) newHistory.shift();

        return { ...p, bpm: newBpm, spo2: newSpo2, risk: newRisk, history: newHistory };
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Assemble full patient array
  const allPatients = useMemo(() => {
    const arjun: PatientState = {
      id: 'p1',
      name: 'Arjun',
      bpm: arjunVitals.bpm,
      spo2: arjunVitals.spo2,
      risk: arjunVitals.riskScore,
      status: arjunVitals.emergencyStatus as any,
      history: arjunHistory
    };
    return [arjun, ...dummyPatients];
  }, [arjunVitals, arjunHistory, dummyPatients]);

  // Aggregate Insights
  const totalPatients = allPatients.length;
  const criticalCount = allPatients.filter(p => p.status === 'CRITICAL').length;
  const warningCount = allPatients.filter(p => p.status === 'WARNING').length;
  const normalCount = allPatients.filter(p => p.status === 'SAFE' || p.status === 'NORMAL').length;
  
  const avgBpm = Math.round(allPatients.reduce((sum, p) => sum + p.bpm, 0) / totalPatients);
  const avgSpo2 = Math.round(allPatients.reduce((sum, p) => sum + p.spo2, 0) / totalPatients);
  const highestRiskPatient = allPatients.reduce((max, p) => p.risk > max.risk ? p : max, allPatients[0]);

  // Chart Renderer Component to keep code DRY
  const renderChart = (data: any[], dataKey: string, color: string, yDomain: [number, number]) => (
    <div className="h-24 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 0, left: -30, bottom: 0 }}>
          <defs>
            <linearGradient id={`color-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="time" hide />
          <YAxis domain={yDomain} hide />
          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: 'bold' }} />
          <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fill={`url(#color-${dataKey})`} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-12 font-sans">
      
      {/* DOCTOR PROFILE CARD & ALERT PANEL */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center border-4 border-white shadow-md">
              <UserCircle className="w-12 h-12 text-brand-600"/>
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dr. Rakesh Kumar</h1>
              <div className="flex flex-wrap gap-3 mt-2">
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg uppercase tracking-wider">MBBS, MD (Cardiology)</span>
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg uppercase tracking-wider">12 Years Exp.</span>
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg uppercase tracking-wider">Cardiology Ward</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 font-black shadow-sm mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> ONLINE
            </div>
            <p className="text-sm font-bold text-slate-500">Assigned Patients: {totalPatients}</p>
          </div>
        </div>

        {/* EMERGENCY ALERT PANEL */}
        {(criticalCount > 0 || warningCount > 0) && (
          <div className="w-full lg:w-1/3 bg-rose-950 p-8 rounded-[2rem] border border-rose-900 shadow-[0_0_40px_rgba(225,29,72,0.3)] text-white flex flex-col justify-center animate-pulse-slow relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><ShieldAlert className="w-32 h-32"/></div>
            <h3 className="text-xl font-black text-rose-300 tracking-tight mb-1 flex items-center gap-2 relative z-10">
              <AlertTriangle className="w-6 h-6"/> Immediate Attention Required
            </h3>
            <p className="text-3xl font-black mt-2 relative z-10">
              {criticalCount > 0 ? 'CRITICAL DETECTED' : 'WARNING DETECTED'}
            </p>
            <p className="text-rose-200 font-bold mt-1 relative z-10">Highest Risk Patient: {highestRiskPatient.name}</p>
          </div>
        )}
      </div>

      {/* DOCTOR INSIGHTS PANEL */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Total Patients</span>
          <span className="text-3xl font-black text-slate-900">{totalPatients}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-emerald-500 text-xs font-bold uppercase tracking-widest mb-1">Normal</span>
          <span className="text-3xl font-black text-emerald-600">{normalCount}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-amber-500 text-xs font-bold uppercase tracking-widest mb-1">Warning</span>
          <span className="text-3xl font-black text-amber-600">{warningCount}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-rose-500 text-xs font-bold uppercase tracking-widest mb-1">Critical</span>
          <span className="text-3xl font-black text-rose-600">{criticalCount}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Ward Avg BPM</span>
          <span className="text-3xl font-black text-slate-900">{avgBpm}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Ward Avg SpO2</span>
          <span className="text-3xl font-black text-slate-900">{avgSpo2}%</span>
        </div>
      </div>

      {/* PATIENT MONITORING SECTION */}
      <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2 mt-8">
        <Activity className="w-6 h-6 text-brand-600"/> Live Ward Telemetry Matrix
      </h2>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {allPatients.map(patient => (
          <div key={patient.id} className={`p-6 rounded-[2rem] border-2 shadow-lg transition-all duration-500 ${
            patient.status === 'CRITICAL' ? 'bg-rose-50 border-rose-300' :
            patient.status === 'WARNING' ? 'bg-amber-50 border-amber-300' :
            'bg-white border-slate-200'
          }`}>
            
            {/* Patient Header */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-black ${
                  patient.status === 'CRITICAL' ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(225,29,72,0.5)]' :
                  patient.status === 'WARNING' ? 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.5)]' :
                  'bg-emerald-100 text-emerald-700'
                }`}>
                  {patient.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">{patient.name}</h3>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest ${
                    patient.status === 'CRITICAL' ? 'bg-rose-200 text-rose-800' :
                    patient.status === 'WARNING' ? 'bg-amber-200 text-amber-800' :
                    'bg-emerald-200 text-emerald-800'
                  }`}>
                    Status: {patient.status}
                  </span>
                </div>
              </div>

              {/* Vitals Quick View */}
              <div className="flex gap-4">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">BPM</p>
                  <p className="text-2xl font-black text-slate-800 tabular-nums">{patient.bpm}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SpO2</p>
                  <p className="text-2xl font-black text-slate-800 tabular-nums">{patient.spo2}%</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Risk</p>
                  <p className="text-2xl font-black text-slate-800 tabular-nums">{patient.risk}</p>
                </div>
              </div>
            </div>

            {/* Vitals Graphs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/60 p-4 rounded-2xl border border-slate-200/50">
                <p className="text-xs font-bold text-rose-500 mb-2 flex items-center gap-1"><Heart className="w-3 h-3"/> BPM Trend</p>
                {renderChart(patient.history, 'bpm', '#f43f5e', [40, 180])}
              </div>
              <div className="bg-white/60 p-4 rounded-2xl border border-slate-200/50">
                <p className="text-xs font-bold text-cyan-500 mb-2 flex items-center gap-1"><Activity className="w-3 h-3"/> SpO2 Trend</p>
                {renderChart(patient.history, 'spo2', '#06b6d4', [85, 100])}
              </div>
              <div className="bg-white/60 p-4 rounded-2xl border border-slate-200/50">
                <p className="text-xs font-bold text-amber-500 mb-2 flex items-center gap-1"><Shield className="w-3 h-3"/> AI Risk Trend</p>
                {renderChart(patient.history, 'risk', '#f59e0b', [0, 100])}
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
