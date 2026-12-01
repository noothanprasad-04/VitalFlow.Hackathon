import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bot, X, Mic, Send, Activity, Navigation, PhoneCall } from 'lucide-react';

export default function AIAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<{sender: 'ai'|'user', text: string}[]>([
    { sender: 'ai', text: 'Hello! I am your VitalFlow AI Assistant. I can check current vitals, patient history, or trigger an emergency protocol. How can I help?' }
  ]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleResponse = (query: string) => {
    const q = query.toLowerCase();
    let responseText = "I'm sorry, I don't understand that command. Try asking for 'current vitals' or 'emergency status'.";

    if (q.includes('vital') || q.includes('heart') || q.includes('oxygen')) {
      responseText = "Currently, the patient's heart rate is fluctuating around 75 BPM and oxygen is at 98%. Everything is normal.";
    } else if (q.includes('emergency') || q.includes('sos') || q.includes('help')) {
      responseText = "If this is an emergency, please press the SOS button in the Emergency Center immediately. I am pulling up the Emergency Center for you.";
      // In a real app, this could use react-router navigate('/emergency')
    } else if (q.includes('history') || q.includes('report')) {
      responseText = "Pulling up the patient's medical history. The last anomaly was recorded on Tuesday. I can generate a PDF report for you if needed.";
    } else if (q.includes('where') || q.includes('location') || q.includes('gps')) {
      responseText = "The patient is currently located in Bangalore, India. Sending live coordinates to the Guardian Dashboard.";
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'ai', text: responseText }]);
      speak(responseText);
    }, 600);
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText;
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setInputText('');
    handleResponse(userText);
  };

  const toggleListen = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setMessages(prev => [...prev, { sender: 'user', text }]);
      handleResponse(text);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* Chat Window */}
      {isOpen && (
        <div className="w-80 md:w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden mb-4 animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-brand-600 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <Bot className="w-6 h-6" />
              <span className="font-bold">AI Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-brand-700 p-1 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  m.sender === 'user' 
                    ? 'bg-brand-600 text-white rounded-br-none' 
                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t border-slate-200">
            {/* Quick Actions */}
            <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
              <button onClick={() => {setInputText("What are the current vitals?"); handleSend();}} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 rounded-full transition-colors flex items-center gap-1"><Activity className="w-3 h-3"/> Vitals</button>
              <button onClick={() => {setInputText("Where is the patient?"); handleSend();}} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 rounded-full transition-colors flex items-center gap-1"><Navigation className="w-3 h-3"/> Location</button>
              <button onClick={() => {setInputText("Trigger emergency protocol."); handleSend();}} className="whitespace-nowrap px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 rounded-full transition-colors flex items-center gap-1"><PhoneCall className="w-3 h-3"/> Emergency</button>
            </div>

            <form onSubmit={handleSend} className="flex gap-2">
              <button 
                type="button" 
                onClick={toggleListen}
                className={`p-2 rounded-xl transition-colors ${isListening ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                <Mic className="w-5 h-5" />
              </button>
              <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask anything..." 
                className="flex-1 bg-slate-100 px-4 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              />
              <button type="submit" disabled={!inputText.trim()} className="p-2 bg-brand-600 text-white rounded-xl hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-tr from-brand-600 to-indigo-600 text-white rounded-full shadow-2xl shadow-brand-500/40 flex items-center justify-center hover:scale-105 active:scale-95 transition-all group"
      >
        <Bot className="w-7 h-7 group-hover:animate-bounce" />
      </button>
    </div>
  );
}
