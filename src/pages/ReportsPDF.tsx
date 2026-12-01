import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Loader2, Activity, History, BrainCircuit } from 'lucide-react';
import jsPDF from 'jspdf';
import { useVitals } from '../contexts/VitalsContext';

type GeneratedReport = {
  id: string;
  type: 'PDF' | 'CSV';
  timestamp: string;
  size: string;
};

export default function ReportsPDF() {
  const { vitals } = useVitals();
  const [isGenerating, setIsGenerating] = useState(false);
  const [reports, setReports] = useState<GeneratedReport[]>([
    { id: 'REP-001', type: 'PDF', timestamp: new Date(Date.now() - 86400000).toLocaleString(), size: '245 KB' },
    { id: 'REP-002', type: 'CSV', timestamp: new Date(Date.now() - 172800000).toLocaleString(), size: '1.2 MB' },
  ]);

  const generateAISummary = async (): Promise<string> => {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!apiKey) {
      return `Patient Arjun maintained an average BPM of ${vitals.bpm} and SpO2 of ${vitals.spo2}% during the monitoring period. Two elevated heart rate events and one low BPM event were historically observed. Overall health stability remains satisfactory with low to moderate risk. (Local Fallback Summary)`;
    }

    try {
      const prompt = `Write a short 3 sentence medical summary for patient Arjun. Current BPM: ${vitals.bpm}, SpO2: ${vitals.spo2}%, Risk: ${vitals.riskScore}. Mention past elevated and low heart rate events. Keep it highly professional and concise.`;
      
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
          max_tokens: 100
        })
      });

      if (res.ok) {
        const data = await res.json();
        return data.choices[0].message.content;
      }
    } catch (e) {
      console.warn('Groq failed, using fallback.');
    }

    return `Patient Arjun maintained a BPM of ${vitals.bpm} and SpO2 of ${vitals.spo2}%. Two elevated heart rate events and one low BPM event were observed. Overall health stability remains satisfactory. (Fallback Summary)`;
  };

  const handleDownloadPDF = async () => {
    setIsGenerating(true);
    const summary = await generateAISummary();

    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(37, 99, 235); // brand-600
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('VitalFlow EHR Report', 20, 25);
    
    // Patient Details
    doc.setTextColor(15, 23, 42); // slate-900
    doc.setFontSize(16);
    doc.text('Patient Information', 20, 55);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Name: Arjun (ID: VF-2026-001)`, 20, 65);
    doc.text(`Assigned Doctor: Dr. Rakesh Kumar (MD Cardiology)`, 20, 72);
    doc.text(`Generated At: ${new Date().toLocaleString()}`, 20, 79);

    // Current Vitals Snapshot
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Live Telemetry Snapshot', 20, 95);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Heart Rate: ${vitals.bpm} BPM`, 20, 105);
    doc.text(`Blood Oxygen (SpO2): ${vitals.spo2}%`, 20, 112);
    doc.text(`AI Risk Score: ${vitals.riskScore}/100`, 20, 119);
    doc.text(`Emergency Status: ${vitals.emergencyStatus}`, 20, 126);

    // AI Summary
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('AI Health Analysis (Groq Llama 3.3)', 20, 145);
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const splitSummary = doc.splitTextToSize(summary, 170);
    doc.text(splitSummary, 20, 155);

    doc.save(`VitalFlow_Report_Arjun_${Date.now()}.pdf`);

    setReports(prev => [{
      id: `REP-${Math.floor(Math.random() * 900) + 100}`,
      type: 'PDF',
      timestamp: new Date().toLocaleString(),
      size: '210 KB'
    }, ...prev]);

    setIsGenerating(false);
  };

  const handleDownloadCSV = () => {
    setIsGenerating(true);
    setTimeout(() => {
      // Generate 100 rows of dummy CSV data around current vitals
      let csvContent = "Timestamp,Heart Rate,SpO2,AI Risk,Status,Source\n";
      const now = Date.now();
      
      for(let i=0; i<100; i++) {
        const time = new Date(now - (100 - i) * 60000).toLocaleString();
        const b = vitals.bpm + (Math.floor(Math.random() * 10) - 5);
        const s = vitals.spo2 + (Math.floor(Math.random() * 2) - 1);
        const r = vitals.riskScore + (Math.floor(Math.random() * 5) - 2);
        const stat = b > 120 ? 'WARNING' : 'SAFE';
        csvContent += `"${time}",${b},${s},${r},${stat},VitalFlow Watch\n`;
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `VitalFlow_Data_Arjun_${Date.now()}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setReports(prev => [{
        id: `REP-${Math.floor(Math.random() * 900) + 100}`,
        type: 'CSV',
        timestamp: new Date().toLocaleString(),
        size: '1.4 MB'
      }, ...prev]);

      setIsGenerating(false);
    }, 1000);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 font-sans animate-fade-in-up">
      
      {/* HEADER */}
      <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5"><Download className="w-64 h-64 text-brand-600"/></div>
        <div className="inline-flex bg-brand-50 p-4 rounded-full mb-4 relative z-10">
          <Download className="w-10 h-10 text-brand-600"/>
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight relative z-10">Report Generation Module</h1>
        <p className="text-slate-500 mt-2 font-medium relative z-10">Export live telemetry, clinical history, and AI-powered analyses securely.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* PDF GENERATION CARD */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-lg text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-6 border border-rose-100 shadow-sm">
            <FileText className="w-10 h-10"/>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Comprehensive EHR PDF</h2>
          <p className="text-slate-500 font-medium mb-8 max-w-sm">Generates a highly detailed, branded PDF containing patient demographics, live vitals snapshots, and an AI-generated health summary.</p>
          
          <button 
            onClick={handleDownloadPDF} 
            disabled={isGenerating}
            className="w-full max-w-xs py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black transition-colors shadow-lg shadow-slate-900/20 flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin"/> : <Download className="w-5 h-5"/>}
            {isGenerating ? 'Synthesizing...' : 'Generate PDF Report'}
          </button>
        </div>

        {/* CSV GENERATION CARD */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-lg text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6 border border-emerald-100 shadow-sm">
            <FileSpreadsheet className="w-10 h-10"/>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Raw Telemetry CSV</h2>
          <p className="text-slate-500 font-medium mb-8 max-w-sm">Downloads a raw comma-separated values file containing hundreds of timestamped data points for machine learning or Excel analysis.</p>
          
          <button 
            onClick={handleDownloadCSV} 
            disabled={isGenerating}
            className="w-full max-w-xs py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black transition-colors shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin"/> : <Download className="w-5 h-5"/>}
            {isGenerating ? 'Compiling...' : 'Download CSV Data'}
          </button>
        </div>

      </div>

      {/* EXPORT DASHBOARD */}
      <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-lg">
        <h3 className="text-xl font-black text-slate-900 tracking-tight mb-6 flex items-center gap-2">
          <History className="w-6 h-6 text-brand-600"/> Recent Exports History
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="pb-3 px-2">Report ID</th>
                <th className="pb-3 px-2">Format</th>
                <th className="pb-3 px-2">Generated At</th>
                <th className="pb-3 px-2">File Size</th>
                <th className="pb-3 px-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm font-bold text-slate-700">
              {reports.map((report) => (
                <tr key={report.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-2 text-slate-900">{report.id}</td>
                  <td className="py-4 px-2">
                    <span className={`px-2 py-1 rounded-md text-[10px] uppercase tracking-wider ${
                      report.type === 'PDF' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {report.type}
                    </span>
                  </td>
                  <td className="py-4 px-2 text-slate-500">{report.timestamp}</td>
                  <td className="py-4 px-2 text-slate-500">{report.size}</td>
                  <td className="py-4 px-2 text-right">
                    <button className="text-brand-600 hover:text-brand-800 text-xs font-black uppercase tracking-widest">Redownload</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
