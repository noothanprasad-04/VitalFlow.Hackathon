import React, { useState, useEffect, useRef } from 'react';
import { PhoneCall, AlertTriangle, Navigation, MapPin, CheckCircle2, User, Activity, Clock, Shield, Car, HeartPulse, Hospital, Route as RouteIcon, Wifi, BrainCircuit, TrafficCone, Radio, Smartphone, Bug, BellRing, Mail, Stethoscope, X, ActivitySquare, HelpCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useVitals } from '../contexts/VitalsContext';

// Verified Real-World Coordinates
const SAPTHAGIRI_COORDS: [number, number] = [13.07054, 77.5027];
const NRR_COORDS: [number, number] = [13.0645, 77.5125];
const PRAKRIYA_COORDS: [number, number] = [13.0415, 77.5145];
const BASE_PATIENT_COORDS: [number, number] = [13.0785, 77.5020];
const DEPOT_COORDS: [number, number] = [13.0900, 77.4900];

type DispatchPhase = 'IDLE' | 'TO_PATIENT' | 'PICKED_UP' | 'DECIDING' | 'TO_HOSPITAL' | 'ARRIVED';
type HospitalTier = 'PRIMARY' | 'SECONDARY' | 'TERTIARY' | 'PENDING';

const createCustomIcon = (color: string, iconHtml: string) => {
  return L.divIcon({
    className: 'custom-icon',
    html: `<div style="background-color: ${color}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; box-shadow: 0 4px 15px rgba(0,0,0,0.3); border: 3px solid white; transition: all 0.3s ease;">${iconHtml}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
};

const sapthagiriIcon = createCustomIcon('#22c55e', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>');
const nrrIcon = createCustomIcon('#f97316', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>');
const prakriyaIcon = createCustomIcon('#ef4444', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>');
const patientIcon = createCustomIcon('#ef4444', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>');
const ambulanceIcon = createCustomIcon('#0ea5e9', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>');

// Haversine distance calculation in KM
const calcDistance = (coords1: [number, number], coords2: [number, number]) => {
  if (!coords1 || !coords2) return 0;
  const R = 6371;
  const dLat = (coords2[0] - coords1[0]) * Math.PI / 180;
  const dLon = (coords2[1] - coords1[1]) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(coords1[0] * Math.PI / 180) * Math.cos(coords2[0] * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default function SOSEmergencyCenter() {
  const { vitals, isEmergencyDispatched, dispatchData, triggerSOS, timelineEvents, pushTimelineEvent } = useVitals();
  
  const [phase, setPhase] = useState<DispatchPhase>('IDLE');
  
  const [patientCoords, setPatientCoords] = useState<[number, number]>(BASE_PATIENT_COORDS);
  const [ambCoords, setAmbCoords] = useState<[number, number]>(DEPOT_COORDS);
  
  // Real Road Routing Paths
  const [routeToPatient, setRouteToPatient] = useState<[number, number][]>([]);
  const [routeToHospital, setRouteToHospital] = useState<[number, number][]>([]);
  
  // Distinct Alternative Routes
  const [fastRoute, setFastRoute] = useState<[number, number][]>([]);
  const [shortRoute, setShortRoute] = useState<[number, number][]>([]);

  const [routeIndex, setRouteIndex] = useState(0);
  
  const [hospitalTier, setHospitalTier] = useState<HospitalTier>('PENDING');

  // Interactive Decision Modal State (0: Hidden, 1: Primary Check, 2: Secondary Check)
  const [decisionModalStep, setDecisionModalStep] = useState(0);

  // Sequential Popup State
  const [visiblePopups, setVisiblePopups] = useState<any[]>([]);

  const getActiveHospitalInfo = () => {
    switch (hospitalTier) {
      case 'PRIMARY': return { coords: SAPTHAGIRI_COORDS, name: 'Sapthagiri Hospital', label: 'Preferred Hospital', doctor: 'Dr. Rakesh Kumar', spec: 'MBBS, MD (Cardiology)' };
      case 'SECONDARY': return { coords: NRR_COORDS, name: 'NRR Hospital', label: 'Fallback Hospital', doctor: 'Dr. Manjunath Reddy', spec: 'MBBS, MD Emergency Medicine' };
      case 'TERTIARY': return { coords: PRAKRIYA_COORDS, name: 'Prakriya Hospital', label: 'Emergency Backup Hospital', doctor: 'Dr. Shashank Rao', spec: 'MBBS, MD Critical Care' };
      default: return { coords: SAPTHAGIRI_COORDS, name: 'Pending Assessment', label: 'Awaiting Decision', doctor: 'N/A', spec: 'N/A' };
    }
  };
  const activeHospital = getActiveHospitalInfo();

  const addWorkflowPopup = (title: string, desc: string, icon: React.ReactNode) => {
    const id = Date.now() + Math.random();
    const popup = { id, title, desc, icon };
    
    // Add to visible popups
    setVisiblePopups(prev => [...prev, popup]);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      setVisiblePopups(prev => prev.filter(p => p.id !== id));
    }, 5000);
  };

  // Fetch OSRM Route Function
  const fetchOSRMRoute = async (start: [number, number], end: [number, number]): Promise<[number, number][]> => {
    try {
      const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`);
      const data = await response.json();
      if (data.routes && data.routes.length > 0) {
        return data.routes[0].geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]]);
      }
    } catch (error) {
      console.error("OSRM Fetch Error", error);
    }
    return [start, end];
  };

  // State Machine Trigger (Initial SOS)
  useEffect(() => {
    if (isEmergencyDispatched && phase === 'IDLE') {
      setPhase('TO_PATIENT');
      setRouteIndex(0);
      setAmbCoords(DEPOT_COORDS);
      setHospitalTier('PENDING');
      setDecisionModalStep(0);
      
      fetchOSRMRoute(DEPOT_COORDS, patientCoords).then(path => setRouteToPatient(path));
      
      // Initial Alert Popups
      pushTimelineEvent(`Critical BPM Detected`, 'CRITICAL');
      
      setTimeout(() => {
        pushTimelineEvent('Guardian Alert Sent', 'CRITICAL');
        addWorkflowPopup("Guardian Alert Sent", "Live GPS & Vitals shared.", <Smartphone className="text-blue-500 w-6 h-6"/>);
      }, 1000);

      setTimeout(() => {
        pushTimelineEvent('Doctor Alert Sent', 'CRITICAL');
        addWorkflowPopup("Doctor Alert Sent", "Patient data transmitted.", <Mail className="text-amber-500 w-6 h-6"/>);
      }, 2500);

      setTimeout(() => {
        pushTimelineEvent('Ambulance Assigned: KA-01-EM-102', 'WARNING');
        addWorkflowPopup("Ambulance Assigned", "Driver: Ravi Kumar (KA-01-EM-102)", <Car className="text-sky-500 w-6 h-6"/>);
      }, 4000);
      
    } else if (!isEmergencyDispatched) {
      setPhase('IDLE');
      setPatientCoords(BASE_PATIENT_COORDS);
      setAmbCoords(DEPOT_COORDS);
      setRouteIndex(0);
      setDecisionModalStep(0);
      setHospitalTier('PENDING');
      setVisiblePopups([]);
      setRouteToPatient([]);
      setRouteToHospital([]);
    }
  }, [isEmergencyDispatched]);

  // Generate distinct visual alternative routes
  const generateDistinctAlternateRoutes = (start: [number, number], end: [number, number]) => {
    // Blue (Fastest) - L-Shape Highway route
    const lShapeRoute: [number, number][] = [
      start,
      [start[0], end[1]], // Travel along Longitude first
      end
    ];
    setFastRoute(lShapeRoute);

    // Orange (Shortest) - Diagonal direct line
    const directRoute: [number, number][] = [start, end];
    setShortRoute(directRoute);
  };

  // Jitter Patient Marker slightly
  useEffect(() => {
    if (phase === 'IDLE' || phase === 'TO_HOSPITAL' || phase === 'ARRIVED') return;
    const interval = setInterval(() => {
      setPatientCoords(prev => [prev[0] + (Math.random() - 0.5) * 0.0001, prev[1] + (Math.random() - 0.5) * 0.0001]);
    }, 4000);
    return () => clearInterval(interval);
  }, [phase]);

  // Ambulance Movement Engine (Along OSRM Route) - Slowed down by 40%
  useEffect(() => {
    if (phase === 'IDLE' || phase === 'ARRIVED' || phase === 'DECIDING') return;

    const interval = setInterval(() => {
      const activePath = phase === 'TO_PATIENT' ? routeToPatient : routeToHospital;
      
      if (activePath && activePath.length > 0) {
        setRouteIndex(prev => {
          const nextIndex = prev + 1;
          if (nextIndex >= activePath.length) {
            
            if (phase === 'TO_PATIENT') {
              // Patient Picked up -> Intercept and trigger interactive decision modal
              setPhase('DECIDING');
              pushTimelineEvent('Patient Picked Up', 'INFO');
              
              setTimeout(() => {
                setDecisionModalStep(1); // Ask for Sapthagiri
              }, 1000);

            } else if (phase === 'TO_HOSPITAL') {
              setPhase('ARRIVED');
            }
            return activePath.length - 1;
          }
          return nextIndex;
        });
      }
    }, 250); 
    
    return () => clearInterval(interval);
  }, [phase, routeToPatient, routeToHospital]);

  // Execute Hospital Routing after Modal decision
  const executeHospitalRoute = (tier: HospitalTier, hospitalCoords: [number, number]) => {
    setHospitalTier(tier);
    setDecisionModalStep(0); // Close modal
    
    // Fetch OSRM Route dynamically now that decision is made
    fetchOSRMRoute(patientCoords, hospitalCoords).then(path => {
      setRouteToHospital(path);
      generateDistinctAlternateRoutes(patientCoords, hospitalCoords);
      
      // Wait for visuals to generate, then begin driving
      setTimeout(() => {
        setPhase('TO_HOSPITAL');
        setRouteIndex(0);
        
        pushTimelineEvent('GPS Shared with Hospital', 'INFO');
        addWorkflowPopup("GPS Shared", "Tracking beacon active.", <Wifi className="text-emerald-500 w-6 h-6"/>);
      }, 2000);
    });
  };

  // Interactive Modal Handlers
  const handleDecisionSapthagiri = (available: boolean) => {
    if (available) {
      // Case 1
      pushTimelineEvent('Dr. Rakesh Kumar Available', 'INFO');
      pushTimelineEvent('Routing To Sapthagiri Hospital', 'INFO');
      
      addWorkflowPopup("Sapthagiri Alert Sent", "Emergency Case Received.", <Hospital className="text-emerald-500 w-6 h-6"/>);
      addWorkflowPopup("Route Assigned", "Dr. Rakesh Kumar Confirmed.", <CheckCircle2 className="text-emerald-500 w-6 h-6"/>);
      
      executeHospitalRoute('PRIMARY', SAPTHAGIRI_COORDS);
    } else {
      // Advance to Modal 2
      pushTimelineEvent('Dr. Rakesh Kumar Unavailable', 'CRITICAL');
      addWorkflowPopup("Doctor Unavailable", "Rerouting To NRR Hospital", <X className="text-rose-500 w-6 h-6"/>);
      setDecisionModalStep(2);
    }
  };

  const handleDecisionNRR = (available: boolean) => {
    if (available) {
      // Case 2
      pushTimelineEvent('Dr. Manjunath Reddy Available', 'INFO');
      pushTimelineEvent('Routing To NRR Hospital', 'INFO');
      
      addWorkflowPopup("NRR Alert Sent", "Emergency Case Received.", <Hospital className="text-emerald-500 w-6 h-6"/>);
      addWorkflowPopup("Route Assigned", "Dr. Manjunath Reddy Confirmed.", <CheckCircle2 className="text-emerald-500 w-6 h-6"/>);
      
      executeHospitalRoute('SECONDARY', NRR_COORDS);
    } else {
      // Case 3
      pushTimelineEvent('Dr. Manjunath Reddy Unavailable', 'CRITICAL');
      pushTimelineEvent('Emergency Backup Hospital Selected', 'CRITICAL');
      pushTimelineEvent('Routing To Prakriya Hospital', 'WARNING');
      
      addWorkflowPopup("Doctor Unavailable", "Rerouting To Prakriya Hospital", <AlertTriangle className="text-rose-500 w-6 h-6"/>);
      
      setTimeout(() => {
        addWorkflowPopup("Backup Activated", "Dr. Shashank Rao Assigned.", <CheckCircle2 className="text-emerald-500 w-6 h-6"/>);
      }, 1500);

      executeHospitalRoute('TERTIARY', PRAKRIYA_COORDS);
    }
  };

  // Apply coords based on index
  useEffect(() => {
    const activePath = phase === 'TO_PATIENT' ? routeToPatient : routeToHospital;
    if (activePath && activePath.length > 0 && routeIndex < activePath.length) {
      setAmbCoords(activePath[routeIndex]);
    }
  }, [routeIndex, phase, routeToPatient, routeToHospital]);

  // Distance & ETA calculation
  let distanceRemaining = 0;
  if (phase === 'TO_PATIENT') {
    distanceRemaining = calcDistance(ambCoords, patientCoords);
  } else if (phase === 'TO_HOSPITAL') {
    distanceRemaining = calcDistance(ambCoords, activeHospital.coords);
  }
  
  const currentETA = Math.ceil(distanceRemaining * 4); // ~4 mins per km in city traffic

  const getAmbulanceStatusString = () => {
    switch (phase) {
      case 'IDLE': return 'Standby';
      case 'TO_PATIENT': return 'En Route To Patient';
      case 'PICKED_UP': return 'Patient Picked Up';
      case 'DECIDING': return 'Awaiting Routing Decision';
      case 'TO_HOSPITAL': return 'Transporting Patient';
      case 'ARRIVED': return 'Reached Hospital';
      default: return 'Assigned';
    }
  };

  const renderNotActive = () => (
    <div className={`p-12 rounded-[2rem] border-4 transition-all duration-500 border-slate-200 bg-white shadow-sm text-center flex flex-col items-center`}>
      <button 
        onClick={() => triggerSOS('Sapthagiri Hospital')}
        className={`relative w-64 h-64 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 bg-gradient-to-br from-rose-500 to-rose-700 hover:scale-105 active:scale-95 cursor-pointer animate-pulse`}
      >
        <div className="absolute inset-0 rounded-full border-8 border-white/20"></div>
        <div className="flex flex-col items-center">
          <PhoneCall className="w-20 h-20 text-white mb-2" />
          <span className="text-white font-black text-5xl tracking-widest">SOS</span>
        </div>
      </button>
      <p className="mt-8 text-xl font-bold max-w-lg text-slate-500">
        Press to instantly activate Smart Ambulance Dispatch and Hospital Routing System.
      </p>
    </div>
  );

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12 font-sans animate-fade-in-up">
      <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-2xl text-white flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-rose-500/20 p-4 rounded-full border border-rose-500/30">
            <BrainCircuit className="w-10 h-10 text-rose-500"/>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight">AI-Powered Emergency Coordination & Smart Hospital Routing System</h1>
            <p className="text-slate-400 mt-1 font-bold uppercase tracking-widest text-sm">Flagship Dispatch Protocol</p>
          </div>
        </div>
        {isEmergencyDispatched && (
          <div className="bg-rose-500 text-white px-6 py-3 rounded-2xl shadow-[0_0_20px_rgba(225,29,72,0.4)] text-center animate-pulse border border-rose-400">
            <p className="text-[10px] font-black tracking-widest uppercase">Emergency Case ID</p>
            <p className="text-xl font-black">{dispatchData?.caseId}</p>
          </div>
        )}
      </div>

      {/* SEQUENTIAL WORKFLOW POPUP ENGINE (Auto-Dismissing) */}
      {isEmergencyDispatched && (
        <div className="fixed top-24 right-8 z-[9999] flex flex-col gap-3 pointer-events-none w-80">
          {visiblePopups.map((step) => (
             <div key={step.id} className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.2)] border border-slate-200 animate-fade-in-up flex items-start gap-4">
               <div className="bg-slate-100 p-2 rounded-xl border border-slate-200 shadow-inner">
                 {step.icon}
               </div>
               <div className="flex-1">
                 <p className="text-sm font-black text-slate-900 flex items-center justify-between">
                    {step.title}
                 </p>
                 <p className="text-xs text-slate-500 font-bold leading-tight mt-1">{step.desc}</p>
               </div>
             </div>
          ))}
        </div>
      )}

      {/* INTERACTIVE HOSPITAL DECISION MODAL (Appears during DECIDING phase) */}
      {decisionModalStep > 0 && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white p-8 rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.3)] max-w-lg w-full text-center border-4 border-slate-100 transform scale-100 transition-transform">
            <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
              <HelpCircle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-widest">Hospital Availability Check</h2>
            
            {decisionModalStep === 1 && (
              <>
                <p className="text-slate-600 font-bold mb-8 text-lg">
                  Is <span className="text-slate-900 font-black">Dr. Rakesh Kumar</span> available at <span className="text-emerald-600 font-black">Sapthagiri Hospital</span>?
                </p>
                <div className="flex justify-center gap-4">
                  <button onClick={() => handleDecisionSapthagiri(true)} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-lg transition-colors text-lg">YES</button>
                  <button onClick={() => handleDecisionSapthagiri(false)} className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-black py-4 rounded-2xl shadow-lg transition-colors text-lg">NO</button>
                </div>
              </>
            )}

            {decisionModalStep === 2 && (
              <>
                <p className="text-slate-600 font-bold mb-8 text-lg">
                  Is <span className="text-slate-900 font-black">Dr. Manjunath Reddy</span> available at <span className="text-orange-600 font-black">NRR Hospital</span>?
                </p>
                <div className="flex justify-center gap-4">
                  <button onClick={() => handleDecisionNRR(true)} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-lg transition-colors text-lg">YES</button>
                  <button onClick={() => handleDecisionNRR(false)} className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-black py-4 rounded-2xl shadow-lg transition-colors text-lg">NO</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {!isEmergencyDispatched ? renderNotActive() : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
          
          {/* LEFT COLUMN: Emergency Info Panel */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Vitals & Status */}
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
              <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                <User className="w-5 h-5 text-brand-600"/> Emergency Info Panel
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Patient</span>
                  <span className="text-lg font-black text-slate-900">Arjun</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-rose-50 p-3 rounded-xl border border-rose-100 text-center">
                    <p className="text-[10px] font-bold text-rose-500 uppercase tracking-widest">BPM</p>
                    <p className="font-black text-xl text-rose-700 animate-pulse">{vitals.bpm}</p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-center">
                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">SpO2</p>
                    <p className="font-black text-xl text-blue-700">{vitals.spo2}%</p>
                  </div>
                  <div className="col-span-2 bg-amber-50 p-3 rounded-xl border border-amber-100 flex justify-between items-center">
                    <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">AI Risk Score</p>
                    <p className="font-black text-xl text-amber-700">{vitals.riskScore}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Hospital Fallback Chain Display Panel (Read-only during route) */}
            <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 shadow-2xl text-white">
              <h3 className="text-lg font-black tracking-tight mb-4 flex items-center gap-2 border-b border-slate-700 pb-3">
                <Hospital className="w-5 h-5 text-emerald-500"/> Hospital Priority Chain
              </h3>

              <div className="space-y-3 mb-6">
                {/* PRIMARY */}
                <div className={`w-full text-left p-3 rounded-xl border transition-all ${hospitalTier === 'PRIMARY' ? 'bg-emerald-500/20 border-emerald-500' : 'bg-slate-800 border-slate-700'}`}>
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${hospitalTier === 'PRIMARY' ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
                      <span className="text-sm font-bold">Sapthagiri Hospital</span>
                    </div>
                    {hospitalTier === 'PRIMARY' && <CheckCircle2 className="w-4 h-4 text-emerald-500"/>}
                  </div>
                  <div className="pl-5">
                    <p className="text-xs text-slate-300 font-bold">Dr. Rakesh Kumar</p>
                    <p className="text-[10px] text-slate-400">MBBS, MD (Cardiology)</p>
                  </div>
                </div>

                {/* SECONDARY */}
                <div className={`w-full text-left p-3 rounded-xl border transition-all ${hospitalTier === 'SECONDARY' ? 'bg-orange-500/20 border-orange-500' : 'bg-slate-800 border-slate-700'}`}>
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${hospitalTier === 'SECONDARY' ? 'bg-orange-500' : 'bg-slate-600'}`}></div>
                      <span className="text-sm font-bold">NRR Hospital</span>
                    </div>
                    {hospitalTier === 'SECONDARY' && <CheckCircle2 className="w-4 h-4 text-orange-500"/>}
                  </div>
                  <div className="pl-5">
                    <p className="text-xs text-slate-300 font-bold">Dr. Manjunath Reddy</p>
                    <p className="text-[10px] text-slate-400">MBBS, MD Emergency Medicine</p>
                  </div>
                </div>

                {/* TERTIARY */}
                <div className={`w-full text-left p-3 rounded-xl border transition-all ${hospitalTier === 'TERTIARY' ? 'bg-rose-500/20 border-rose-500' : 'bg-slate-800 border-slate-700'}`}>
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${hospitalTier === 'TERTIARY' ? 'bg-rose-500' : 'bg-slate-600'}`}></div>
                      <span className="text-sm font-bold">Prakriya Hospital</span>
                    </div>
                    {hospitalTier === 'TERTIARY' && <CheckCircle2 className="w-4 h-4 text-rose-500"/>}
                  </div>
                  <div className="pl-5">
                    <p className="text-xs text-slate-300 font-bold">Dr. Shashank Rao</p>
                    <p className="text-[10px] text-slate-400">MBBS, MD Critical Care</p>
                  </div>
                </div>
              </div>

              {/* Status Display */}
              <div className={`p-4 rounded-2xl border animate-pulse ${
                hospitalTier === 'PRIMARY' ? 'bg-emerald-500/10 border-emerald-500/30' : 
                hospitalTier === 'SECONDARY' ? 'bg-orange-500/10 border-orange-500/30' : 
                hospitalTier === 'TERTIARY' ? 'bg-rose-500/10 border-rose-500/30' :
                'bg-slate-800 border-slate-700'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className={`w-4 h-4 ${
                    hospitalTier === 'PRIMARY' ? 'text-emerald-400' : 
                    hospitalTier === 'SECONDARY' ? 'text-orange-400' : 
                    hospitalTier === 'TERTIARY' ? 'text-rose-400' :
                    'text-slate-400'
                  }`}/>
                  <p className={`text-xs font-bold uppercase tracking-widest ${
                    hospitalTier === 'PRIMARY' ? 'text-emerald-400' : 
                    hospitalTier === 'SECONDARY' ? 'text-orange-400' : 
                    hospitalTier === 'TERTIARY' ? 'text-rose-400' :
                    'text-slate-400'
                  }`}>{activeHospital.label}</p>
                </div>
                <p className="text-xl font-black text-white">{activeHospital.name}</p>
                {hospitalTier === 'SECONDARY' && <p className="text-xs text-orange-400 font-bold mt-1">Rerouted To NRR Hospital</p>}
                {hospitalTier === 'TERTIARY' && <p className="text-xs text-rose-400 font-bold mt-1">Emergency Backup Hospital Selected</p>}
              </div>
            </div>

            {/* Ambulance Dispatch details - Detailed */}
            <div className="bg-brand-50 p-6 rounded-[2rem] border border-brand-200/60 shadow-lg">
              <h3 className="text-lg font-black text-brand-900 tracking-tight mb-4 flex items-center gap-2 border-b border-brand-100 pb-3">
                <Car className="w-5 h-5 text-brand-600"/> Driver Details
              </h3>
              <div className="space-y-4 text-sm font-bold text-slate-700">
                <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-200 shadow-inner">
                  <span className="text-[10px] uppercase text-brand-600 tracking-widest">Status</span>
                  <span className="text-lg font-black text-brand-900 animate-pulse">{getAmbulanceStatusString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase text-slate-400 tracking-widest">Speed</span>
                  <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg border border-emerald-200 shadow-sm">{phase === 'DECIDING' ? '0 km/h' : '45 km/h'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase text-slate-400 tracking-widest">Driver Name</span>
                  <span className="font-black text-slate-800">Ravi Kumar</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase text-slate-400 tracking-widest">Vehicle</span>
                  <span className="bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm text-brand-700">KA-01-EM-102</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase text-slate-400 tracking-widest">Phone</span>
                  <span>+91 98765 43210</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase text-slate-400 tracking-widest">Experience</span>
                  <span className="text-brand-600">8 Years</span>
                </div>
                <div className="flex justify-between items-center border-t border-brand-200 pt-3">
                  <span className="text-[10px] uppercase text-slate-400 tracking-widest">Live ETA</span>
                  <span className="font-black text-lg text-emerald-600">{currentETA > 0 ? currentETA : 5} mins</span>
                </div>
              </div>
            </div>

          </div>

          {/* MIDDLE COLUMN: Map & Route Intelligence */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Live GPS Map */}
            <div className="bg-white p-4 rounded-[2.5rem] border border-slate-200/60 shadow-lg relative">
              <div className="absolute top-8 right-8 z-[400] flex flex-col gap-2">
                <div className="bg-white/95 backdrop-blur px-4 py-2 rounded-xl border border-slate-200 shadow-lg flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-700">
                    Phase: {phase.replace('_', ' ')}
                  </span>
                </div>
                
                {/* Debug Panel */}
                <div className="bg-slate-900/90 backdrop-blur p-3 rounded-xl border border-slate-700 shadow-lg text-white text-[10px] font-mono w-64 opacity-80 hover:opacity-100 transition-opacity">
                  <p className="flex items-center gap-1 mb-1 text-slate-300 font-bold"><Bug className="w-3 h-3"/> Debug Telemetry</p>
                  <p className="flex justify-between"><span>Selected:</span> <span className="font-bold text-emerald-400">{activeHospital.name}</span></p>
                  <p className="flex justify-between mt-1 pt-1 border-t border-slate-700"><span>Dist. Remaining:</span> <span className="font-bold text-brand-400">{distanceRemaining.toFixed(2)} km</span></p>
                  <p className="flex justify-between"><span>Live ETA:</span> <span className="font-bold text-amber-400">{currentETA} min</span></p>
                  <p className="text-slate-500 text-[8px] mt-2 border-t border-slate-700 pt-1">OSRM Real-Road Engine Active</p>
                </div>
              </div>

              <div className="h-[450px] w-full rounded-[2rem] overflow-hidden border border-slate-100 shadow-inner">
                <MapContainer center={[13.0675, 77.5075]} zoom={13} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  
                  {/* Both Hospitals Always Visible with Popups */}
                  <Marker position={SAPTHAGIRI_COORDS} icon={sapthagiriIcon}>
                    <Popup>
                      <div className="font-sans">
                        <p className="font-black text-emerald-600 text-sm mb-1">Sapthagiri Hospital</p>
                        <p className="text-xs text-slate-600">Primary Care Unit</p>
                        <p className="text-[10px] text-slate-400 mt-1">{SAPTHAGIRI_COORDS[0]}, {SAPTHAGIRI_COORDS[1]}</p>
                      </div>
                    </Popup>
                  </Marker>
                  <Marker position={NRR_COORDS} icon={nrrIcon}>
                    <Popup>
                      <div className="font-sans">
                        <p className="font-black text-orange-600 text-sm mb-1">NRR Hospital</p>
                        <p className="text-xs text-slate-600">Secondary Fallback ICU</p>
                        <p className="text-[10px] text-slate-400 mt-1">{NRR_COORDS[0]}, {NRR_COORDS[1]}</p>
                      </div>
                    </Popup>
                  </Marker>
                  <Marker position={PRAKRIYA_COORDS} icon={prakriyaIcon}>
                    <Popup>
                      <div className="font-sans">
                        <p className="font-black text-rose-600 text-sm mb-1">Prakriya Hospital</p>
                        <p className="text-xs text-slate-600">Tertiary Emergency Backup</p>
                        <p className="text-[10px] text-slate-400 mt-1">{PRAKRIYA_COORDS[0]}, {PRAKRIYA_COORDS[1]}</p>
                      </div>
                    </Popup>
                  </Marker>
                  
                  {/* Moving Patient */}
                  <Marker position={patientCoords} icon={patientIcon}>
                    <Popup>
                      <div className="font-sans">
                        <p className="font-black text-rose-600 text-sm mb-1">Arjun</p>
                        <p className="text-[10px] text-slate-400 mt-1">Live Tracking Active</p>
                      </div>
                    </Popup>
                  </Marker>
                  
                  {/* Moving Ambulance Marker */}
                  <Marker position={ambCoords} icon={ambulanceIcon}>
                    <Popup>
                      <div className="font-sans">
                        <p className="font-black text-sky-600 text-sm mb-1">Ambulance KA-01-EM-102</p>
                        <p className="text-[10px] text-slate-400 mt-1">{getAmbulanceStatusString()}</p>
                      </div>
                    </Popup>
                  </Marker>
                  
                  {/* OSRM Route to Patient */}
                  {phase === 'TO_PATIENT' && routeToPatient.length > 0 && (
                     <Polyline positions={routeToPatient} color="#94a3b8" weight={5} dashArray="10, 10" opacity={0.7} />
                  )}

                  {/* Multiple OSRM Routes Display - ONLY if transporting */}
                  {(phase === 'TO_HOSPITAL' || phase === 'ARRIVED') && (
                    <>
                      {/* Fastest / Blue (L-Shape Offset) */}
                      <Polyline positions={fastRoute} color="#3b82f6" weight={5} opacity={0.7} /> 
                      {/* Shortest / Orange (Direct Diagonal Offset) */}
                      <Polyline positions={shortRoute} color="#f97316" weight={5} opacity={0.7} /> 
                      {/* Safest / Green - Highlighted OSRM Road Route */}
                      <Polyline positions={routeToHospital} color="#22c55e" weight={8} opacity={1.0} />
                    </>
                  )}
                </MapContainer>
              </div>

              {/* Map Legend */}
              <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-500">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Sapthagiri</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500"></div> NRR</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500"></div> Prakriya</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-sky-500"></div> Ambulance</div>
              </div>
            </div>

            {/* AI Recommendation Engine / Route Intelligence */}
            {hospitalTier !== 'PENDING' && (
              <div className={`bg-white p-6 rounded-[2rem] border shadow-lg transition-all duration-500 ${phase === 'TO_HOSPITAL' || phase === 'ARRIVED' ? 'border-brand-200/60 opacity-100' : 'border-slate-200/60 opacity-50 grayscale'}`}>
                <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <RouteIcon className="w-5 h-5 text-brand-600"/> Driver Route Intelligence
                </h3>
                
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl mb-6 shadow-sm flex items-center gap-3">
                  <div className="bg-emerald-500 text-white p-2 rounded-xl shadow-md"><BrainCircuit className="w-5 h-5"/></div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600">AI Recommendation Engine</p>
                    <p className="text-emerald-900 font-bold">Recommended Route: Safest Route (GREEN)</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Route 1 */}
                  <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50 relative overflow-hidden shadow-md transform hover:-translate-y-1 transition-transform">
                    <div className="absolute top-0 right-0 bg-emerald-500 text-white px-3 py-1 rounded-bl-xl text-[10px] font-black tracking-widest uppercase">Active</div>
                    <p className="text-xs font-black text-emerald-700 uppercase tracking-widest mb-1">Recommended</p>
                    <p className="text-xs font-bold text-emerald-600 uppercase flex items-center gap-1 mb-2"><Shield className="w-4 h-4"/> Safest Route (Green)</p>
                    <p className="text-sm font-bold text-slate-700 flex justify-between"><span>Distance:</span> <span className="text-emerald-700 font-black">{(distanceRemaining > 0 ? distanceRemaining : 2.1).toFixed(1)} km</span></p>
                    <p className="text-sm font-bold text-slate-700 flex justify-between"><span>ETA:</span> <span className="text-emerald-700 font-black">{currentETA > 0 ? currentETA : 5} mins</span></p>
                    <div className="mt-3 pt-3 border-t border-emerald-200/60">
                      <p className="text-[10px] font-bold uppercase text-emerald-600">Road Safety Score</p>
                      <p className="text-xs font-bold text-slate-600">Clear Roads • Lowest Risk</p>
                    </div>
                  </div>

                  {/* Route 2 */}
                  <div className="p-4 rounded-xl border-2 border-blue-200 bg-blue-50 opacity-90 shadow-sm">
                    <p className="text-xs font-black text-blue-700 uppercase tracking-widest mb-1">Alternative</p>
                    <p className="text-xs font-bold text-blue-600 uppercase flex items-center gap-1 mb-2"><Radio className="w-4 h-4"/> Fastest Route (Blue)</p>
                    <p className="text-sm font-bold text-slate-700 flex justify-between"><span>Distance:</span> <span className="text-blue-700 font-black">2.4 km</span></p>
                    <p className="text-sm font-bold text-slate-700 flex justify-between"><span>ETA:</span> <span className="text-blue-700 font-black">4 mins</span></p>
                    <div className="mt-3 pt-3 border-t border-blue-200/60">
                      <p className="text-[10px] font-bold uppercase text-blue-600">Traffic Status</p>
                      <p className="text-xs font-bold text-slate-600">Moderate Traffic</p>
                    </div>
                  </div>

                  {/* Route 3 */}
                  <div className="p-4 rounded-xl border-2 border-orange-200 bg-orange-50 opacity-90 shadow-sm">
                    <p className="text-xs font-black text-orange-700 uppercase tracking-widest mb-1">Alternative</p>
                    <p className="text-xs font-bold text-orange-600 uppercase flex items-center gap-1 mb-2"><Navigation className="w-4 h-4"/> Shortest Route (Orange)</p>
                    <p className="text-sm font-bold text-slate-700 flex justify-between"><span>Distance:</span> <span className="text-orange-700 font-black">1.8 km</span></p>
                    <p className="text-sm font-bold text-slate-700 flex justify-between"><span>ETA:</span> <span className="text-orange-700 font-black">6 mins</span></p>
                    <div className="mt-3 pt-3 border-t border-orange-200/60">
                      <p className="text-[10px] font-bold uppercase text-orange-600">Traffic Status</p>
                      <p className="text-xs font-bold text-slate-600">Heavy Traffic Avoided</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT COLUMN: Future Features & Timeline */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Future Implementation Card - Updated permanent card */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-6 rounded-[2rem] border border-indigo-500/30 shadow-[0_0_30px_rgba(79,70,229,0.3)] relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/20 blur-3xl rounded-full"></div>
              
              <div className="inline-flex items-center gap-2 bg-indigo-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 shadow-lg border border-indigo-400">
                <TrafficCone className="w-3 h-3"/> Coming Soon
              </div>
              
              <h3 className="text-xl font-black text-white tracking-tight mb-3">🚦 Future Implementation</h3>
              <p className="text-indigo-200 text-xs font-medium leading-relaxed mb-4">
                In future versions, VitalFlow will integrate IoT motion sensors, traffic signal communication systems, and AI-based traffic prediction to automatically create green corridors for ambulances and reduce emergency response times.
              </p>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-indigo-100 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400"/> Motion Sensor-Based Traffic Detection
                </div>
                <div className="flex items-center gap-2 text-indigo-100 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400"/> Smart Traffic Light Control
                </div>
                <div className="flex items-center gap-2 text-indigo-100 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400"/> Green Corridor Generation
                </div>
                <div className="flex items-center gap-2 text-indigo-100 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400"/> Ambulance Priority Signals
                </div>
                <div className="flex items-center gap-2 text-indigo-100 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400"/> AI Traffic Optimization
                </div>
                <div className="flex items-center gap-2 text-indigo-100 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400"/> Smart City Integration
                </div>
              </div>
            </div>

            {/* Timeline Snapshot */}
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-lg">
              <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Clock className="w-5 h-5 text-slate-500"/> Event Timeline
              </h3>
              <div className="space-y-5 max-h-[500px] overflow-y-auto pr-2">
                {timelineEvents.slice().reverse().slice(0, 15).map((event, i) => (
                  <div key={i} className="flex gap-4 relative animate-fade-in-up">
                    {i !== timelineEvents.slice(0, 15).length - 1 && (
                      <div className="absolute top-6 left-2 w-0.5 h-full bg-slate-100 -ml-[1px]"></div>
                    )}
                    <div className={`w-4 h-4 mt-1 rounded-full flex-shrink-0 border-4 border-white shadow-sm z-10 ${
                      event.status === 'CRITICAL' ? 'bg-rose-500' :
                      event.status === 'WARNING' ? 'bg-amber-500' : 
                      event.status === 'INFO' ? 'bg-sky-500' : 'bg-emerald-500'
                    }`}></div>
                    <div>
                      <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">{event.time}</p>
                      <p className="text-sm font-bold text-slate-800 leading-tight">{event.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
