import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BrainCircuit, Activity, Heart, ShieldCheck, CheckCircle2, TrendingUp, Cpu, Lightbulb, Shield, Database } from 'lucide-react';
import { useVitals } from '../contexts/VitalsContext';

// Mock data for the Threshold Evolution Graph
const evolutionData = [
  { day: 'Day 1', bpmHigh: 115, bpmLow: 65, spo2Target: 95 },
  { day: 'Day 2', bpmHigh: 114, bpmLow: 66, spo2Target: 95 },
  { day: 'Day 3', bpmHigh: 112, bpmLow: 68, spo2Target: 96 },
  { day: 'Day 4', bpmHigh: 111, bpmLow: 69, spo2Target: 96 },
  { day: 'Day 5', bpmHigh: 110, bpmLow: 70, spo2Target: 95 }
];

// Mock data for Anomaly History Table
const anomalyHistory = [
  { time: '10:20 AM', metric: 'Heart Rate', value: '108 BPM', decision: 'Within Range', status: 'Normal' },
  { time: '10:40 AM', metric: 'SpO2', value: '96%', decision: 'Within Range', status: 'Normal' },
  { time: '11:15 AM', metric: 'Heart Rate', value: '72 BPM', decision: 'Within Range', status: 'Normal' },
  { time: '12:05 PM', metric: 'SpO2', value: '98%', decision: 'Within Range', status: 'Normal' },
  { time: '12:30 PM', metric: 'Heart Rate', value: '95 BPM', decision: 'Within Range', status: 'Normal' }
];

