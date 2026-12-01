import React from 'react';
import { 
  Activity, HeartPulse, BrainCircuit, TrendingUp, QrCode, 
  Stethoscope, Shield, PhoneCall, Map, Bot, Mic, Users, 
  BarChart2, MapPin, FileText, Ambulance
} from 'lucide-react';

const featuresList = [
  { title: "Live BPM Monitoring", icon: Activity, desc: "Real-time electrocardiogram and heart rate tracking with sub-second latency.", color: "text-rose-500", bg: "bg-rose-500/10" },
  { title: "Live SpO2 Monitoring", icon: HeartPulse, desc: "Continuous blood oxygen saturation monitoring via optical sensors.", color: "text-cyan-500", bg: "bg-cyan-500/10" },
  { title: "AI Risk Prediction", icon: BrainCircuit, desc: "Machine learning models analyzing vitals to predict cardiac events before they occur.", color: "text-brand-500", bg: "bg-brand-500/10" },
  { title: "Smart Threshold Adaptation", icon: TrendingUp, desc: "Dynamic baseline calculation that adapts to patient's normal resting vitals.", color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { title: "QR Medical Records", icon: QrCode, desc: "Instant access to patient history via secure encrypted QR codes.", color: "text-purple-500", bg: "bg-purple-500/10" },
  { title: "Doctor Console", icon: Stethoscope, desc: "Centralized command center for cardiologists to monitor multiple remote patients.", color: "text-brand-600", bg: "bg-brand-600/10" },
  { title: "Guardian Console", icon: Shield, desc: "Dedicated portal for family members to view patient status and receive alerts.", color: "text-amber-500", bg: "bg-amber-500/10" },
  { title: "Emergency Response System", icon: PhoneCall, desc: "Automated dispatch and SOS protocols triggered by critical vital drops.", color: "text-red-600", bg: "bg-red-600/10" },
  { title: "Ambulance Routing System", icon: Ambulance, desc: "Real-time traffic-aware routing connecting patients to emergency transport.", color: "text-orange-500", bg: "bg-orange-500/10" },
  { title: "Hospital Routing Engine", icon: Map, desc: "Intelligent selection of nearest equipped hospital based on real-time doctor availability.", color: "text-blue-500", bg: "bg-blue-500/10" },
  { title: "Voice Assistant", icon: Mic, desc: "Hands-free voice commands for emergency responders and doctors.", color: "text-violet-500", bg: "bg-violet-500/10" },
  { title: "AI Assistant", icon: Bot, desc: "Conversational diagnostic assistant powered by advanced medical LLMs.", color: "text-indigo-500", bg: "bg-indigo-500/10" },
  { title: "Multi Patient Monitoring", icon: Users, desc: "Simultaneous triage and monitoring of massive patient populations.", color: "text-teal-500", bg: "bg-teal-500/10" },
  { title: "Historical Analysis", icon: BarChart2, desc: "Long-term trend analysis and retrospective reporting of patient health.", color: "text-sky-500", bg: "bg-sky-500/10" },
  { title: "GPS Tracking", icon: MapPin, desc: "Live geolocation of patients, ambulances, and emergency resources.", color: "text-green-500", bg: "bg-green-500/10" },
  { title: "Report Generation", icon: FileText, desc: "Automated generation of detailed medical reports for hospital admission.", color: "text-slate-500", bg: "bg-slate-500/10" }
];

export default function Features() {
  return (
    <div className="max-w-7xl mx-auto pb-12 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">System Features</h1>
        <p className="text-slate-500 font-medium mt-2">Comprehensive overview of the VitalFlow intelligent healthcare ecosystem.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {featuresList.map((feature, i) => {
          const Icon = feature.icon;
          return (
            <div 
              key={i} 
              className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 group"
            >
              <div className={`w-14 h-14 ${feature.bg} ${feature.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <Icon className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                {feature.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
