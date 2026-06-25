import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Droplet, Thermometer, Wind, AlertTriangle, Trash2, Sliders } from 'lucide-react';
import { AlertItem, TabType } from '../types';

interface AlertsViewProps {
  alerts: AlertItem[];
  setAlerts: React.Dispatch<React.SetStateAction<AlertItem[]>>;
  setActiveTab: (tab: TabType) => void;
}

export default function AlertsView({ alerts, setAlerts, setActiveTab }: AlertsViewProps) {
  
  const handleDismiss = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const handleClearAll = () => {
    setAlerts([]);
  };

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-[#1a1c1c] tracking-tight">Notification Center</h2>
          <p className="text-xs text-[#40493d]">Real-time botanical intelligence and environmental alerts.</p>
        </div>
        {alerts.length > 0 && (
          <button 
            onClick={handleClearAll}
            className="text-xs text-red-600 font-semibold hover:underline flex items-center gap-1 bg-red-50 px-3 py-1.5 rounded-full"
          >
            <Trash2 size={12} />
            Clear All
          </button>
        )}
      </div>

      {/* Threshold Config Button */}
      <button 
        onClick={() => setActiveTab('settings')}
        className="w-full flex items-center justify-center gap-2 py-3 px-6 border border-[#0d631b] text-[#0d631b] font-bold text-sm rounded-2xl hover:bg-[#0d631b]/5 transition-all active:scale-[0.99]"
      >
        <Sliders size={16} />
        Configure Alert Thresholds
      </button>

      {/* Alerts list */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {alerts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 border border-dashed border-black/10 rounded-3xl space-y-2 bg-white"
            >
              <Bell size={32} className="mx-auto text-[#bfcaba]" />
              <p className="text-sm font-semibold text-[#1a1c1c]">No Active Notifications</p>
              <p className="text-xs text-[#40493d]">Everything is running perfectly.</p>
            </motion.div>
          ) : (
            alerts.map((alert) => (
              <motion.div 
                key={alert.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card rounded-2xl p-5 relative overflow-hidden border border-white bg-white shadow-sm flex gap-4 group"
              >
                {/* Visual Accent Icon */}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                  alert.type === 'critical' ? 'bg-red-50 text-red-600 border border-red-100' :
                  alert.type === 'warning' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 
                  'bg-emerald-50 text-emerald-600 border border-emerald-100'
                }`}>
                  {alert.title.toLowerCase().includes('moisture') ? <Droplet size={20} /> :
                   alert.title.toLowerCase().includes('temperature') ? <Thermometer size={20} /> :
                   alert.title.toLowerCase().includes('pump') ? <Wind size={20} /> : <AlertTriangle size={20} />}
                </div>

                <div className="flex-grow space-y-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                      alert.type === 'critical' ? 'bg-red-100 text-red-700' :
                      alert.type === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {alert.type}
                    </span>
                    <span className="text-[10px] font-mono text-[#40493d]/70">{alert.time}</span>
                  </div>

                  <h3 className="text-sm font-bold text-[#1a1c1c]">{alert.title}</h3>
                  <p className="text-xs text-[#40493d] leading-relaxed">{alert.description}</p>
                </div>

                {/* Dismiss Button */}
                <button 
                  onClick={() => handleDismiss(alert.id)}
                  className="opacity-0 group-hover:opacity-100 absolute top-4 right-4 text-[#40493d] hover:text-[#1a1c1c] p-1 rounded-full hover:bg-black/5 transition-all"
                  title="Dismiss Alert"
                >
                  <Trash2 size={14} />
                </button>

                {/* Decorative border bar */}
                <div className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r ${
                  alert.type === 'critical' ? 'from-red-500/0 via-red-500/30 to-red-500/0' :
                  alert.type === 'warning' ? 'from-amber-500/0 via-amber-500/30 to-amber-500/0' :
                  'from-emerald-500/0 via-emerald-500/30 to-emerald-500/0'
                }`} />
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Atmospheric image card */}
      <div className="rounded-3xl overflow-hidden h-44 relative border border-black/5 shadow-sm">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDfYvp2Y2vgaolnDAGhk8kefEdWnqsIrtIUWQce_G-CSdHEnNLgnC7nKrpaATKy0LQr4TOPRfrk-J7oWSNQikUGlLSEgYbBgg5XcD9hKGTYZ0TaDlqWVx-j5DxpLf_hZJCOY02murz8LjyhATXXf3ibewJHiEDcoQtBoMRqiIVgq52sTOPqQnhpEY9TOwAYC2yDIGRg_gjamumEgwXCymmaaraaIz1nOULtr-PBkVXjI4fdGrEzZE98yw')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-5" />
        <div className="absolute bottom-5 left-5 right-5">
          <p className="text-white font-serif italic text-base drop-shadow-md">"Nature is the best sensor."</p>
        </div>
      </div>
    </div>
  );
}
