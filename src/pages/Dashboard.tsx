import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { 
  Heart, Activity, AlertCircle, ShieldCheck, MapPin, Database, 
  Users, Stethoscope, BarChart2, Calendar, Shield, Cpu, 
  Wifi, Link as LinkIcon, Download, FileText, Bot, Navigation
} from 'lucide-react';
import { useVitals } from '../contexts/VitalsContext';

export default function Dashboard() {
  const { vitals } = useVitals();
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    setHistory(prev => {
      const newHistory = [...prev, {
        time: new Date(vitals.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        bpm: vitals.bpm,
        spo2: vitals.spo2,
        aiScore: vitals.riskScore,
        emergencyActivity: 0 // Default 0 for SAFE state
      }];
      if (newHistory.length > 30) return newHistory.slice(-30);
      return newHistory;
    });
  }, [vitals]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Central Monitoring Hub</h1>
          <p className="text-slate-500 mt-1 font-medium">Real-time system oversight and patient telemetry</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50/80 rounded-2xl text-emerald-700 font-bold border border-emerald-100 shadow-sm backdrop-blur-md">
            <Wifi className="w-4 h-4 animate-pulse" />
            Live Sync Active
          </div>
        </div>
      </div>

      {/* SECTION 1: TOP LIVE STATUS CARDS (8 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* 1. Live Heart Rate */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><Heart className="w-24 h-24 text-rose-500"/></div>
          <div className="flex items-center gap-3 mb-4"><div className="p-2.5 bg-rose-100 text-rose-600 rounded-xl"><Heart className="w-5 h-5 animate-heartbeat"/></div><p className="font-bold text-slate-500 text-sm tracking-wide uppercase">Heart Rate</p></div>
          <div className="flex items-baseline gap-2 relative z-10">
            <p className="text-5xl font-black text-slate-900 tabular-nums tracking-tighter">{vitals.bpm}</p>
            <span className="text-sm font-bold text-slate-500">BPM</span>
          </div>
        </div>

        {/* 2. Live SpO2 */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><Activity className="w-24 h-24 text-cyan-500"/></div>
          <div className="flex items-center gap-3 mb-4"><div className="p-2.5 bg-cyan-100 text-cyan-600 rounded-xl"><Activity className="w-5 h-5"/></div><p className="font-bold text-slate-500 text-sm tracking-wide uppercase">Oxygen (SpO2)</p></div>
          <div className="flex items-baseline gap-2 relative z-10">
            <p className="text-5xl font-black text-slate-900 tabular-nums tracking-tighter">{vitals.spo2}</p>
            <span className="text-sm font-bold text-slate-500">%</span>
          </div>
        </div>

        {/* 3. AI Risk Score */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><AlertCircle className="w-24 h-24 text-amber-500"/></div>
          <div className="flex items-center gap-3 mb-4"><div className="p-2.5 bg-amber-100 text-amber-600 rounded-xl"><Cpu className="w-5 h-5"/></div><p className="font-bold text-slate-500 text-sm tracking-wide uppercase">AI Risk Score</p></div>
          <div className="flex items-baseline gap-2 relative z-10">
            <p className="text-5xl font-black text-slate-900 tabular-nums tracking-tighter">{vitals.riskScore}</p>
            <span className="text-sm font-bold text-slate-500">/ 100</span>
          </div>
        </div>

        {/* 4. Emergency Level */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><ShieldCheck className="w-24 h-24 text-emerald-500"/></div>
          <div className="flex items-center gap-3 mb-4"><div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-xl"><ShieldCheck className="w-5 h-5"/></div><p className="font-bold text-slate-500 text-sm tracking-wide uppercase">Emergency Status</p></div>
          <div className="flex items-baseline gap-2 relative z-10">
            <p className="text-3xl font-black text-emerald-500 tracking-tight">SAFE</p>
          </div>
        </div>

        {/* 5. Live GPS Status */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><MapPin className="w-24 h-24 text-blue-500"/></div>
          <div className="flex items-center gap-3 mb-4"><div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl"><MapPin className="w-5 h-5"/></div><p className="font-bold text-slate-500 text-sm tracking-wide uppercase">Live GPS Status</p></div>
          <div className="relative z-10">
            <p className="text-xl font-black text-slate-900 tracking-tight truncate">Bangalore, IN</p>
            <p className="text-xs font-bold text-emerald-500 mt-1">● Sharing Active</p>
          </div>
        </div>

        {/* 6. Firebase Database Status */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><Database className="w-24 h-24 text-indigo-500"/></div>
          <div className="flex items-center gap-3 mb-4"><div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-xl"><Database className="w-5 h-5"/></div><p className="font-bold text-slate-500 text-sm tracking-wide uppercase">Database Sync</p></div>
          <div className="relative z-10">
            <p className="text-xl font-black text-emerald-600 tracking-tight truncate">Connected</p>
            <p className="text-xs font-bold text-slate-400 mt-1">Realtime DB Active</p>
          </div>
        </div>

        {/* 7. Guardian Status */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><Users className="w-24 h-24 text-purple-500"/></div>
          <div className="flex items-center gap-3 mb-4"><div className="p-2.5 bg-purple-100 text-purple-600 rounded-xl"><Users className="w-5 h-5"/></div><p className="font-bold text-slate-500 text-sm tracking-wide uppercase">Guardian Network</p></div>
          <div className="relative z-10">
            <p className="text-xl font-black text-slate-900 tracking-tight truncate">2 Guardians</p>
            <p className="text-xs font-bold text-emerald-500 mt-1">● Both Online</p>
          </div>
        </div>

        {/* 8. Doctor Status */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><Stethoscope className="w-24 h-24 text-teal-500"/></div>
          <div className="flex items-center gap-3 mb-4"><div className="p-2.5 bg-teal-100 text-teal-600 rounded-xl"><Stethoscope className="w-5 h-5"/></div><p className="font-bold text-slate-500 text-sm tracking-wide uppercase">Assigned Doctor</p></div>
          <div className="relative z-10">
            <p className="text-xl font-black text-slate-900 tracking-tight truncate">Dr. Sarah Jenkins</p>
            <p className="text-xs font-bold text-emerald-500 mt-1">● Monitoring Active</p>
          </div>
        </div>
      </div>

      {/* SECTION 2: LIVE TREND GRAPHS (4 Graphs) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* BPM Trend */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm">
          <div className="flex justify-between items-end mb-6">
            <div><h3 className="text-lg font-bold text-slate-900 tracking-tight">Heart Rate Trend</h3><p className="text-xs font-medium text-slate-500">Live 30-tick window</p></div>
            <Heart className="w-5 h-5 text-rose-500" />
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs><linearGradient id="colorBpm" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/><stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} minTickGap={30} />
                <YAxis domain={[50, 130]} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="bpm" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorBpm)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SpO2 Trend */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm">
          <div className="flex justify-between items-end mb-6">
            <div><h3 className="text-lg font-bold text-slate-900 tracking-tight">Oxygen Trend (SpO2)</h3><p className="text-xs font-medium text-slate-500">Live 30-tick window</p></div>
            <Activity className="w-5 h-5 text-cyan-500" />
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs><linearGradient id="colorSpo2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} minTickGap={30} />
                <YAxis domain={[90, 100]} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="spo2" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorSpo2)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Risk Trend */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm">
          <div className="flex justify-between items-end mb-6">
            <div><h3 className="text-lg font-bold text-slate-900 tracking-tight">AI Risk Evaluation</h3><p className="text-xs font-medium text-slate-500">Live scoring history</p></div>
            <AlertCircle className="w-5 h-5 text-amber-500" />
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs><linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} minTickGap={30} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="aiScore" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorRisk)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Emergency Activity Timeline */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm">
          <div className="flex justify-between items-end mb-6">
            <div><h3 className="text-lg font-bold text-slate-900 tracking-tight">Emergency Activity</h3><p className="text-xs font-medium text-slate-500">SOS activations & alerts</p></div>
            <Shield className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs><linearGradient id="colorEmerg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} minTickGap={30} />
                <YAxis domain={[0, 5]} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
                <Area type="step" dataKey="emergencyActivity" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorEmerg)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* SECTION 3: SYSTEM HEALTH PANEL */}
      <div className="bg-slate-900 rounded-3xl p-8 shadow-xl text-white">
        <h3 className="text-xl font-black mb-6 flex items-center gap-3"><Activity className="w-6 h-6 text-brand-400"/> System Health Diagnostics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          <div className="space-y-2"><p className="text-slate-400 text-xs font-bold uppercase tracking-widest">IoT Sensors</p><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div><span className="font-bold">Online</span></div></div>
          <div className="space-y-2"><p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Firebase</p><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div><span className="font-bold">Connected</span></div></div>
          <div className="space-y-2"><p className="text-slate-400 text-xs font-bold uppercase tracking-widest">GPS Relay</p><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div><span className="font-bold">Active</span></div></div>
          <div className="space-y-2"><p className="text-slate-400 text-xs font-bold uppercase tracking-widest">AI Engine</p><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div><span className="font-bold">Optimized</span></div></div>
          <div className="space-y-2"><p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Guardians</p><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div><span className="font-bold">2 Synced</span></div></div>
          <div className="space-y-2"><p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Doctor</p><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div><span className="font-bold">Monitoring</span></div></div>
        </div>
      </div>

      {/* SECTION 4: QUICK ACTIONS (8 Buttons) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/historical-analysis" className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group">
          <span className="font-bold text-slate-700 group-hover:text-brand-600 transition-colors text-sm">Historical Analysis</span><BarChart2 className="w-5 h-5 text-slate-400 group-hover:text-brand-600"/>
        </Link>
        <Link to="/live-gps-map" className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group">
          <span className="font-bold text-slate-700 group-hover:text-brand-600 transition-colors text-sm">Live GPS Map</span><Navigation className="w-5 h-5 text-slate-400 group-hover:text-brand-600"/>
        </Link>
        <Link to="/doctor-console" className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group">
          <span className="font-bold text-slate-700 group-hover:text-brand-600 transition-colors text-sm">Doctor Console</span><Stethoscope className="w-5 h-5 text-slate-400 group-hover:text-brand-600"/>
        </Link>
        <Link to="/guardian-console" className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group">
          <span className="font-bold text-slate-700 group-hover:text-brand-600 transition-colors text-sm">Guardian Console</span><Shield className="w-5 h-5 text-slate-400 group-hover:text-brand-600"/>
        </Link>
        <Link to="/qr-records" className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group">
          <span className="font-bold text-slate-700 group-hover:text-brand-600 transition-colors text-sm">Generate QR</span><Download className="w-5 h-5 text-slate-400 group-hover:text-brand-600"/>
        </Link>
        <Link to="/reports" className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group">
          <span className="font-bold text-slate-700 group-hover:text-brand-600 transition-colors text-sm">Export PDF</span><FileText className="w-5 h-5 text-slate-400 group-hover:text-brand-600"/>
        </Link>
        <Link to="/ai-assistant" className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group">
          <span className="font-bold text-slate-700 group-hover:text-brand-600 transition-colors text-sm">AI Assistant</span><Bot className="w-5 h-5 text-slate-400 group-hover:text-brand-600"/>
        </Link>
        <Link to="/sos" className="bg-rose-50 p-4 rounded-2xl border border-rose-200 hover:bg-rose-600 hover:border-rose-600 transition-all flex items-center justify-between group shadow-sm">
          <span className="font-bold text-rose-600 group-hover:text-white transition-colors text-sm">SOS Emergency</span><AlertCircle className="w-5 h-5 text-rose-500 group-hover:text-white"/>
        </Link>
      </div>
    </div>
  );
}
