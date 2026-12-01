import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Radio, CheckCircle2, AlertTriangle, User, Activity, Clock, Crosshair, Wifi, HeartPulse } from 'lucide-react';
import { useVitals } from '../contexts/VitalsContext';

// Sapthagiri Hospital Coordinates
const HOSPITAL_COORDS: [number, number] = [13.0645, 77.5050];
const BASE_PATIENT_COORDS: [number, number] = [13.0765, 77.5020];

const STREET_NAMES = [
  "Near Sapthagiri NPS University",
  "Near Chikkabanavara Main Road",
  "Near Hesaraghatta Road",
  "Near Sapthagiri Circle"
];

export default function LiveGPSMap() {
  const { vitals } = useVitals();
  const isEmergency = vitals.emergencyStatus === 'CRITICAL' || vitals.emergencyStatus === 'WARNING';
  
  const [patientCoords, setPatientCoords] = useState<[number, number]>(BASE_PATIENT_COORDS);
  const [trail, setTrail] = useState<[number, number][]>([BASE_PATIENT_COORDS]);
  const [streetIndex, setStreetIndex] = useState(0);
  const [syncTime, setSyncTime] = useState(new Date());

  // Coordinate Simulation Drift (Every 4 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      setPatientCoords(prev => {
        // Drift to simulate movement
        const latDrift = (Math.random() - 0.5) * 0.0003;
        const lngDrift = (Math.random() - 0.5) * 0.0003;
        const newCoords: [number, number] = [prev[0] + latDrift, prev[1] + lngDrift];
        
        // Update trail
        setTrail(prevTrail => {
          const newTrail = [...prevTrail, newCoords];
          if (newTrail.length > 50) return newTrail.slice(-50);
          return newTrail;
        });

        return newCoords;
      });
      
      setStreetIndex(prev => (prev + 1) % STREET_NAMES.length);
      setSyncTime(new Date());
    }, 4000); // 4 Seconds
    return () => clearInterval(interval);
  }, []);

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
    html: `<div class="relative flex items-center justify-center w-6 h-6 transition-transform duration-1000 ease-in-out">
             <div class="absolute w-full h-full rounded-full opacity-40 animate-ping ${isEmergency ? 'bg-rose-500' : 'bg-brand-500'}"></div>
             <div class="relative w-4 h-4 rounded-full border-2 border-white shadow-[0_0_10px_rgba(0,0,0,0.5)] ${isEmergency ? 'bg-rose-600' : 'bg-brand-600'}"></div>
           </div>`,
    className: 'custom-leaflet-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  const hospitalIcon = new L.DivIcon({
    html: `<div class="flex items-center justify-center w-8 h-8 bg-brand-600 text-white rounded-full border-2 border-white shadow-lg shadow-brand-600/40 font-bold text-lg leading-none">+</div>`,
    className: 'custom-leaflet-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 font-sans">
      
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <MapPin className="w-8 h-8 text-brand-600"/> Live GPS Tracking
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Real-time geospatial tracking and automated emergency routing</p>
        </div>
        
        {isEmergency ? (
          <div className="px-6 py-3 bg-rose-600 text-white rounded-xl font-black shadow-[0_0_20px_rgba(225,29,72,0.4)] flex items-center gap-3 animate-pulse">
            <Radio className="w-6 h-6"/> SOS TRACKING ACTIVE
          </div>
        ) : (
          <div className="flex gap-4 items-center">
            <div className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-600 animate-pulse"/> Live Update: 4s
            </div>
            <div className="px-6 py-3 bg-brand-50 text-brand-700 rounded-xl font-black border border-brand-100 shadow-sm flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6"/> GPS CONNECTED & ACTIVE
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: PANELS */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* PATIENT LOCATION PANEL */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden">
            <div className="absolute -top-10 -right-10 opacity-5"><Navigation className="w-48 h-48 text-brand-500"/></div>
            
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-6 border-b border-slate-100 pb-4 flex items-center gap-2 relative z-10">
              <User className="w-5 h-5 text-brand-600"/> Live Location Panel
            </h3>
            
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center bg-brand-50 p-4 rounded-2xl border border-brand-100">
                <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">Patient Name</span>
                <span className="text-xl font-black text-brand-900">Arjun</span>
              </div>
              
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-xs font-bold text-slate-500">Current Area</span>
                <span className="font-bold text-brand-600 text-sm animate-pulse">{STREET_NAMES[streetIndex]}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="bg-slate-50 p-4 rounded-2xl text-slate-800 border border-slate-100">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Latitude</p>
                  <p className="text-base font-black tracking-tighter tabular-nums text-slate-700">{patientCoords[0].toFixed(5)}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl text-slate-800 border border-slate-100">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Longitude</p>
                  <p className="text-base font-black tracking-tighter tabular-nums text-slate-700">{patientCoords[1].toFixed(5)}</p>
                </div>
              </div>

              <div className="my-6 border-t border-slate-100"></div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-500 flex items-center gap-2"><Navigation className="w-4 h-4"/> Movement Status</span>
                  <span className="font-black text-brand-600 bg-brand-50 px-2 py-1 rounded-md">Moving</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-500 flex items-center gap-2"><Activity className="w-4 h-4"/> Tracking Mode</span>
                  <span className="font-black text-slate-900">Real-Time</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-500 flex items-center gap-2"><Wifi className="w-4 h-4"/> GPS Status</span>
                  <span className="font-black text-emerald-600">Connected</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-500 flex items-center gap-2"><Clock className="w-4 h-4"/> Last Updated</span>
                  <span className="font-bold text-slate-900">{syncTime.toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* NEARBY HOSPITAL RECOMMENDATION PANEL */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg relative overflow-hidden">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-brand-600"/> Nearest Hospital
            </h3>
            
            <div className="bg-brand-50 p-4 rounded-2xl border border-brand-100 text-center mb-4">
              <span className="font-black text-brand-900 text-lg">Sapthagiri Hospital</span>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Distance</span>
                <span className="text-xl font-black text-slate-800">{distanceKm} km</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">ETA</span>
                <span className="text-xl font-black text-slate-800">{etaMins} Mins</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-xs font-bold text-slate-500">Status</span>
              <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Available</span>
            </div>
          </div>

          {/* EMERGENCY STATUS PANEL */}
          {isEmergency && (
            <div className="bg-rose-950 p-6 rounded-[2rem] border border-rose-900 shadow-2xl text-rose-100 flex flex-col animate-fade-in-up">
              <h3 className="text-lg font-black tracking-tight mb-4 border-b border-rose-500/30 pb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-500"/> SOS Protocol Active
              </h3>
              
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <div className="bg-rose-600 p-1.5 rounded-full"><CheckCircle2 className="w-3 h-3 text-white"/></div>
                  <span className="font-bold tracking-wide text-sm">GPS Shared With Guardian</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="bg-rose-600 p-1.5 rounded-full"><CheckCircle2 className="w-3 h-3 text-white"/></div>
                  <span className="font-bold tracking-wide text-sm">GPS Shared With Doctor</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="bg-rose-600 p-1.5 rounded-full"><CheckCircle2 className="w-3 h-3 text-white"/></div>
                  <span className="font-bold tracking-wide text-sm">GPS Shared With Ambulance</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="bg-rose-600 p-1.5 rounded-full"><CheckCircle2 className="w-3 h-3 text-white"/></div>
                  <span className="font-bold tracking-wide text-sm">Nearest Hospital Recommendation</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="bg-rose-600 p-1.5 rounded-full"><Radio className="w-3 h-3 text-white animate-pulse"/></div>
                  <span className="font-bold tracking-wide text-sm text-rose-300">Emergency Tracking Active</span>
                </li>
              </ul>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: MAP */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* LEAFLET MAP DISPLAY */}
          <div className="bg-white p-2 rounded-[2.5rem] border border-slate-200/60 shadow-lg h-[800px] relative overflow-hidden group">
            <div className="absolute top-6 left-6 z-[400] bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-200 shadow-md flex items-center gap-2 pointer-events-none transition-opacity">
              <Crosshair className="w-5 h-5 text-brand-600"/> <span className="font-bold text-slate-700 text-sm">Live Movement Trail Active</span>
            </div>
            
            <MapContainer 
              center={[(BASE_PATIENT_COORDS[0] + HOSPITAL_COORDS[0])/2, (BASE_PATIENT_COORDS[1] + HOSPITAL_COORDS[1])/2]} 
              zoom={14} 
              className="w-full h-full rounded-[2rem]"
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              
              {/* Emergency Radar Pulse if critical */}
              {isEmergency && (
                <Circle 
                  center={patientCoords} 
                  pathOptions={{ color: '#e11d48', fillColor: '#e11d48', fillOpacity: 0.1, weight: 1 }} 
                  radius={600} 
                />
              )}

              {/* Distance Line Between Patient and Hospital (Dashed) */}
              <Polyline 
                positions={[patientCoords, HOSPITAL_COORDS]} 
                pathOptions={{ 
                  color: isEmergency ? '#e11d48' : '#94a3b8', 
                  weight: 3, 
                  dashArray: '10, 10',
                  opacity: 0.6 
                }} 
              />

              {/* Patient Live Route Trail */}
              <Polyline 
                positions={trail} 
                pathOptions={{ 
                  color: '#3b82f6', 
                  weight: 5, 
                  opacity: 0.8,
                  lineJoin: 'round'
                }} 
              />

              {/* Hospital Marker */}
              <Marker position={HOSPITAL_COORDS} icon={hospitalIcon}>
                <Tooltip direction="bottom" offset={[0, 15]} className="font-bold text-sm bg-white text-slate-900 border-0 rounded-lg shadow-xl">
                  Sapthagiri Hospital
                </Tooltip>
              </Marker>

              {/* Patient Live Marker */}
              <Marker position={patientCoords} icon={patientIcon}>
                <Tooltip permanent direction="top" offset={[0, -15]} className="custom-tooltip font-bold text-sm bg-slate-900 text-white border-0 rounded-lg shadow-xl">
                  Arjun (Moving)
                </Tooltip>
              </Marker>

            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
