import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pagesDir = path.join(__dirname, 'src', 'pages');

const pages = [
  { name: 'HistoricalAnalysis', title: 'Historical Analysis', desc: 'Daily, weekly, and monthly trends for BPM, SpO2, and AI Risk.' },
  { name: 'SmartThreshold', title: 'Smart Threshold Adaptation', desc: 'Patient baselines and AI-learned adaptive ranges.' },
  { name: 'EmergencyTimeline', title: 'Emergency Timeline', desc: 'Log history and timeline view of all emergency alerts.' },
  { name: 'LiveGPSMap', title: 'Live GPS Map', desc: 'Real-time patient tracking via Google Maps (Default: Bangalore).' },
  { name: 'DoctorConsole', title: 'Doctor Console', desc: 'Multi-patient list: Newton, John, Rahul, Priya.' },
  { name: 'GuardianConsole', title: 'Guardian Console', desc: 'Patient status, live location, alerts, and reports.' },
  { name: 'QRRecords', title: 'QR Patient Records', desc: 'Scan working QR codes to open patient profiles.' },
  { name: 'AIAssistant', title: 'AI Assistant', desc: 'Chat interface for health queries and historical trends.' },
  { name: 'VoiceAssistant', title: 'Voice Assistant', desc: 'Speech recognition interface for voice commands.' },
  { name: 'MultiPatientMonitoring', title: 'Multi-Patient Monitoring', desc: 'Live monitoring of 4 demo patients updating every 3 seconds.' },
  { name: 'ReportsPDF', title: 'Reports & PDF Export', desc: 'Generate and export Patient Health Summaries in PDF format.' },
  { name: 'Settings', title: 'Platform Settings', desc: 'Manage application preferences and notification rules.' },
  { name: 'Profile', title: 'Patient Profile', desc: 'Demographics, blood group, medical history, and guardian details.' },
  { name: 'SOSEmergencyCenter', title: 'SOS Emergency Center', desc: 'Manual SOS button to trigger emergency workflows.' }
];

const template = (name, title, desc) => "import React from 'react';\n" +
"import { ShieldCheck } from 'lucide-react';\n" +
"\n" +
"export default function " + name + "() {\n" +
"  return (\n" +
"    <div className=\"space-y-6 max-w-7xl mx-auto pb-10\">\n" +
"      <div className=\"bg-white p-6 rounded-2xl border border-slate-200 shadow-sm\">\n" +
"        <h1 className=\"text-2xl font-black text-slate-900 tracking-tight\">" + title + "</h1>\n" +
"        <p className=\"text-slate-500 mt-1 font-medium\">" + desc + "</p>\n" +
"      </div>\n" +
"\n" +
"      <div className=\"bg-white rounded-2xl border border-slate-200 shadow-sm p-12 flex flex-col items-center justify-center text-center min-h-[400px]\">\n" +
"        <ShieldCheck className=\"w-16 h-16 text-brand-200 mb-4\" />\n" +
"        <h2 className=\"text-xl font-bold text-slate-700 mb-2\">" + title + " UI</h2>\n" +
"        <p className=\"text-slate-500 max-w-md\">\n" +
"          This module is part of the VitalFlow Phase 1 implementation. The structural routing and UI framing are complete.\n" +
"        </p>\n" +
"      </div>\n" +
"    </div>\n" +
"  );\n" +
"}\n";

pages.forEach(page => {
  const filePath = path.join(pagesDir, page.name + '.tsx');
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, template(page.name, page.title, page.desc));
    console.log("Generated " + page.name + ".tsx");
  }
});

// Auth pages
const authPages = [
  { name: 'Login', title: 'Sign In' },
  { name: 'Register', title: 'Create Account' },
  { name: 'ForgotPassword', title: 'Reset Password' }
];

const authDir = path.join(pagesDir, 'auth');
if (!fs.existsSync(authDir)) fs.mkdirSync(authDir);

authPages.forEach(page => {
  const filePath = path.join(authDir, page.name + '.tsx');
  const content = "import React from 'react';\n" +
"import { HeartPulse } from 'lucide-react';\n" +
"\n" +
"export default function " + page.name + "() {\n" +
"  return (\n" +
"    <div className=\"min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8\">\n" +
"      <div className=\"sm:mx-auto sm:w-full sm:max-w-md text-center\">\n" +
"        <HeartPulse className=\"mx-auto h-12 w-12 text-brand-600 animate-pulse\" />\n" +
"        <h2 className=\"mt-6 text-center text-3xl font-black tracking-tight text-slate-900\">\n" +
"          " + page.title + "\n" +
"        </h2>\n" +
"      </div>\n" +
"      <div className=\"mt-8 sm:mx-auto sm:w-full sm:max-w-md\">\n" +
"        <div className=\"bg-white py-8 px-4 shadow sm:rounded-2xl sm:px-10 border border-slate-200 text-center\">\n" +
"          <p className=\"text-slate-500 font-medium\">Authentication Form Placeholder</p>\n" +
"        </div>\n" +
"      </div>\n" +
"    </div>\n" +
"  );\n" +
"}\n";
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content);
    console.log("Generated auth/" + page.name + ".tsx");
  }
});