import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Shield, CheckCircle2, AlertTriangle, User, Activity, Clock, MessageSquare, Phone, Navigation, Radio } from 'lucide-react';
import { useVitals } from '../contexts/VitalsContext';

// Sapthagiri Coordinates
const HOSPITAL_COORDS: [number, number] = [13.0645, 77.5050];
const BASE_PATIENT_COORDS: [number, number] = [13.0765, 77.5020];

export default function GuardianConsole() {
  const { vitals } = useVitals();
  const isEmergency = vitals.emergencyStatus === 'CRITICAL' || vitals.emergencyStatus === 'WARNING';
  
  const [patientCoords, setPatientCoords] = useState<[number, number]>(BASE_PATIENT_COORDS);
  const [trail, setTrail] = useState<[number, number][]>([BASE_PATIENT_COORDS]);
  const [syncTime, setSyncTime] = useState(new Date());

  const [alerts, setAlerts] = useState([
    { time: new Date().toLocaleTimeString(), type: 'System Initialized', status: 'Success', recipient: 'System' }
  ]);
  const [hasTriggeredEmergency, setHasTriggeredEmergency] = useState(false);

  // Map Drift Simulator (4 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      setPatientCoords(prev => {
        const latDrift = (Math.random() - 0.5) * 0.0003;
        const lngDrift = (Math.random() - 0.5) * 0.0003;
        const newCoords: [number, number] = [prev[0] + latDrift, prev[1] + lngDrift];
        
        setTrail(prevTrail => {
          const newTrail = [...prevTrail, newCoords];
          if (newTrail.length > 50) return newTrail.slice(-50);
          return newTrail;
        });

        return newCoords;
      });
      setSyncTime(new Date());
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Emergency Alert Spawner
  useEffect(() => {
    if (isEmergency && !hasTriggeredEmergency) {
      setHasTriggeredEmergency(true);
      const now = new Date().toLocaleTimeString();
      setAlerts(prev => [
        { time: now, type: 'Emergency Alert', status: 'Sent', recipient: 'Guardian' },
        { time: now, type: 'GPS Shared', status: 'Sent', recipient: 'Doctor' },
        { time: now, type: 'SOS Activated', status: 'Success', recipient: 'Emergency Team' },
        ...prev
      ]);
    } else if (!isEmergency && hasTriggeredEmergency) {
      setHasTriggeredEmergency(false);
      setAlerts(prev => [
        { time: new Date().toLocaleTimeString(), type: 'Status Normal', status: 'Resolved', recipient: 'All' },
        ...prev
      ]);
    }
  }, [isEmergency, hasTriggeredEmergency]);

  // Distance Calculator
  const calcDistance = (p1: [number, number], p2: [number, number]) => {
    const R = 6371;
    const dLat = (p2[0] - p1[0]) * Math.PI / 180;
    const dLon = (p2[1] - p1[1]) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(p1[0] * Math.PI / 180) * Math.cos(p2[0] * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(2);
  };

  const distanceKm = calcDistance(patientCoords, HOSPITAL_COORDS);
  const etaMins = Math.max(1, Math.round((parseFloat(distanceKm) / 30) * 60));

  // Custom Markers
  const patientIcon = new L.DivIcon({
    html: `<div class="relative flex items-center justify-center w-6 h-6 transition-transform duration-1000">
             <div class="absolute w-full h-full rounded-full opacity-40 animate-ping ${isEmergency ? 'bg-rose-500' : 'bg-brand-500'}"></div>
             <div class="relative w-4 h-4 rounded-full border-2 border-white shadow-[0_0_10px_rgba(0,0,0,0.5)] ${isEmergency ? 'bg-rose-600' : 'bg-brand-600'}"></div>
           </div>`,
    className: 'custom-leaflet-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto pb-12 font-sans">
      
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Shield className="w-8 h-8 text-brand-600"/> Guardian Console
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Remote monitoring and emergency intervention access for designated family members</p>
        </div>
        
        {isEmergency ? (
          <div className="px-6 py-3 bg-rose-600 text-white rounded-xl font-black shadow-[0_0_20px_rgba(225,29,72,0.4)] flex items-center gap-3 animate-pulse">
            <AlertTriangle className="w-6 h-6"/> EMERGENCY DETECTED - ROUTING ASSISTANCE
          </div>
        ) : (
          <div className="px-6 py-3 bg-emerald-50 text-emerald-700 rounded-xl font-black border border-emerald-100 shadow-sm flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6"/> SYSTEM SECURE
          </div>
        )}
      </div>

      {/* TOP PANELS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* PATIENT OVERVIEW */}
        <div className={`p-6 rounded-[2rem] border-2 shadow-sm transition-colors duration-500 ${isEmergency ? 'bg-rose-50 border-rose-200' : 'bg-white border-slate-200/60'}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-xl ${isEmergency ? 'bg-rose-200 text-rose-700' : 'bg-brand-100 text-brand-600'}`}><User className="w-5 h-5"/></div>
            <h3 className="font-black text-slate-900">Arjun</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Heart Rate</p>
              <p className={`text-2xl font-black ${isEmergency ? 'text-rose-600' : 'text-slate-800'}`}>{vitals.bpm}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Oxygen</p>
              <p className="text-2xl font-black text-slate-800">{vitals.spo2}%</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Risk</p>
              <p className="text-2xl font-black text-slate-800">{vitals.riskScore}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</p>
              <p className={`text-lg font-black ${isEmergency ? 'text-rose-600' : 'text-emerald-600'}`}>{vitals.emergencyStatus}</p>
            </div>
          </div>
        </div>

        {/* SMS ALERT PANEL */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-black text-slate-900 mb-4 flex items-center gap-2"><Phone className="w-5 h-5 text-slate-400"/> Primary Contact</h3>
            <p className="text-sm font-bold text-slate-500 mb-1">Guardian Phone Number</p>
            <p className="text-xl font-black text-slate-900 tracking-wider">+91 98765 43210</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 mt-4">
            <p className="text-xs font-bold text-slate-500 mb-1 flex items-center gap-2"><MessageSquare className="w-3 h-3"/> Last Alert Sent</p>
            <p className="text-sm font-black text-slate-800">{alerts[0]?.time} - {alerts[0]?.type}</p>
          </div>
        </div>

        {/* LOCATION SHARING STATUS */}
        <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 shadow-xl text-white md:col-span-2">
          <h3 className="font-black mb-4 flex items-center gap-2"><Navigation className="w-5 h-5 text-brand-400"/> Live Distribution Network</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 p-4 rounded-2xl flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400"/>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Guardian</p>
                <p className="font-bold">Shared</p>
              </div>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-2xl flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400"/>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Doctor</p>
                <p className="font-bold">Shared</p>
              </div>
            </div>
            <div className={`p-4 rounded-2xl flex items-center gap-3 transition-colors ${isEmergency ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800/50'}`}>
              {isEmergency ? <Radio className="w-5 h-5 text-rose-400 animate-pulse"/> : <CheckCircle2 className="w-5 h-5 text-emerald-400"/>}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Emergency Team</p>
                <p className="font-bold">{isEmergency ? 'ACTIVE' : 'Standby'}</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT: MAP */}
        <div className="lg:col-span-2 bg-white p-2 rounded-[2.5rem] border border-slate-200/60 shadow-lg h-[600px] relative overflow-hidden group">
          <div className="absolute top-6 left-6 z-[400] bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-200 shadow-md flex items-center gap-2 pointer-events-none">
            <MapPin className="w-5 h-5 text-brand-600"/> 
            <span className="font-bold text-slate-700 text-sm">Arjun - Live GPS Tracking</span>
          </div>

          <div className="absolute bottom-6 left-6 z-[400] bg-white/90 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-200 shadow-md pointer-events-none">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Nearest Hospital</p>
            <p className="font-black text-slate-800 mb-1">Sapthagiri Hospital</p>
            <div className="flex gap-4 text-sm font-bold mt-2">
              <span className="text-brand-600">{distanceKm} km</span>
              <span className="text-amber-600">{etaMins} mins ETA</span>
            </div>
          </div>
          
          <MapContainer center={BASE_PATIENT_COORDS} zoom={15} className="w-full h-full rounded-[2rem]" zoomControl={false}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
            
            {isEmergency && <Circle center={patientCoords} pathOptions={{ color: '#e11d48', fillColor: '#e11d48', fillOpacity: 0.1, weight: 1 }} radius={400} />}

            {/* Trail */}
            <Polyline positions={trail} pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.8 }} />

            {/* Marker */}
            <Marker position={patientCoords} icon={patientIcon}>
              <Tooltip permanent direction="top" offset={[0, -15]} className="custom-tooltip font-bold text-sm bg-slate-900 text-white border-0 rounded-lg shadow-xl">
                Arjun (Moving)
              </Tooltip>
            </Marker>
          </MapContainer>
        </div>

        {/* RIGHT: ALERT HISTORY */}
        <div className="lg:col-span-1 bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col h-[600px]">
          <h3 className="font-black text-slate-900 mb-4 border-b border-slate-100 pb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-slate-400"/> Alert History
          </h3>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {alerts.map((alert, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-slate-400">{alert.time}</span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    alert.status === 'Success' ? 'bg-emerald-100 text-emerald-700' :
                    alert.status === 'Sent' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-200 text-slate-700'
                  }`}>
                    {alert.status}
                  </span>
                </div>
                <p className="font-black text-slate-800 text-sm">{alert.type}</p>
                <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <User className="w-3 h-3"/> {alert.recipient}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
