import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Save, Copy, Check, Droplet, AlertTriangle, Bell, Cpu, Trash2 } from 'lucide-react';
import { AppConfig, TabType } from '../types';

interface SettingsViewProps {
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
  onBack: () => void;
  addActivity: (title: string, description: string, type: 'critical' | 'warning' | 'info') => void;
}

export default function SettingsView({ config, setConfig, onBack, addActivity }: SettingsViewProps) {
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleCopyMAC = () => {
    navigator.clipboard.writeText(config.macAddress).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const saveSettings = () => {
    setSavedToast(true);
    addActivity('Settings Saved', 'Auto-watering & alert thresholds successfully updated.', 'info');
    setTimeout(() => {
      setSavedToast(false);
    }, 2500);
  };

  const handleNicknameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfig(prev => ({ ...prev, plantNickname: e.target.value }));
  };

  const handleMoistureThresholdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfig(prev => ({ ...prev, moistureThreshold: parseInt(e.target.value) }));
  };

  const adjustDuration = (amount: number) => {
    setConfig(prev => ({ ...prev, pumpDuration: Math.max(5, Math.min(60, prev.pumpDuration + amount)) }));
  };

  const handleToggleWatering = () => {
    setConfig(prev => ({ ...prev, wateringAlerts: !prev.wateringAlerts }));
  };

  const handleToggleCritical = () => {
    setConfig(prev => ({ ...prev, envCriticalAlerts: !prev.envCriticalAlerts }));
  };

  const handleRemoveDevice = () => {
    const confirm = window.confirm("Are you sure you want to remove the ESP32 Controller from your network? This action is irreversible.");
    if (confirm) {
      addActivity('Device Removed', 'ESP32 Controller CC:50:E3:94:6B:14 removed.', 'critical');
      alert("Device simulation: Device connection terminated.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Settings Custom Header overlay */}
      <div className="flex items-center justify-between py-1 border-b border-black/5">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-[#0d631b]/10 text-[#0d631b] rounded-full transition-colors active:scale-90"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-bold text-[#1a1c1c]">Settings</h2>
        </div>
        <button 
          onClick={saveSettings}
          className="p-2 hover:bg-[#0d631b]/10 text-[#0d631b] rounded-full transition-colors active:scale-90"
        >
          <Save size={20} />
        </button>
      </div>

      {/* Save Success Toast */}
      <AnimatePresence>
        {savedToast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-3 bg-emerald-500 text-white rounded-xl text-center text-xs font-bold shadow-md"
          >
            Settings saved successfully!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Plant Profile Section */}
      <section className="glass-card rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-[#0d631b]/10 border-2 border-[#0d631b]/20">
            <img 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuA9A1zV3aiZLbM6h9CJn-h-2roBxOa23I3Mi4SFguIFJY8qMA_zPcYu1GwQG3VpudOzj6Ge4bgxAIaDeTqCgdaO5I6lByszVyogY5lgRHcHh7-25HGdEkRdRVIm3kQoET0y_i4KsNIRRfp2uiy7sfE1i_IEoWqoBwejWBz2A3aGWnmjtGV8c9eysykomWDvYiMGj0-z96q9h0ZF236XxgrvLMPn64bz0JCjD8rxhHH-HufF4YkxDQMUmQ"
              alt="My Peace Lily"
            />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1a1c1c]">{config.plantNickname}</h3>
            <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-[#abf4ac]/30 text-[#0d631b] font-bold text-[10px] uppercase">
              INDOOR
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-[#40493d]/70 uppercase tracking-wide">Plant Nickname</label>
          <input 
            type="text" 
            value={config.plantNickname}
            onChange={handleNicknameChange}
            className="w-full bg-[#eeeeee]/60 border-b-2 border-[#0d631b] py-2 px-3 rounded-t-xl text-sm focus:outline-none focus:bg-[#0d631b]/5 transition-colors"
          />
        </div>
      </section>

      {/* Auto-Watering Rules */}
      <section className="glass-card rounded-3xl p-5 shadow-sm space-y-6">
        <div className="flex items-center gap-2 text-[#0d631b] border-b border-black/5 pb-2">
          <Droplet size={18} />
          <h3 className="text-base font-bold text-[#1a1c1c]">Auto-Watering Rules</h3>
        </div>

        <div className="space-y-5">
          {/* Soil moisture trigger */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-bold text-[#1a1c1c]">Moisture Threshold</label>
              <span className="font-mono text-xs font-bold text-[#0d631b] bg-[#abf4ac]/30 px-3 py-1 rounded-full">
                {config.moistureThreshold}%
              </span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={config.moistureThreshold}
              onChange={handleMoistureThresholdChange}
              className="w-full h-1.5 bg-[#bfcaba]/40 rounded-lg appearance-none cursor-pointer accent-[#0d631b]"
            />
            <p className="text-[10px] text-[#40493d]/80 leading-normal">
              Pump will trigger automatically when soil moisture drops below this level.
            </p>
          </div>

          {/* Cycle duration */}
          <div className="flex justify-between items-center bg-[#f9f9f9] p-3 rounded-2xl border border-black/5">
            <div>
              <label className="text-sm font-bold text-[#1a1c1c]">Watering Duration</label>
              <p className="text-[10px] text-[#40493d]/80">Pump active time per cycle</p>
            </div>
            
            <div className="flex items-center gap-3 bg-[#eeeeee] rounded-full p-1 border border-black/5">
              <button 
                onClick={() => adjustDuration(-5)}
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm font-bold text-[#1a1c1c] text-sm active:scale-90"
              >
                -
              </button>
              <span className="font-mono text-xs font-bold w-10 text-center">{config.pumpDuration}s</span>
              <button 
                onClick={() => adjustDuration(5)}
                className="w-8 h-8 rounded-full bg-[#0d631b] text-white flex items-center justify-center shadow-sm font-bold text-sm active:scale-90"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Alert Thresholds */}
      <section className="glass-card rounded-3xl p-5 shadow-sm space-y-6">
        <div className="flex items-center gap-2 text-[#704d40] border-b border-black/5 pb-2">
          <AlertTriangle size={18} />
          <h3 className="text-base font-bold text-[#1a1c1c]">Alert Thresholds</h3>
        </div>

        <div className="space-y-6">
          {/* Temperature thresholds */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-[#40493d]">
              <span>Temperature Safety</span>
              <span className="font-mono text-[#0d631b]">{config.minTemp}°C - {config.maxTemp}°C</span>
            </div>
            <div className="relative h-6 flex items-center">
              <div className="absolute w-full h-1.5 bg-[#bfcaba]/40 rounded-full" />
              <div className="absolute left-[20%] right-[30%] h-1.5 bg-[#0d631b] rounded-full" />
              <div className="absolute left-[20%] w-5 h-5 bg-white border-2 border-[#0d631b] rounded-full shadow-md cursor-pointer" />
              <div className="absolute right-[30%] w-5 h-5 bg-white border-2 border-[#0d631b] rounded-full shadow-md cursor-pointer" />
            </div>
            <p className="text-[9px] text-[#40493d]/80 text-center">Standard indoor range for waxy cultivars.</p>
          </div>

          {/* Humidity thresholds */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-[#40493d]">
              <span>Humidity Safety</span>
              <span className="font-mono text-[#0d631b]">{config.minHumidity}% - {config.maxHumidity}%</span>
            </div>
            <div className="relative h-6 flex items-center">
              <div className="absolute w-full h-1.5 bg-[#bfcaba]/40 rounded-full" />
              <div className="absolute left-[35%] right-[25%] h-1.5 bg-[#0d631b] rounded-full" />
              <div className="absolute left-[35%] w-5 h-5 bg-white border-2 border-[#0d631b] rounded-full shadow-md cursor-pointer" />
              <div className="absolute right-[25%] w-5 h-5 bg-white border-2 border-[#0d631b] rounded-full shadow-md cursor-pointer" />
            </div>
          </div>
        </div>
      </section>

      {/* Notifications Preferences */}
      <section className="glass-card rounded-3xl p-5 shadow-sm space-y-5">
        <div className="flex items-center gap-2 text-[#0d631b] border-b border-black/5 pb-2">
          <Bell size={18} />
          <h3 className="text-base font-bold text-[#1a1c1c]">Notification Preferences</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="max-w-[80%]">
              <p className="text-sm font-bold text-[#1a1c1c]">Watering Alerts</p>
              <p className="text-[10px] text-[#40493d]">Notify when reservoir tank is empty or valve fails</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={config.wateringAlerts} 
                onChange={handleToggleWatering} 
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-[#bfcaba]/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0d631b]"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div className="max-w-[80%]">
              <p className="text-sm font-bold text-[#1a1c1c]">Environment Critical</p>
              <p className="text-[10px] text-[#40493d]">Trigger instant alerts on extreme climate drops</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={config.envCriticalAlerts} 
                onChange={handleToggleCritical} 
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-[#bfcaba]/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0d631b]"></div>
            </label>
          </div>
        </div>
      </section>

      {/* Device Information */}
      <section className="glass-card rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-black/5 pb-2">
          <div className="flex items-center gap-2 text-[#0d631b]">
            <Cpu size={18} />
            <h3 className="text-base font-bold text-[#1a1c1c]">Device Info</h3>
          </div>
          <span className="flex items-center gap-1.5 px-3 py-1 bg-[#abf4ac]/30 text-[#0d631b] rounded-full text-[10px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0d631b] animate-ping" />
            ONLINE
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-[#f9f9f9] border border-black/5 rounded-2xl">
            <p className="text-[10px] font-bold text-[#40493d]/70 uppercase mb-0.5">Controller</p>
            <p className="font-mono font-semibold text-[#1a1c1c]">{config.controller}</p>
          </div>
          <div className="p-3 bg-[#f9f9f9] border border-black/5 rounded-2xl">
            <p className="text-[10px] font-bold text-[#40493d]/70 uppercase mb-0.5">Firmware</p>
            <p className="font-mono font-semibold text-[#1a1c1c]">{config.firmware}</p>
          </div>
          <div className="col-span-2 p-3 bg-[#f9f9f9] border border-black/5 rounded-2xl flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold text-[#40493d]/70 uppercase mb-0.5">MAC Address</p>
              <p className="font-mono font-semibold text-[#1a1c1c]">{config.macAddress}</p>
            </div>
            <button 
              onClick={handleCopyMAC}
              className="p-2 hover:bg-black/5 rounded-full transition-colors relative"
              title="Copy MAC Address"
            >
              {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} className="text-[#40493d]" />}
            </button>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="pt-2 pb-6">
        <button 
          onClick={handleRemoveDevice}
          className="w-full flex items-center justify-center gap-2 py-4 text-red-600 font-bold border-2 border-red-200 hover:bg-red-50 rounded-2xl shadow-sm transition-all active:scale-[0.98]"
        >
          <Trash2 size={16} />
          Remove Device
        </button>
      </section>
    </div>
  );
}
