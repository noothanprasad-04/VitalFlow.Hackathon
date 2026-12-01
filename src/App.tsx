import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';

// Core
import Landing from './pages/Landing';

// Pages
import Dashboard from './pages/Dashboard';
import HistoricalAnalysis from './pages/HistoricalAnalysis';
import SmartThreshold from './pages/SmartThreshold';
import EmergencyTimeline from './pages/EmergencyTimeline';
import LiveGPSMap from './pages/LiveGPSMap';
import DoctorConsole from './pages/DoctorConsole';
import GuardianConsole from './pages/GuardianConsole';
import QRRecords from './pages/QRRecords';
import AIAssistant from './pages/AIAssistant';
import ReportsPDF from './pages/ReportsPDF';
import Profile from './pages/Profile';
import SOSEmergencyCenter from './pages/SOSEmergencyCenter';
import Features from './pages/Features';

class GlobalAppErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, errorMsg: string}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error: Error) {
    console.error("GlobalAppErrorBoundary caught error:", error);
    return { hasError: true, errorMsg: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'sans-serif' }}>
          <h1 style={{ color: '#ef4444' }}>Component Failed To Load</h1>
          <p>The application encountered a fatal error.</p>
          <pre style={{ background: '#f1f5f9', padding: '1rem', marginTop: '1rem', textAlign: 'left', overflow: 'auto' }}>
            {this.state.errorMsg}
          </pre>
          <button onClick={() => window.location.reload()} style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}>
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <GlobalAppErrorBoundary>
      <Router>
        <Routes>
          {/* Landing Page Restored */}
          <Route path="/" element={<Landing />} />

          {/* Dashboard Layout */}
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/historical-analysis" element={<HistoricalAnalysis />} />
            <Route path="/smart-threshold" element={<SmartThreshold />} />
            <Route path="/emergency-timeline" element={<EmergencyTimeline />} />
            <Route path="/live-gps-map" element={<LiveGPSMap />} />
            <Route path="/doctor-console" element={<DoctorConsole />} />
            <Route path="/guardian-console" element={<GuardianConsole />} />
            <Route path="/qr-records" element={<QRRecords />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/reports" element={<ReportsPDF />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/sos" element={<SOSEmergencyCenter />} />
            <Route path="/features" element={<Features />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </GlobalAppErrorBoundary>
  );
}
