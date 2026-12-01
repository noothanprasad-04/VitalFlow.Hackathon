import React, { useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Download, FileText, Activity, AlertCircle, Heart, Database, Clock, TrendingUp, TrendingDown, ArrowRight, ShieldCheck } from 'lucide-react';

// Enhanced generator spreading data across up to 90 days
const generateHistoricalData = (count: number) => {
  const data = [];
  const now = new Date();
  
  for (let i = count; i >= 0; i--) {
    // Spread across ~90 days
    const time = new Date(now.getTime() - i * (24 * 60 * 60000) * (90 / count));
    
    // Base trends that slowly shift over days
    const dayFactor = Math.sin(i / 10) * 5;
    
    let bpm = Math.floor(Math.random() * 15 + 75 + dayFactor);
    let spo2 = Math.floor(Math.random() * 3 + 96);
    
    if (bpm < 70) bpm = 70;
    if (bpm > 110) bpm = 110;
    if (spo2 < 95) spo2 = 95;
    if (spo2 > 99) spo2 = 99;
    
    let risk = Math.floor(Math.abs(bpm - 75) * 1.5 + Math.abs(spo2 - 99) * 4);
    if (risk < 10) risk = 10 + Math.floor(Math.random() * 5);
    if (risk > 80) risk = 80;
    
    let level = 'Normal';
    if (risk > 40) level = 'Warning';
    if (risk > 70) level = 'Critical';

    const sources = ['ESP32', 'Firebase', 'Simulation'];
    const source = sources[Math.floor(Math.random() * sources.length)];

    data.push({
      id: count - i,
      rawTime: time.getTime(),
      timestamp: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: time.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      displayTime: `${time.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      bpm,
      spo2,
      riskScore: risk,
      level,
      source
    });
  }
  return data;
};

export default function HistoricalAnalysis() {
  const [timeFilter, setTimeFilter] = useState('30 Days');
  
  // Generate 200 records
  const allData = useMemo(() => generateHistoricalData(200), []);

  // Filter Logic
  const filteredData = useMemo(() => {
    const now = Date.now();
    const msPerDay = 24 * 60 * 60 * 1000;
    let cutoff = 0;
    
    if (timeFilter === 'Today') cutoff = now - msPerDay;
    else if (timeFilter === 'Last 7 Days') cutoff = now - 7 * msPerDay;
    else if (timeFilter === '30 Days' || timeFilter === 'Last 30 Days') cutoff = now - 30 * msPerDay;
    else if (timeFilter === 'Last 90 Days') cutoff = now - 90 * msPerDay;
    
    return allData.filter(d => d.rawTime >= cutoff);
  }, [allData, timeFilter]);

  const recentRecords = useMemo(() => [...filteredData].reverse().slice(0, 15), [filteredData]);

  // Analytics Calculations
  const avgBpm = Math.round(filteredData.reduce((acc, curr) => acc + curr.bpm, 0) / (filteredData.length || 1));
  const avgSpo2 = Math.round(filteredData.reduce((acc, curr) => acc + curr.spo2, 0) / (filteredData.length || 1));
  const avgRisk = Math.round(filteredData.reduce((acc, curr) => acc + curr.riskScore, 0) / (filteredData.length || 1));
  
  const maxBpm = filteredData.length ? Math.max(...filteredData.map(d => d.bpm)) : 0;
  const minBpm = filteredData.length ? Math.min(...filteredData.map(d => d.bpm)) : 0;
  const maxRisk = filteredData.length ? Math.max(...filteredData.map(d => d.riskScore)) : 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 font-sans">
      
      {/* HEADER & FILTERS */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Hospital Analytics Dashboard</h1>
          <p className="text-slate-500 mt-1 font-medium">Comprehensive historical telemetry & risk assessment</p>
        </div>
        
        {/* SECTION 7: FILTERS */}
        <div className="flex flex-wrap gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
          {['Today', 'Last 7 Days', '30 Days', 'Last 90 Days', 'Custom Range'].map(f => (
            <button 
              key={f}
              onClick={() => setTimeFilter(f)}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${timeFilter === f ? 'bg-white text-brand-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {f}
            </button>
          ))}
        </div>

      </div>

      {/* SECTION 1: TOP ANALYTICS SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4"><div className="p-3 bg-rose-50 text-rose-500 rounded-2xl"><Heart className="w-6 h-6"/></div><span className="flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg"><TrendingDown className="w-3 h-3"/> 2%</span></div>
          <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Average BPM</p><p className="text-3xl font-black text-slate-900">{avgBpm}</p></div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4"><div className="p-3 bg-cyan-50 text-cyan-500 rounded-2xl"><Activity className="w-6 h-6"/></div><span className="flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg"><TrendingUp className="w-3 h-3"/> 1%</span></div>
          <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Average SpO2</p><p className="text-3xl font-black text-slate-900">{avgSpo2}%</p></div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4"><div className="p-3 bg-amber-50 text-amber-500 rounded-2xl"><AlertCircle className="w-6 h-6"/></div><span className="flex items-center gap-1 text-xs font-bold text-rose-500 bg-rose-50 px-2 py-1 rounded-lg"><TrendingUp className="w-3 h-3"/> 5%</span></div>
          <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Avg AI Risk</p><p className="text-3xl font-black text-slate-900">{avgRisk}/100</p></div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4"><div className="p-3 bg-slate-50 text-slate-600 rounded-2xl"><TrendingUp className="w-6 h-6"/></div></div>
          <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Highest BPM</p><p className="text-3xl font-black text-rose-600">{maxBpm}</p></div>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4"><div className="p-3 bg-slate-50 text-slate-600 rounded-2xl"><TrendingDown className="w-6 h-6"/></div></div>
          <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Lowest BPM</p><p className="text-3xl font-black text-blue-600">{minBpm}</p></div>
        </div>

        <div className="bg-gradient-to-br from-brand-600 to-indigo-600 p-6 rounded-3xl shadow-xl flex flex-col justify-between text-white">
          <div className="flex justify-between items-start mb-4"><div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl border border-white/10"><Database className="w-6 h-6"/></div></div>
          <div><p className="text-xs font-bold text-brand-200 uppercase tracking-widest mb-1">Total Stored</p><p className="text-3xl font-black">{filteredData.length}</p></div>
        </div>
      </div>

      {/* SECTION 2, 3, 4: HISTORICAL TREND GRAPHS */}
      <div className="grid grid-cols-1 gap-8">
        
        {/* BPM Timeline */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-end mb-8 border-b border-slate-100 pb-4">
            <div><h3 className="text-2xl font-black text-slate-900 tracking-tight">Historical BPM Timeline</h3><p className="text-slate-500 font-medium">Detailed continuous heart rate tracking</p></div>
            <div className="p-3 bg-rose-50 text-rose-500 rounded-xl"><Heart className="w-6 h-6" /></div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs><linearGradient id="colorBpmHist" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/><stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} minTickGap={40} />
                <YAxis domain={[60, 120]} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip labelFormatter={(label, payload) => payload?.[0]?.payload?.displayTime || label} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="bpm" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorBpmHist)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* SpO2 Timeline */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-end mb-8 border-b border-slate-100 pb-4">
              <div><h3 className="text-xl font-black text-slate-900 tracking-tight">Oxygen Timeline (SpO2)</h3><p className="text-slate-500 font-medium">Historical saturation trends</p></div>
              <Activity className="w-5 h-5 text-cyan-500" />
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs><linearGradient id="colorSpo2Hist" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} minTickGap={30} />
                  <YAxis domain={[90, 100]} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip labelFormatter={(label, payload) => payload?.[0]?.payload?.displayTime || label} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
                  <Area type="monotone" dataKey="spo2" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorSpo2Hist)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Risk Timeline (With Zones) */}
          <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-xl text-white">
            <div className="flex justify-between items-end mb-8 border-b border-slate-800 pb-4">
              <div><h3 className="text-xl font-black tracking-tight">AI Risk Progression</h3><p className="text-slate-400 font-medium">Digital Twin risk evaluation</p></div>
              <AlertCircle className="w-5 h-5 text-amber-500" />
            </div>
            <div className="h-64 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs><linearGradient id="colorRiskHist" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} minTickGap={30} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  
                  {/* Danger Zones */}
                  <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Critical Zone', fill: '#ef4444', fontSize: 10 }} />
                  <ReferenceLine y={40} stroke="#f59e0b" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Warning Zone', fill: '#f59e0b', fontSize: 10 }} />

                  <Tooltip labelFormatter={(label, payload) => payload?.[0]?.payload?.displayTime || label} contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.3)', fontWeight: 'bold' }} itemStyle={{ color: '#f59e0b' }} />
                  <Area type="monotone" dataKey="riskScore" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorRiskHist)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SECTION 5: RECENT HISTORICAL RECORDS TABLE */}
        <div className="lg:col-span-3 bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
            <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3"><Clock className="w-6 h-6 text-brand-600"/> Recent Records Database</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-100 text-slate-400 text-xs uppercase tracking-widest">
                  <th className="pb-4 font-bold px-2">Timestamp</th>
                  <th className="pb-4 font-bold px-2">BPM</th>
                  <th className="pb-4 font-bold px-2">SpO2</th>
                  <th className="pb-4 font-bold px-2">AI Risk</th>
                  <th className="pb-4 font-bold px-2">Level</th>
                  <th className="pb-4 font-bold px-2">Source</th>
                </tr>
              </thead>
              <tbody className="text-sm font-medium text-slate-700">
                {recentRecords.map((record, idx) => (
                  <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-2 whitespace-nowrap text-slate-500">{record.displayTime}</td>
                    <td className="py-4 px-2 whitespace-nowrap text-rose-600 font-bold">{record.bpm}</td>
                    <td className="py-4 px-2 whitespace-nowrap text-cyan-600 font-bold">{record.spo2}%</td>
                    <td className="py-4 px-2 whitespace-nowrap text-slate-900">{record.riskScore}</td>
                    <td className="py-4 px-2 whitespace-nowrap">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm ${
                        record.level === 'Normal' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                        record.level === 'Warning' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-rose-100 text-rose-700 border border-rose-200'
                      }`}>
                        {record.level}
                      </span>
                    </td>
                    <td className="py-4 px-2 whitespace-nowrap text-slate-400 text-xs font-bold uppercase">{record.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 6: HEALTH INSIGHTS PANEL */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8 border-b border-slate-100 pb-4 flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-brand-600"/> System Insights</h3>
          
          <div className="space-y-6">
            <InsightRow label="Monitoring Duration" value={`${timeFilter}`} highlight />
            <InsightRow label="Highest BPM Event" value={maxBpm.toString()} color="text-rose-600" />
            <InsightRow label="Lowest BPM Event" value={minBpm.toString()} color="text-blue-600" />
            <InsightRow label="Avg Daily SpO2" value={`${avgSpo2}%`} color="text-cyan-600" />
            <InsightRow label="Highest Risk Event" value={`${maxRisk} / 100`} color="text-amber-600" />
            <InsightRow label="Data Confidence" value="99.9%" color="text-emerald-600" />
            
            <button className="w-full mt-8 flex items-center justify-center gap-2 px-6 py-4 bg-slate-50 hover:bg-slate-100 text-brand-700 rounded-2xl font-bold transition-all border border-slate-200">
              Run Deep Analysis <ArrowRight className="w-5 h-5"/>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

function InsightRow({ label, value, color = "text-slate-900", highlight = false }: { label: string, value: string, color?: string, highlight?: boolean }) {
  return (
    <div className={`flex justify-between items-center p-3 rounded-xl ${highlight ? 'bg-brand-50 border border-brand-100' : 'hover:bg-slate-50 transition-colors'}`}>
      <span className={`text-sm font-bold ${highlight ? 'text-brand-700' : 'text-slate-500'}`}>{label}</span>
      <span className={`text-lg font-black ${color}`}>{value}</span>
    </div>
  );
}
