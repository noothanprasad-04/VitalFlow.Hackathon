import React from 'react';
import { Clock, AlertTriangle, Activity, CheckCircle2 } from 'lucide-react';
import { useVitals } from '../contexts/VitalsContext';

export default function EmergencyTimeline() {
  const { timelineEvents: events, vitals } = useVitals();

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Emergency Timeline</h1>
          <p className="text-slate-500 mt-1 font-medium">Global chronological log of automated system alerts and interventions.</p>
        </div>
        <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border ${
          vitals.emergencyStatus === 'CRITICAL' ? 'bg-rose-100 text-rose-600 border-rose-200 animate-pulse' :
          vitals.emergencyStatus === 'CRITICAL LOW BPM' ? 'bg-rose-100 text-rose-600 border-rose-200 animate-pulse' :
          vitals.emergencyStatus === 'WARNING' ? 'bg-amber-100 text-amber-600 border-amber-200' :
          'bg-emerald-100 text-emerald-600 border-emerald-200'
        }`}>
          Status: {vitals.emergencyStatus}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
          {events.map((event, index) => (
            <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active animate-fade-in-up">
              {/* Timeline dot */}
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm ${
                event.status === 'CRITICAL' ? 'bg-rose-500' :
                event.status === 'WARNING' ? 'bg-amber-500' :
                'bg-brand-500'
              }`}>
                {event.status === 'CRITICAL' ? <AlertTriangle className="w-4 h-4 text-white" /> :
                 event.status === 'WARNING' ? <Activity className="w-4 h-4 text-white" /> :
                 <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
              
              {/* Timeline Card */}
              <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-2xl border shadow-sm ${
                event.status === 'CRITICAL' ? 'bg-rose-50 border-rose-100' :
                event.status === 'WARNING' ? 'bg-amber-50 border-amber-100' :
                'bg-slate-50 border-slate-100'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className={`w-4 h-4 ${
                      event.status === 'CRITICAL' ? 'text-rose-500' :
                      event.status === 'WARNING' ? 'text-amber-500' :
                      'text-slate-400'
                    }`} />
                    <span className={`text-sm font-bold ${
                      event.status === 'CRITICAL' ? 'text-rose-700' :
                      event.status === 'WARNING' ? 'text-amber-700' :
                      'text-slate-500'
                    }`}>{event.time}</span>
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${
                    event.status === 'CRITICAL' ? 'bg-rose-200 text-rose-800' :
                    event.status === 'WARNING' ? 'bg-amber-200 text-amber-800' :
                    'bg-slate-200 text-slate-700'
                  }`}>
                    {event.status}
                  </span>
                </div>
                <h3 className={`text-lg font-black mt-2 ${
                  event.status === 'CRITICAL' ? 'text-rose-900' :
                  event.status === 'WARNING' ? 'text-amber-900' :
                  'text-slate-800'
                }`}>
                  {event.message}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
