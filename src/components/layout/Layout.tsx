import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Activity, BarChart2, TrendingUp, Clock, Map, Stethoscope, 
  Shield, QrCode, Bot, Mic, Users, FileText, User, PhoneCall, LogOut, Menu, HeartPulse
} from 'lucide-react';
import GlobalEmergencyControls from './GlobalEmergencyControls';
import { useAuth } from '../../lib/AuthContext';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (e) {
      console.error(e);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Activity },
    { name: 'Historical Analysis', path: '/historical-analysis', icon: BarChart2 },
    { name: 'Smart Threshold Adaptation', path: '/smart-threshold', icon: TrendingUp },
    { name: 'Emergency Timeline', path: '/emergency-timeline', icon: Clock },
    { name: 'Live GPS Map', path: '/live-gps-map', icon: Map },
    { name: 'Doctor Console', path: '/doctor-console', icon: Stethoscope },
    { name: 'Guardian Console', path: '/guardian-console', icon: Shield },
    { name: 'QR Patient Records', path: '/qr-records', icon: QrCode },
    { name: 'VitalFlow AI Assistant', path: '/ai-assistant', icon: Bot },
    { name: 'Reports & PDF Export', path: '/reports', icon: FileText },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Features', path: '/features', icon: Shield }, // New Features Page
    { name: 'Emergency Command Center', path: '/sos', icon: PhoneCall },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-200 z-10 shadow-sm h-screen">
        <div className="h-16 flex items-center px-6 border-b border-slate-200 bg-brand-50/50">
          <HeartPulse className="h-7 w-7 text-brand-600 mr-2 animate-pulse" />
          <span className="text-xl font-bold text-slate-900 tracking-tight">VitalFlow</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              const isSOS = item.name === 'SOS Emergency Center';
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isSOS 
                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800 border border-rose-200 shadow-sm mt-4'
                      : isActive
                        ? 'bg-brand-50 text-brand-700 font-bold shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${
                    isSOS ? 'text-rose-600 animate-pulse' : isActive ? 'text-brand-600' : 'text-slate-400'
                  }`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50">
          <button onClick={handleLogout} className="flex items-center w-full px-3 py-2.5 text-sm font-semibold text-slate-700 rounded-lg hover:bg-slate-200 transition-colors">
            <LogOut className="mr-3 h-5 w-5 text-slate-500" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative h-screen">
        {/* Mobile Header */}
        <header className="md:hidden bg-white h-16 border-b border-slate-200 flex items-center justify-between px-4 z-10 shadow-sm flex-shrink-0">
          <div className="flex items-center">
            <HeartPulse className="h-6 w-6 text-brand-600 mr-2" />
            <span className="text-xl font-bold text-slate-900">VitalFlow</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <Menu className="h-6 w-6" />
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative bg-slate-50/50">
          <Outlet />
        </div>
      </main>

      {/* Global Floating AI Button */}
      <Link to="/ai-assistant" className="fixed bottom-8 right-8 w-14 h-14 bg-brand-600 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)] flex items-center justify-center text-white hover:scale-110 hover:bg-brand-500 transition-all z-50 animate-bounce">
        <Bot className="w-7 h-7" />
      </Link>

      {/* Global Emergency Control Panel */}
      <GlobalEmergencyControls />
    </div>
  );
}
