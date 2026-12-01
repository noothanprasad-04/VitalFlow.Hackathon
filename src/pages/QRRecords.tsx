import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Download, FileText, User, Activity, Heart, ShieldAlert, ArrowLeft, HeartPulse, Clock, FileClock, Share2, Phone } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useVitals } from '../contexts/VitalsContext';

// MOCK DATA ENGINE
const generateChartData = (baseBpm: number, baseSpo2: number, baseRisk: number) => {
  return Array.from({ length: 30 }).map((_, i) => ({
    day: `Day ${i + 1}`,
    bpm: baseBpm + (Math.floor(Math.random() * 15) - 5),
    spo2: baseSpo2 + (Math.floor(Math.random() * 4) - 2),
    risk: baseRisk + (Math.floor(Math.random() * 10) - 5),
  }));
};

const PATIENTS = [
  {
    id: 'PT-001',
    name: 'Arjun',
    age: 45,
    gender: 'Male',
    bloodGroup: 'O+',
    height: '175 cm',
    weight: '78 kg',
    doctor: 'Dr. Rakesh Kumar',
    doctorQual: 'MBBS, MD (Cardiology)',
    guardian: 'Priya Sharma',
    guardianPhone: '+91 98765 43210',
    avgBpm: 82,
    avgSpo2: 97,
    avgRisk: 25,
    highestBpm: 145,
    lowestBpm: 48,
    totalDays: 142,
    chartData: generateChartData(82, 97, 25),
    medicalHistory: [
      { date: '12 Jan 2026', event: 'Minor Tachycardia Episode', severity: 'Moderate', outcome: 'Recovered' },
      { date: '20 Feb 2026', event: 'Low BPM Incident', severity: 'Low', outcome: 'Stable' },
      { date: '15 Mar 2026', event: 'Routine Checkup', severity: 'Normal', outcome: 'Healthy' },
      { date: '08 Apr 2026', event: 'Elevated Risk Alert', severity: 'Moderate', outcome: 'Under Observation' },
    ],
    cardiacEvents: [
      { date: '08 Apr 2026', time: '14:30', event: 'High BPM Warning', bpm: 124, spo2: 96, risk: 45, status: 'WARNING' },
      { date: '12 Jan 2026', time: '09:15', event: 'Emergency SOS', bpm: 145, spo2: 92, risk: 85, status: 'CRITICAL' },
    ]
  },
  {
    id: 'PT-002',
    name: 'Rahul',
    age: 38,
    gender: 'Male',
    bloodGroup: 'B+',
    height: '180 cm',
    weight: '82 kg',
    doctor: 'Dr. Rakesh Kumar',
    doctorQual: 'MBBS, MD (Cardiology)',
    guardian: 'Neha Singh',
    guardianPhone: '+91 91234 56789',
    avgBpm: 75,
    avgSpo2: 98,
    avgRisk: 15,
    highestBpm: 110,
    lowestBpm: 60,
    totalDays: 89,
    chartData: generateChartData(75, 98, 15),
    medicalHistory: [
      { date: '05 Feb 2026', event: 'Routine Cardiac Screening', severity: 'Normal', outcome: 'Healthy' },
      { date: '11 Mar 2026', event: 'Stress Test', severity: 'Normal', outcome: 'Passed' },
    ],
    cardiacEvents: [
      { date: '11 Mar 2026', time: '10:00', event: 'Exercise Stress Peak', bpm: 110, spo2: 98, risk: 20, status: 'SAFE' },
    ]
  },
  {
    id: 'PT-003',
    name: 'Priya',
    age: 42,
    gender: 'Female',
    bloodGroup: 'A-',
    height: '162 cm',
    weight: '65 kg',
    doctor: 'Dr. Rakesh Kumar',
    doctorQual: 'MBBS, MD (Cardiology)',
    guardian: 'Amit Verma',
    guardianPhone: '+91 99887 76655',
    avgBpm: 88,
    avgSpo2: 96,
    avgRisk: 30,
    highestBpm: 135,
    lowestBpm: 65,
    totalDays: 210,
    chartData: generateChartData(88, 96, 30),
    medicalHistory: [
      { date: '10 Nov 2025', event: 'Arrhythmia Detected', severity: 'High', outcome: 'Medication Adjusted' },
      { date: '22 Dec 2025', event: 'Follow-up Visit', severity: 'Low', outcome: 'Improving' },
    ],
    cardiacEvents: [
      { date: '10 Nov 2025', time: '22:45', event: 'Arrhythmia Spike', bpm: 135, spo2: 94, risk: 75, status: 'CRITICAL' },
    ]
  },
  {
    id: 'PT-004',
    name: 'John',
    age: 55,
    gender: 'Male',
    bloodGroup: 'AB+',
    height: '178 cm',
    weight: '90 kg',
    doctor: 'Dr. Rakesh Kumar',
    doctorQual: 'MBBS, MD (Cardiology)',
    guardian: 'Mary Doe',
    guardianPhone: '+91 98765 12345',
    avgBpm: 92,
    avgSpo2: 95,
    avgRisk: 40,
    highestBpm: 150,
    lowestBpm: 70,
    totalDays: 365,
    chartData: generateChartData(92, 95, 40),
    medicalHistory: [
      { date: '01 Jan 2026', event: 'Hypertension Crisis', severity: 'High', outcome: 'Hospitalized' },
      { date: '15 Feb 2026', event: 'Recovery Assessment', severity: 'Moderate', outcome: 'Stable' },
    ],
    cardiacEvents: [
      { date: '01 Jan 2026', time: '18:20', event: 'Hypertension Event', bpm: 150, spo2: 93, risk: 88, status: 'CRITICAL' },
    ]
  }
];