export default function SmartThreshold() {
  const { vitals } = useVitals();
  
  // Baseline static AI values
  const aiLowBpm = 70;
  const aiHighBpm = 110;
  const aiLowSpo2 = 95;

  const bpmPercentage = Math.min(100, ((vitals.bpm - 50) / (130 - 50)) * 100);
  const spo2Percentage = Math.min(100, vitals.spo2);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 font-sans">
      
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <BrainCircuit className="w-8 h-8 text-brand-600"/> AI Adaptive Monitoring
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Algorithmic learning and digital twin threshold mapping</p>
        </div>
        <div className="px-5 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl font-bold border border-emerald-100 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5"/> AI Engine Active
        </div>
      </div>

      {/* SECTION 1: THRESHOLD CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ThresholdCard 
          icon={<Heart className="w-6 h-6 text-rose-500"/>} 
          title="HR Lower Threshold" 
          value={aiLowBpm + " BPM"} 
          status="Normal" 
          description="Minimum healthy heart rate learned by AI." 
        />
        <ThresholdCard 
          icon={<TrendingUp className="w-6 h-6 text-rose-500"/>} 
          title="HR Upper Threshold" 
          value={aiHighBpm + " BPM"} 
          status="Normal" 
          description="Maximum healthy heart rate learned by AI." 
        />
        <ThresholdCard 
          icon={<Activity className="w-6 h-6 text-cyan-500"/>} 
          title="SpO2 Lower Threshold" 
          value={aiLowSpo2 + "%"} 
          status="Normal" 
          description="Minimum acceptable oxygen level learned by AI." 
        />
        <ThresholdCard 
          icon={<Shield className="w-6 h-6 text-emerald-500"/>} 
          title="Anomaly Detector" 
          value="Active" 
          status="No Anomalies" 
          description="Monitors abnormal BPM and SpO₂ behavior." 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* SECTION 2: LIVE THRESHOLD COMPARISON */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-md transition-all">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8 border-b border-slate-100 pb-4">Live Comparison</h3>
            
            <div className="space-y-10">
              {/* BPM Gauge */}
              <div className="flex flex-col items-center">
                <div className="relative w-48 h-48 mb-6">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                    <circle 
                      cx="50" cy="50" r="45" fill="none" stroke="#f43f5e" strokeWidth="10"
                      strokeDasharray="283" strokeDashoffset={283 - (283 * bpmPercentage) / 100}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-slate-900 tabular-nums tracking-tighter">{vitals.bpm}</span>
                    <span className="text-xs font-bold text-slate-400">BPM</span>
                  </div>
                </div>
                <div className="w-full flex justify-between text-xs font-bold text-slate-400 px-4">
                  <span>AI Min: {aiLowBpm}</span>
                  <span>AI Max: {aiHighBpm}</span>
                </div>
              </div>

              {/* SpO2 Progress */}
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="font-bold text-slate-700">Current SpO2</span>
                  <span className="text-2xl font-black text-cyan-600 tabular-nums">{vitals.spo2}%</span>
                </div>
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden relative">
                  <div className="absolute left-0 top-0 h-full bg-cyan-500 transition-all duration-1000" style={{ width: vitals.spo2 + '%' }}></div>
                  <div className="absolute top-0 bottom-0 border-l-2 border-slate-900 z-10 transition-all" style={{ left: aiLowSpo2 + '%' }} title="AI Minimum"></div>
                </div>
                <p className="text-xs font-bold text-slate-400">Black line indicates AI Minimum Threshold ({aiLowSpo2}%)</p>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: AI EXPLANATION PANEL */}
        <div className="lg:col-span-2 bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-xl text-white flex flex-col">
          <h3 className="text-xl font-black tracking-tight mb-8 border-b border-slate-800 pb-4 flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-amber-400"/> AI Engine Rationalization
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
            <div className="space-y-4">
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700">
                <h4 className="font-bold text-brand-400 mb-2 flex items-center gap-2"><Heart className="w-4 h-4"/> Heart Rate Threshold</h4>
                <p className="text-sm text-slate-300 leading-relaxed font-medium">"The AI analyzed historical BPM data spanning 90 days and determined that values between 70 BPM and 110 BPM represent the normal resting and mild activity states for this specific patient."</p>
              </div>
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700">
                <h4 className="font-bold text-cyan-400 mb-2 flex items-center gap-2"><Activity className="w-4 h-4"/> SpO2 Threshold</h4>
                <p className="text-sm text-slate-300 leading-relaxed font-medium">"The AI learned that oxygen saturation levels above 95% are considered consistently normal. Any sustained drop below this baseline will trigger a predictive warning."</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700">
                <h4 className="font-bold text-emerald-400 mb-2 flex items-center gap-2"><Shield className="w-4 h-4"/> Anomaly Detector</h4>
                <p className="text-sm text-slate-300 leading-relaxed font-medium">"The anomaly engine continuously checks for unusual spikes, sudden drops, or highly unstable patterns in the live vital signs. It cross-references current patterns against the Digital Twin model."</p>
              </div>
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700">
                <h4 className="font-bold text-amber-400 mb-2 flex items-center gap-2"><BrainCircuit className="w-4 h-4"/> Risk Analysis</h4>
                <p className="text-sm text-slate-300 leading-relaxed font-medium">"No abnormal trends have been detected during the selected monitoring period. The patient remains in a highly stable condition."</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4 & 5: EVOLUTION GRAPH & HISTORY TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* SECTION 4: THRESHOLD EVOLUTION GRAPH */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8 border-b border-slate-100 pb-4">Threshold Evolution</h3>
          <p className="text-sm text-slate-500 mb-6 font-medium">Visualizing how the AI dynamically tightens the safety bounds as it learns the patient's baseline.</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={evolutionData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[50, 130]} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="bpmHigh" stroke="#f43f5e" strokeWidth={2} fillOpacity={0.1} fill="#f43f5e" name="High Threshold" />
                <Area type="monotone" dataKey="bpmLow" stroke="#3b82f6" strokeWidth={2} fillOpacity={0.1} fill="#3b82f6" name="Low Threshold" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SECTION 5: ANOMALY HISTORY TABLE */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow flex flex-col">
          <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8 border-b border-slate-100 pb-4">Anomaly History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-100 text-slate-400 text-xs uppercase tracking-widest">
                  <th className="pb-4 font-bold px-2">Timestamp</th>
                  <th className="pb-4 font-bold px-2">Metric</th>
                  <th className="pb-4 font-bold px-2">Value</th>
                  <th className="pb-4 font-bold px-2">AI Decision</th>
                  <th className="pb-4 font-bold px-2">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm font-medium text-slate-700">
                {anomalyHistory.map((record, idx) => (
                  <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-2 whitespace-nowrap text-slate-500">{record.time}</td>
                    <td className="py-4 px-2 whitespace-nowrap font-bold text-slate-800">{record.metric}</td>
                    <td className="py-4 px-2 whitespace-nowrap text-slate-900">{record.value}</td>
                    <td className="py-4 px-2 whitespace-nowrap text-slate-600">{record.decision}</td>
                    <td className="py-4 px-2 whitespace-nowrap">
                      <span className="px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm bg-emerald-100 text-emerald-700 border border-emerald-200">
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION 6: ADAPTIVE AI INSIGHTS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <InsightCard title="Current Health Stability" value="Stable" highlight="bg-emerald-50 text-emerald-600 border-emerald-100" />
        <InsightCard title="AI Confidence Score" value="98.5%" highlight="bg-brand-50 text-brand-600 border-brand-100" />
        <InsightCard title="Risk Prediction Accuracy" value="99.2%" highlight="bg-indigo-50 text-indigo-600 border-indigo-100" />
        <InsightCard title="Adaptive Learning Progress" value="Phase 4/4" highlight="bg-purple-50 text-purple-600 border-purple-100" />
      </div>

    </div>
  );
}

function ThresholdCard({ icon, title, value, status, description }: { icon: React.ReactNode, title: string, value: string, status: string, description: string }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all flex flex-col">
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 bg-slate-50 rounded-2xl">{icon}</div>
        <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
          <CheckCircle2 className="w-3 h-3"/> {status}
        </span>
      </div>
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</h3>
      <p className="text-3xl font-black text-slate-900 mb-4">{value}</p>
      <p className="text-sm text-slate-500 font-medium leading-relaxed">{description}</p>
    </div>
  );
}

function InsightCard({ title, value, highlight }: { title: string, value: string, highlight: string }) {
  return (
    <div className={`p-6 rounded-3xl border ${highlight} shadow-sm flex flex-col justify-between hover:shadow-md transition-all`}>
      <h3 className="text-xs font-bold uppercase tracking-widest mb-2 opacity-80">{title}</h3>
      <p className="text-2xl font-black">{value}</p>
    </div>
  );
}
