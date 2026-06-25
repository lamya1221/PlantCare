import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Thermometer, Droplet, Sprout, CheckCircle, AlertTriangle, Clock, Plus, Settings, Play, Sparkles } from 'lucide-react';
import { TabType, SensorData, AlertItem, AppConfig } from '../types';

interface DashboardViewProps {
  sensorData: SensorData;
  setSensorData: React.Dispatch<React.SetStateAction<SensorData>>;
  config: AppConfig;
  alerts: AlertItem[];
  setAlerts: React.Dispatch<React.SetStateAction<AlertItem[]>>;
  addActivity: (title: string, description: string, type: 'critical' | 'warning' | 'info') => void;
  setActiveTab: (tab: TabType) => void;
}

export default function DashboardView({
  sensorData,
  setSensorData,
  config,
  alerts,
  addActivity,
  setActiveTab
}: DashboardViewProps) {
  const [showSimModal, setShowSimModal] = useState(false);
  const [pumpTimer, setPumpTimer] = useState<number | null>(null);

  // Status computation
  const getTempStatus = (temp: number) => {
    if (temp < config.minTemp || temp > config.maxTemp) return { text: 'ALERT', bg: 'bg-red-100 text-red-700' };
    return { text: 'OPTIMAL', bg: 'bg-[#abf4ac]/30 text-[#0d631b]' };
  };

  const getHumidityStatus = (hum: number) => {
    if (hum < config.minHumidity || hum > config.maxHumidity) return { text: 'UNSTABLE', bg: 'bg-amber-100 text-amber-700' };
    return { text: 'GOOD', bg: 'bg-[#abf4ac]/30 text-[#286b33]' };
  };

  const getMoistureStatus = (moist: number) => {
    if (moist < config.moistureThreshold) return { text: 'THIRSTY', bg: 'bg-amber-100 text-amber-800' };
    return { text: 'OPTIMAL', bg: 'bg-[#abf4ac]/30 text-[#0d631b]' };
  };

  // Water pump simulator: when pump is ON, moisture rises and pump auto-turns OFF after duration!
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (sensorData.pumpState) {
      // Simulate water pump duration timer
      let elapsed = 0;
      interval = setInterval(() => {
        elapsed += 1;
        
        // Rise moisture realistically
        setSensorData(prev => {
          const newMoisture = Math.min(prev.soilMoisture + 3, 85);
          return {
            ...prev,
            soilMoisture: newMoisture,
            lastUpdated: 'Just now'
          };
        });

        if (elapsed >= config.pumpDuration) {
          // Stop pump
          setSensorData(prev => ({ ...prev, pumpState: false }));
          addActivity('Pump Complete', `Finished auto-watering cycle of ${config.pumpDuration}s.`, 'info');
          setPumpTimer(null);
        } else {
          setPumpTimer(config.pumpDuration - elapsed);
        }
      }, 1000);
    } else {
      setPumpTimer(null);
    }

    return () => clearInterval(interval);
  }, [sensorData.pumpState, config.pumpDuration]);

  const togglePump = () => {
    const nextState = !sensorData.pumpState;
    setSensorData(prev => ({
      ...prev,
      pumpState: nextState
    }));
    if (nextState) {
      addActivity('Pump Activated', `Manual watering triggered for ${config.pumpDuration} seconds.`, 'info');
      setPumpTimer(config.pumpDuration);
    } else {
      addActivity('Pump Stopped', `Manual watering cancelled.`, 'warning');
      setPumpTimer(null);
    }
  };

  const runSimulation = (scenario: 'dry' | 'heatwave' | 'optimal' | 'healthy') => {
    setShowSimModal(false);
    if (scenario === 'dry') {
      setSensorData(prev => ({
        ...prev,
        soilMoisture: 18,
        temperature: 29.5,
        humidity: 55,
        lastUpdated: 'Just now'
      }));
      addActivity('Soil Moisture Drop', 'Critical: Soil moisture reached a dangerous 18%.', 'critical');
    } else if (scenario === 'heatwave') {
      setSensorData(prev => ({
        ...prev,
        temperature: 36.5,
        humidity: 32,
        lastUpdated: 'Just now'
      }));
      addActivity('Extreme Temperature Alert', 'Warning: High sunroom temperature detected (36.5°C).', 'warning');
    } else if (scenario === 'healthy') {
      setSensorData(prev => ({
        ...prev,
        soilMoisture: 65,
        temperature: 24.2,
        humidity: 62,
        lastUpdated: 'Just now'
      }));
      addActivity('System Balanced', 'Environmental conditions restored to healthy norms.', 'info');
    }
  };

  const tempStatus = getTempStatus(sensorData.temperature);
  const humStatus = getHumidityStatus(sensorData.humidity);
  const moistStatus = getMoistureStatus(sensorData.soilMoisture);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full h-48 rounded-3xl overflow-hidden shadow-sm border border-black/5"
      >
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuD07XecypUBWq3VaRYTSThE7-wb_8LxZvYeClGpRI32DaiSv4B1dwLbNu8SBzX7J2u4vKEdR9zCwEJHUvQa3fOuzd6yB6JNZeJBCkuNK7mlw1l0BMjVypXN6D3QRxb5eXYkSsoCkA0OQu5KSpqsxUJM2blXdECzwMrPHMi2tWbkIFZdxnvfMvspgKa4HHi-mYPdHBjQyto-meP3DelPwcG_E9ckXYFu7q8mZfXcA80nhm7rgF2rB4VcOA')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
        <div className="absolute bottom-6 left-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white drop-shadow-md">Home Garden</h2>
          <p className="text-sm text-white/90 font-medium">Healthy & Growing • {config.plantNickname}</p>
        </div>
      </motion.div>

      {/* Bento Grid Sensors */}
      <div className="grid grid-cols-2 gap-4">
        {/* Temperature Card */}
        <motion.div 
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="col-span-1 glass-card p-5 rounded-3xl shadow-sm flex flex-col justify-between h-44"
          id="card-temp"
        >
          <div className="flex justify-between items-start">
            <span className="p-2 bg-[#0d631b]/10 text-[#0d631b] rounded-xl">
              <Thermometer size={20} />
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tempStatus.bg}`}>
              {tempStatus.text}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#40493d]/80 uppercase mb-0.5">Temperature</p>
            <div className="flex items-baseline gap-0.5">
              <span className="text-3xl font-bold text-[#0d631b] font-mono">{sensorData.temperature.toFixed(1)}</span>
              <span className="text-sm font-medium text-[#40493d]">°C</span>
            </div>
          </div>
          {/* Sparkline decoration */}
          <div className="w-full h-6 mt-1 opacity-60">
            <svg className="w-full h-full" viewBox="0 0 100 20">
              <path 
                className="text-[#0d631b]" 
                d="M0,12 Q15,8 30,14 T60,8 T90,13 T100,10" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* Humidity Card */}
        <motion.div 
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="col-span-1 glass-card p-5 rounded-3xl shadow-sm flex flex-col justify-between h-44"
          id="card-humidity"
        >
          <div className="flex justify-between items-start">
            <span className="p-2 bg-[#0d631b]/10 text-[#0d631b] rounded-xl">
              <Droplet size={20} />
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${humStatus.bg}`}>
              {humStatus.text}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#40493d]/80 uppercase mb-0.5">Humidity</p>
            <div className="flex items-baseline gap-0.5">
              <span className="text-3xl font-bold text-[#0d631b] font-mono">{sensorData.humidity}</span>
              <span className="text-sm font-medium text-[#40493d]">%</span>
            </div>
          </div>
          <div className="w-full h-6 mt-1 opacity-60">
            <svg className="w-full h-full" viewBox="0 0 100 20">
              <path 
                className="text-[#0d631b]" 
                d="M0,10 Q20,4 40,12 T70,6 T100,11" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* Soil Moisture Card */}
        <motion.div 
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="col-span-1 glass-card p-5 rounded-3xl shadow-sm flex flex-col justify-between h-44"
          id="card-moisture"
        >
          <div className="flex justify-between items-start">
            <span className="p-2 bg-[#704d40]/10 text-[#704d40] rounded-xl">
              <Sprout size={20} />
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${moistStatus.bg}`}>
              {moistStatus.text}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#40493d]/80 uppercase mb-0.5">Soil Moisture</p>
            <div className="flex items-baseline gap-0.5">
              <span className="text-3xl font-bold text-[#704d40] font-mono">{sensorData.soilMoisture}</span>
              <span className="text-sm font-medium text-[#40493d]">%</span>
            </div>
          </div>
          <div className="w-full h-6 mt-1 opacity-60">
            <svg className="w-full h-full" viewBox="0 0 100 20">
              <path 
                className="text-[#704d40]" 
                d="M0,14 Q20,8 40,16 T70,10 T100,12" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* Water Pump Control */}
        <motion.div 
          whileHover={{ scale: 1.01 }}
          className={`col-span-1 p-5 rounded-3xl shadow-md flex flex-col justify-between h-44 transition-all duration-300 ${
            sensorData.pumpState ? 'bg-[#286b33] text-white shadow-emerald-900/10' : 'bg-[#0d631b] text-white'
          }`}
          id="card-pump"
        >
          <div className="flex justify-between items-start">
            <div className="p-2 bg-white/20 rounded-xl">
              <Droplet size={20} className={sensorData.pumpState ? "animate-bounce" : ""} />
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${sensorData.pumpState ? 'bg-[#abf4ac] animate-ping' : 'bg-white/40'}`} />
              <span className="text-[10px] tracking-widest uppercase font-bold text-white/80">
                {sensorData.pumpState ? 'ACTIVE' : 'MANUAL'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-white/80 uppercase">Water Pump</p>
                <span className="text-xl font-extrabold tracking-tight uppercase">
                  {sensorData.pumpState ? 'PUMPING' : 'OFF'}
                </span>
                {pumpTimer !== null && (
                  <p className="text-[10px] text-[#abf4ac] font-medium">{pumpTimer}s remaining</p>
                )}
              </div>

              {/* Toggle Switch */}
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={sensorData.pumpState} 
                  onChange={togglePump} 
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-white/40"></div>
              </label>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Last Updated */}
      <div className="flex items-center justify-center gap-2 py-1 bg-[#eeeeee]/50 rounded-2xl">
        <Clock size={14} className="text-[#40493d]" />
        <p className="text-xs text-[#40493d] font-medium">Last ESP32 Sync: {sensorData.lastUpdated}</p>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-3xl p-6 border border-black/5 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-[#1a1c1c]">Recent Activity</h3>
          <span className="text-xs text-[#0d631b] font-semibold cursor-pointer hover:underline" onClick={() => setActiveTab('alerts')}>
            View All
          </span>
        </div>
        
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {alerts.slice(0, 3).map((alert) => (
              <motion.div 
                key={alert.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-4 rounded-2xl flex items-center gap-4 border border-black/5 bg-[#f9f9f9] shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  alert.type === 'critical' ? 'bg-red-50 text-red-600' :
                  alert.type === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {alert.type === 'critical' ? <AlertTriangle size={18} /> : 
                   alert.type === 'warning' ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-sm font-semibold text-[#1a1c1c] truncate">{alert.title}</p>
                  <p className="text-xs text-[#40493d] truncate">{alert.description}</p>
                </div>
                <span className="text-[10px] font-mono text-[#40493d]/70 flex-shrink-0">{alert.time}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Simulator Floating Button */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowSimModal(true)}
        className="fixed right-6 bottom-24 w-14 h-14 bg-[#0d631b] text-white rounded-full shadow-lg flex items-center justify-center z-40 border-4 border-[#f9f9f9]"
        id="fab-add-plant"
      >
        <Sparkles size={24} />
      </motion.button>

      {/* Simulation Modal */}
      <AnimatePresence>
        {showSimModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setShowSimModal(false)}>
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-3xl max-w-md w-full p-6 space-y-6 shadow-2xl relative"
            >
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-[#1a1c1c]">ESP32 Environment Simulator</h3>
                <p className="text-xs text-[#40493d]">Inject custom simulated conditions to test alerts, graphs, and the GenAI PlantBot.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => runSimulation('dry')}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-amber-200 bg-amber-50/50 hover:bg-amber-50 text-amber-800 transition-colors text-left"
                >
                  <AlertTriangle size={24} className="text-amber-600" />
                  <span className="text-sm font-bold">Dry Soil Trigger</span>
                  <span className="text-[10px] text-amber-700/80 text-center">Drops soil moisture to 18%</span>
                </button>

                <button 
                  onClick={() => runSimulation('heatwave')}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-800 transition-colors text-left"
                >
                  <Thermometer size={24} className="text-red-600 animate-pulse" />
                  <span className="text-sm font-bold">Heat Wave</span>
                  <span className="text-[10px] text-red-700/80 text-center">Sets temp to 36.5°C & dry air</span>
                </button>

                <button 
                  onClick={() => runSimulation('healthy')}
                  className="col-span-2 flex items-center justify-center gap-2 p-4 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  <CheckCircle size={20} className="text-emerald-600" />
                  <span className="text-sm font-bold">Restore Healthy Parameters</span>
                </button>
              </div>

              <button 
                onClick={() => setShowSimModal(false)}
                className="w-full py-3 bg-[#eeeeee] text-[#1a1c1c] font-semibold rounded-xl text-sm"
              >
                Close Simulator
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
