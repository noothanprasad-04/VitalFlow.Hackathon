import React, { useState, useEffect, useRef } from 'react';
import { Bot, Mic, Send, Activity, Navigation, Search, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVitals } from '../contexts/VitalsContext';

type Message = { role: 'user' | 'ai' | 'system'; text: string };

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([{ role: 'ai', text: 'Hello! I am your VitalFlow AI Assistant. You can type or use voice commands to check vitals, find a patient, navigate the system, or ask general questions.' }]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [groqEnabled, setGroqEnabled] = useState<boolean | null>(null);
  
  const navigate = useNavigate();
  const { vitals, isEmergencyDispatched, dispatchData } = useVitals();
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check if Groq API key exists
    setGroqEnabled(!!import.meta.env.VITE_GROQ_API_KEY);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleVoiceCommand = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech Recognition API is not supported in this browser.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
      // Auto-submit after transcription
      setTimeout(() => processInput(transcript), 500);
    };

    recognition.start();
  };

  const executeFallbackEngine = (query: string): string => {
    const q = query.toLowerCase();
    
    // Telemetry Routing
    if (q.includes('heart rate') || q.includes('bpm') || q.includes('status') || q.includes('vitals') || q.includes('spo2') || q.includes('risk')) {
      return `Your current heart rate is ${vitals.bpm} BPM and your status is ${vitals.emergencyStatus}. Your oxygen level is ${vitals.spo2}% with a risk score of ${vitals.riskScore}.`;
    }
    
    // GPS Routing
    if (q.includes('where') || q.includes('arjun') || q.includes('location') || q.includes('gps')) {
      return "Arjun is currently being tracked near Chikkabanavara, Bengaluru.";
    }

    // Navigation Routing
    if (q.includes('doctor') && (q.includes('dashboard') || q.includes('console') || q.includes('show'))) {
      setTimeout(() => navigate('/doctor-console'), 1500);
      return "Opening Doctor Console.";
    }
    if (q.includes('guardian') && (q.includes('console') || q.includes('show'))) {
      setTimeout(() => navigate('/guardian-console'), 1500);
      return "Opening Guardian Console.";
    }
    if (q.includes('emergency') && (q.includes('timeline') || q.includes('show'))) {
      setTimeout(() => navigate('/emergency-timeline'), 1500);
      return "Opening Emergency Timeline.";
    }

    // General Knowledge Fallbacks
    if (q.includes('prime minister') && q.includes('india')) return "The current Prime Minister of India is Narendra Modi.";
    if (q.includes('ai') || q.includes('artificial intelligence')) return "AI stands for Artificial Intelligence. It involves the development of computer systems capable of performing tasks that typically require human intelligence, such as visual perception, speech recognition, and decision-making.";
    if (q.includes('joke')) return "Why did the doctor tell the nurse to walk on her tiptoes? So she wouldn't wake the sleeping pills!";
    if (q.includes('machine learning')) return "Machine learning is a subset of AI that focuses on building systems that learn from data and improve their performance over time without being explicitly programmed.";

    return "I am operating in intelligent fallback mode. I didn't quite catch that. Try asking about patient vitals, locations, or ask me to navigate to the doctor console.";
  };

  const processInput = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    let finalResponse = "";

    try {
      // 1. Try Groq API first if key exists
      const apiKey = import.meta.env.VITE_GROQ_API_KEY;
      
      if (apiKey) {
        // Generate system context dynamically based on vitals and dispatch status
        const systemPrompt = `You are the VitalFlow AI Assistant, an intelligent healthcare companion.
Your primary role is to answer questions based on the current live patient data. Be brief, professional, and helpful.

CURRENT PATIENT VITALS:
- Patient: Arjun (ID: PT-001)
- Current BPM: ${vitals.bpm}
- Current SpO2: ${vitals.spo2}%
- AI Risk Score: ${vitals.riskScore}/100
- Emergency Status: ${vitals.emergencyStatus}

${isEmergencyDispatched ? `
EMERGENCY DISPATCH PROTOCOL IS ACTIVE!
- Case ID: ${dispatchData?.caseId}
- Ambulance Assigned: ${dispatchData?.ambulanceNumber}
- Driver: ${dispatchData?.driverName} (${dispatchData?.driverPhone})
- Routing to: ${dispatchData?.assignedHospital}
- Selected Route: ${dispatchData?.routeType}
- ETA: ${dispatchData?.eta}
- Ambulance Status: ${dispatchData?.status}

If asked about the ambulance, hospital, or route, use this live dispatch data to answer.` : `
NO EMERGENCY DISPATCH ACTIVE.
If asked about an ambulance, state that no ambulance is currently dispatched.
`}

When asked about the patient's vitals, always use the CURRENT PATIENT VITALS provided above. If the vitals indicate a CRITICAL or WARNING status, urge caution or immediate medical attention.`;
          
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: text }
            ],
            temperature: 0.5,
            max_tokens: 150
          })
        });

        if (res.ok) {
          const data = await res.json();
          finalResponse = data.choices[0].message.content;
        } else {
          throw new Error('Groq API Error');
        }
      } else {
        // Force fallback if no key
        throw new Error('No API Key');
      }
    } catch (err) {
      console.warn("Falling back to local intent engine:", err);
      // 2. Intelligent Fallback Engine
      finalResponse = executeFallbackEngine(text);
    }

    setIsTyping(false);
    setMessages(prev => [...prev, { role: 'ai', text: finalResponse }]);
    speakText(finalResponse);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    processInput(inputText);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10 h-[calc(100vh-80px)] flex flex-col font-sans animate-fade-in-up">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] shrink-0 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <div className="bg-brand-100 p-2 rounded-xl text-brand-600"><Bot className="w-8 h-8"/></div> VitalFlow Intelligence
          </h1>
          <p className="text-slate-500 mt-1 font-bold">Voice-Activated Clinical AI Assistant</p>
        </div>
        <div className="flex flex-col items-end">
          {groqEnabled === false && (
            <div className="px-3 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black tracking-widest uppercase flex items-center gap-2 border border-amber-200">
              <AlertCircle className="w-3 h-3"/> Local Fallback Engine Active
            </div>
          )}
          {groqEnabled === true && (
            <div className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black tracking-widest uppercase flex items-center gap-2 border border-emerald-200">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> Groq Cloud Active
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/60 shadow-lg flex-1 flex flex-col overflow-hidden">
        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/50">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-4 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-brand-600 text-white rounded-br-sm' 
                  : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
              }`}>
                {msg.role === 'ai' && (
                  <div className="flex items-center gap-2 mb-2">
                    <Bot className="w-4 h-4 text-brand-600"/>
                    <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">VitalFlow AI</span>
                  </div>
                )}
                <p className="font-semibold text-[15px] leading-relaxed">{msg.text}</p>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-bl-sm flex gap-2 items-center shadow-sm">
                <Loader2 className="w-4 h-4 text-brand-500 animate-spin"/>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">AI is thinking</span>
              </div>
            </div>
          )}
          {isListening && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-bl-sm flex gap-2 items-center shadow-sm">
                <Mic className="w-4 h-4 text-rose-500 animate-pulse"/>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Listening...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="flex flex-wrap gap-2 mb-4">
            <button onClick={() => processInput("What is my current heart rate?")} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-black text-slate-600 rounded-xl flex items-center gap-2 transition-colors"><Activity className="w-3 h-3 text-rose-500"/> Check Vitals</button>
            <button onClick={() => processInput("Where is Arjun?")} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-black text-slate-600 rounded-xl flex items-center gap-2 transition-colors"><Navigation className="w-3 h-3 text-brand-500"/> Location</button>
            <button onClick={() => processInput("Show doctor dashboard.")} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-black text-slate-600 rounded-xl flex items-center gap-2 transition-colors"><Search className="w-3 h-3 text-emerald-500"/> Open Doctor Console</button>
          </div>
          <form onSubmit={handleSend} className="flex gap-3">
            <input 
              type="text" 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Ask me anything or click the mic to speak..." 
              className="flex-1 px-5 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none font-semibold text-slate-800 transition-all"
            />
            <button type="button" onClick={handleVoiceCommand} className={`p-4 rounded-2xl transition-colors shadow-sm border-2 ${isListening ? 'bg-rose-100 text-rose-600 border-rose-200 animate-pulse' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'}`}>
              <Mic className="w-6 h-6" />
            </button>
            <button type="submit" disabled={isTyping} className="px-6 py-4 bg-brand-600 hover:bg-brand-500 text-white rounded-2xl font-black transition-colors shadow-lg shadow-brand-600/30 flex items-center gap-2 disabled:opacity-50">
              <Send className="w-5 h-5" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
