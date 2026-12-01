import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { ref } from 'firebase/database';
import { db, safeWrite } from '../lib/firebase';
import { sendTwilioSMS, sendDoctorEmail } from '../lib/alerts';

export type SimulationMode = 'NORMAL' | 'LOW_BPM' | 'CRITICAL';

export type TimelineEvent = {
  time: string;
  message: string;
  status: string;
};

export type PatientVitals = {
  bpm: number;
  spo2: number;
  riskScore: number;
  timestamp: number;
  emergencyStatus: string;
};

export type DispatchData = {
  caseId: string;
  ambulanceNumber: string;
  driverName: string;
  driverPhone: string;
  assignedHospital: string;
  eta: string;
  routeType: string;
  status: 'Assigned' | 'En Route' | 'Reached Patient' | 'Patient Picked' | 'Reached Hospital';
};

type VitalsContextType = {
  vitals: PatientVitals;
  timelineEvents: TimelineEvent[];
  isEmergencyDispatched: boolean;
  dispatchData: DispatchData | null;
  setSimulationMode: (mode: SimulationMode) => void;
  triggerSOS: (hospital?: string) => void;
  pushTimelineEvent: (message: string, status: 'INFO' | 'WARNING' | 'CRITICAL') => void;
};

const VitalsContext = createContext<VitalsContextType | undefined>(undefined);

export const VitalsProvider = ({ children }: { children: ReactNode }) => {
  const [currentMode, setCurrentMode] = useState<SimulationMode>('NORMAL');
  
  const [vitals, setVitals] = useState<PatientVitals>({
    bpm: 75,
    spo2: 98,
    riskScore: 10,
    timestamp: Date.now(),
    emergencyStatus: 'SAFE'
  });

  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([
    { time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), message: 'Normal Monitoring Active', status: 'SAFE' }
  ]);

  const [isEmergencyDispatched, setIsEmergencyDispatched] = useState(false);
  const [dispatchData, setDispatchData] = useState<DispatchData | null>(null);

  const [targets, setTargets] = useState({ bpmTarget: 85, spo2Target: 98 });

  const pushTimelineEvent = (message: string, status: string) => {
    setTimelineEvents(prev => [{
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      message,
      status
    }, ...prev]);
  };

  const triggerSOS = (hospital: string = 'Sapthagiri Hospital') => {
    if (isEmergencyDispatched) return;
    setIsEmergencyDispatched(true);
    
    const newDispatchData: DispatchData = {
      caseId: `VF-EMG-${new Date().getFullYear()}-${Math.floor(Math.random() * 900) + 100}`,
      ambulanceNumber: 'KA-01-EM-102',
      driverName: 'Ravi Kumar',
      driverPhone: '+91 98765 43210',
      assignedHospital: hospital,
      eta: '4 mins',
      routeType: 'Safest Route',
      status: 'Assigned'
    };
    
    setDispatchData(newDispatchData);

    // Write to Firebase
    safeWrite(ref(db, `emergency_logs/patient_001/${newDispatchData.caseId}`), {
      ...newDispatchData,
      timestamp: Date.now()
    });

    // Alert API Calls (simulated)
    sendTwilioSMS('+91 9876543210', 'Arjun', newDispatchData);
    sendDoctorEmail('dr.rakesh@sapthagiri.edu.in', 'Arjun', vitals, newDispatchData);
  };

  const setSimulationMode = (mode: SimulationMode) => {
    setCurrentMode(mode);

    if (mode === 'CRITICAL') {
      const newBpm = Math.floor(Math.random() * (180 - 120 + 1)) + 120;
      const newSpo2 = Math.floor(Math.random() * (95 - 85 + 1)) + 85;
      const newRisk = Math.floor(Math.random() * (100 - 80 + 1)) + 80;
      
      setVitals({
        bpm: newBpm,
        spo2: newSpo2,
        riskScore: newRisk,
        timestamp: Date.now(),
        emergencyStatus: 'CRITICAL'
      });
      setTargets({ bpmTarget: newBpm, spo2Target: newSpo2 });
      pushTimelineEvent(`Critical Emergency Activated - BPM: ${newBpm}`, 'CRITICAL');
      triggerSOS('Sapthagiri Hospital');
      
    } else if (mode === 'LOW_BPM') {
      const newBpm = Math.floor(Math.random() * (49 - 35 + 1)) + 35;
      const newSpo2 = Math.floor(Math.random() * (95 - 88 + 1)) + 88;
      const newRisk = Math.floor(Math.random() * (100 - 75 + 1)) + 75;

      setVitals({
        bpm: newBpm,
        spo2: newSpo2,
        riskScore: newRisk,
        timestamp: Date.now(),
        emergencyStatus: 'CRITICAL LOW BPM'
      });
      setTargets({ bpmTarget: newBpm, spo2Target: newSpo2 });
      pushTimelineEvent(`Critical Low Heart Rate Detected - BPM: ${newBpm}`, 'CRITICAL');
      triggerSOS('Sapthagiri Hospital');
      
    } else if (mode === 'NORMAL') {
      const newBpm = Math.floor(Math.random() * (110 - 70 + 1)) + 70;
      const newSpo2 = Math.floor(Math.random() * (99 - 95 + 1)) + 95;
      const newRisk = Math.floor(Math.random() * 41);

      setVitals({
        bpm: newBpm,
        spo2: newSpo2,
        riskScore: newRisk,
        timestamp: Date.now(),
        emergencyStatus: 'SAFE'
      });
      setTargets({ bpmTarget: 85, spo2Target: 98 });
      pushTimelineEvent('Patient Stabilized - Normal Monitoring Active', 'SAFE');
      setIsEmergencyDispatched(false);
      setDispatchData(null);
    }
  };

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('http://localhost:5000/health');
        if (res.ok) {
          const data = await res.json();
          setVitals({
            bpm: data.bpm ?? 75,
            spo2: data.spo2 ?? 98,
            riskScore: data.riskScore ?? 10,
            timestamp: data.timestamp ?? Date.now(),
            emergencyStatus: data.emergencyStatus ?? 'SAFE'
          });
        }
      } catch (error) {
        console.error('Failed to fetch health data from backend', error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [currentMode, targets]);

  return (
    <VitalsContext.Provider value={{ 
        vitals, 
        timelineEvents, 
        isEmergencyDispatched, 
        dispatchData, 
        setSimulationMode, 
        triggerSOS, 
        pushTimelineEvent 
      }}>
      {children}
    </VitalsContext.Provider>
  );
};

export const useVitals = () => {
  const context = useContext(VitalsContext);
  if (context === undefined) {
    throw new Error('useVitals must be used within a VitalsProvider');
  }
  return context;
};