export default function QRRecords() {
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [showTimeline, setShowTimeline] = useState(false);
  
  const { vitals } = useVitals();

  const selectedPatient = PATIENTS.find(p => p.id === selectedPatientId);

  const handleSimulateAction = (actionName: string) => {
    alert(`[Simulation] ${actionName} Executed successfully.`);
  };

  const renderChart = (data: any[], dataKey: string, color: string, yDomain: [number, number]) => (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 0, left: -30, bottom: 0 }}>
          <defs>
            <linearGradient id={`color-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="day" hide />
          <YAxis domain={yDomain} hide />
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', fontSize: '12px', fontWeight: 'bold' }} />
          <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} fill={`url(#color-${dataKey})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  // DIRECTORY VIEW
  if (!selectedPatient) {
    return (
      <div className="space-y-8 max-w-7xl mx-auto pb-12 font-sans">
        <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center">
          <div className="inline-flex bg-brand-50 p-4 rounded-full mb-4">
            <QrCode className="w-10 h-10 text-brand-600"/>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Electronic Health Records Directory</h1>
          <p className="text-slate-500 mt-2 font-medium">Select a patient or scan their QR code to securely access full medical profiles.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PATIENTS.map(patient => (
            <div key={patient.id} onClick={() => setSelectedPatientId(patient.id)} className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer text-center group">
              <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-black shadow-inner">
                {patient.name.charAt(0)}
              </div>
              <h2 className="text-2xl font-black text-slate-900">{patient.name}</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 mb-4">{patient.id}</p>
              
              <div className="bg-brand-50 p-3 rounded-xl border border-brand-100 mb-4 flex justify-center items-center gap-2">
                <span className="text-xs font-bold text-brand-600 uppercase">Blood Group:</span>
                <span className="text-lg font-black text-brand-900">{patient.bloodGroup}</span>
              </div>

              <div className="text-left bg-slate-50 p-3 rounded-xl border border-slate-100 mb-6">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Assigned Doctor</p>
                <p className="text-sm font-black text-slate-800">{patient.doctor}</p>
              </div>

              <div className="bg-white p-4 rounded-3xl shadow-[0_0_20px_rgba(0,0,0,0.05)] border border-slate-100 inline-block transition-transform duration-300 group-hover:scale-105">
                <QRCodeSVG value={`vitalflow://patient/${patient.id}`} size={120} level="H" fgColor="#0f172a" />
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4">Click to Scan & Open EHR</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // PROFILE EHR VIEW
  const isArjun = selectedPatient.id === 'PT-001';
  const currentBpm = isArjun ? vitals.bpm : selectedPatient.chartData[29].bpm;
  const currentSpo2 = isArjun ? vitals.spo2 : selectedPatient.chartData[29].spo2;
  const currentRisk = isArjun ? vitals.riskScore : selectedPatient.chartData[29].risk;
  const currentStatus = isArjun ? vitals.emergencyStatus : (currentBpm > 100 ? 'WARNING' : 'SAFE');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans animate-fade-in-up">
      
      {/* EHR Header */}
      <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-2xl text-white flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5"><User className="w-64 h-64"/></div>
        <div className="relative z-10 flex items-center gap-6">
          <button onClick={() => setSelectedPatientId(null)} className="w-12 h-12 bg-slate-800 hover:bg-slate-700 rounded-full flex items-center justify-center transition-colors">
            <ArrowLeft className="w-6 h-6 text-white"/>
          </button>
          <div>
            <h1 className="text-4xl font-black tracking-tight">{selectedPatient.name}</h1>
            <p className="text-brand-400 font-bold uppercase tracking-widest mt-1">EHR Profile: {selectedPatient.id}</p>
          </div>
        </div>
        <div className="relative z-10 flex gap-4">
          <button onClick={() => handleSimulateAction('Download Patient Report')} className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 rounded-xl font-bold transition-colors flex items-center gap-2 text-sm shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            <Download className="w-4 h-4"/> Report
          </button>
          <button onClick={() => handleSimulateAction('Download Medical PDF')} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-colors flex items-center gap-2 text-sm">
            <FileText className="w-4 h-4"/> PDF
          </button>
          <button onClick={() => handleSimulateAction('Share Patient Record')} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-colors flex items-center gap-2 text-sm">
            <Share2 className="w-4 h-4"/> Share
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* DEMOGRAPHICS PANEL */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4 border-b border-slate-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-brand-600"/> Patient Demographics
            </h3>
            <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
              <div><p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Age</p><p className="font-black text-slate-800">{selectedPatient.age} Yrs</p></div>
              <div><p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Gender</p><p className="font-black text-slate-800">{selectedPatient.gender}</p></div>
              <div><p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Height</p><p className="font-black text-slate-800">{selectedPatient.height}</p></div>
              <div><p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Weight</p><p className="font-black text-slate-800">{selectedPatient.weight}</p></div>
              <div className="col-span-2 bg-brand-50 p-3 rounded-xl mt-2">
                <p className="text-brand-600 font-bold uppercase text-[10px] tracking-widest">Blood Group</p>
                <p className="font-black text-brand-900 text-xl">{selectedPatient.bloodGroup}</p>
              </div>
            </div>
          </div>

          {/* MEDICAL TEAM */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4 border-b border-slate-100 pb-3 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-600"/> Medical & Emergency
            </h3>
            <div className="space-y-4 text-sm">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Assigned Doctor</p>
                <p className="font-black text-slate-800">{selectedPatient.doctor}</p>
                <p className="text-xs font-bold text-slate-500 mt-1">{selectedPatient.doctorQual}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Emergency Contact</p>
                <p className="font-black text-slate-800">{selectedPatient.guardian}</p>
                <p className="text-xs font-bold text-slate-500 mt-1 flex items-center gap-1"><Phone className="w-3 h-3"/> {selectedPatient.guardianPhone}</p>
              </div>
            </div>
          </div>

          {/* LIVE TELEMETRY */}
          <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 shadow-2xl text-white">
            <h3 className="text-lg font-black tracking-tight mb-4 border-b border-slate-700 pb-3 flex items-center gap-2">
              <Activity className="w-5 h-5 text-rose-500"/> Current Live Vitals
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800/80 p-3 rounded-xl">
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">BPM</p>
                <p className="font-black text-2xl text-white">{currentBpm}</p>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-xl">
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">SpO2</p>
                <p className="font-black text-2xl text-white">{currentSpo2}%</p>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-xl">
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Risk Score</p>
                <p className="font-black text-2xl text-white">{currentRisk}</p>
              </div>
              <div className={`p-3 rounded-xl flex flex-col justify-center ${currentStatus === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' : currentStatus === 'WARNING' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                <p className="font-bold uppercase text-[10px] tracking-widest opacity-70">Status</p>
                <p className="font-black text-lg">{currentStatus}</p>
              </div>
            </div>
          </div>
          
          <button onClick={() => handleSimulateAction('View Full History')} className="w-full py-4 bg-white hover:bg-slate-50 border border-slate-200/60 rounded-[2rem] text-brand-600 font-black shadow-lg transition-colors">
            View Full History Dashboard
          </button>

        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* ANALYTICS & CHARTS */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-6 flex items-center gap-2">
              <HeartPulse className="w-6 h-6 text-brand-600"/> Patient Analytics & Historical Trends
            </h3>
            
            {/* Aggregates */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Avg BPM</p>
                <p className="font-black text-lg text-slate-800">{selectedPatient.avgBpm}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Avg SpO2</p>
                <p className="font-black text-lg text-slate-800">{selectedPatient.avgSpo2}%</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Avg Risk</p>
                <p className="font-black text-lg text-slate-800">{selectedPatient.avgRisk}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">High BPM</p>
                <p className="font-black text-lg text-rose-600">{selectedPatient.highestBpm}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Low BPM</p>
                <p className="font-black text-lg text-brand-600">{selectedPatient.lowestBpm}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Total Days</p>
                <p className="font-black text-lg text-slate-800">{selectedPatient.totalDays}</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl">
                <p className="text-xs font-bold text-rose-500 mb-2 flex items-center gap-1"><Heart className="w-3 h-3"/> BPM History</p>
                {renderChart(selectedPatient.chartData, 'bpm', '#f43f5e', [40, 160])}
              </div>
              <div className="bg-white rounded-2xl">
                <p className="text-xs font-bold text-cyan-500 mb-2 flex items-center gap-1"><Activity className="w-3 h-3"/> SpO2 History</p>
                {renderChart(selectedPatient.chartData, 'spo2', '#06b6d4', [90, 100])}
              </div>
              <div className="bg-white rounded-2xl">
                <p className="text-xs font-bold text-amber-500 mb-2 flex items-center gap-1"><ShieldAlert className="w-3 h-3"/> Risk History</p>
                {renderChart(selectedPatient.chartData, 'risk', '#f59e0b', [0, 100])}
              </div>
            </div>
          </div>

          {/* MEDICAL HISTORY TABLE */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-6 flex items-center gap-2">
              <FileClock className="w-6 h-6 text-brand-600"/> Clinical Medical History
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="pb-3 px-2">Date</th>
                    <th className="pb-3 px-2">Clinical Event</th>
                    <th className="pb-3 px-2">Severity</th>
                    <th className="pb-3 px-2">Outcome</th>
                  </tr>
                </thead>
                <tbody className="text-sm font-bold text-slate-700">
                  {selectedPatient.medicalHistory.map((history, idx) => (
                    <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-2 whitespace-nowrap">{history.date}</td>
                      <td className="py-4 px-2 text-slate-900">{history.event}</td>
                      <td className="py-4 px-2">
                        <span className={`px-2 py-1 rounded-md text-[10px] uppercase tracking-wider ${
                          history.severity === 'High' ? 'bg-rose-100 text-rose-700' :
                          history.severity === 'Moderate' ? 'bg-amber-100 text-amber-700' :
                          'bg-emerald-100 text-emerald-700'
                        }`}>
                          {history.severity}
                        </span>
                      </td>
                      <td className="py-4 px-2 text-slate-500">{history.outcome}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* CARDIAC EVENT HISTORY */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-6 flex items-center gap-2">
              <Clock className="w-6 h-6 text-brand-600"/> Cardiac Event Timeline
            </h3>
            <div className="space-y-4">
              {selectedPatient.cardiacEvents.map((event, idx) => (
                <div key={idx} className={`p-4 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                  event.status === 'CRITICAL' ? 'bg-rose-50 border-rose-100' :
                  event.status === 'WARNING' ? 'bg-amber-50 border-amber-100' :
                  'bg-emerald-50 border-emerald-100'
                }`}>
                  <div className="flex gap-4 items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      event.status === 'CRITICAL' ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)]' :
                      event.status === 'WARNING' ? 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]' :
                      'bg-emerald-500 text-white'
                    }`}>
                      <Activity className="w-6 h-6"/>
                    </div>
                    <div>
                      <p className="font-black text-slate-900">{event.event}</p>
                      <p className="text-xs font-bold text-slate-500">{event.date} • {event.time}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center bg-white/60 p-2 rounded-xl">
                      <p className="text-[10px] font-bold uppercase text-slate-400">BPM</p>
                      <p className="font-black text-slate-800">{event.bpm}</p>
                    </div>
                    <div className="text-center bg-white/60 p-2 rounded-xl">
                      <p className="text-[10px] font-bold uppercase text-slate-400">SpO2</p>
                      <p className="font-black text-slate-800">{event.spo2}%</p>
                    </div>
                    <div className="text-center bg-white/60 p-2 rounded-xl">
                      <p className="text-[10px] font-bold uppercase text-slate-400">Risk</p>
                      <p className="font-black text-slate-800">{event.risk}</p>
                    </div>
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
