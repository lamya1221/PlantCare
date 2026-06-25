import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Radio, Settings, LayoutGrid, History, Bell, Bot, ChevronLeft } from 'lucide-react';
import { TabType, SensorData, AlertItem, Message, AppConfig } from './types';

// Import Views
import DashboardView from './components/DashboardView';
import HistoryView from './components/HistoryView';
import AlertsView from './components/AlertsView';
import PlantBotView from './components/PlantBotView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const prevTabRef = useRef<TabType>('dashboard');

  // Core sensor data matching mockups
  const [sensorData, setSensorData] = useState<SensorData>({
    temperature: 28.5,
    humidity: 65,
    soilMoisture: 42,
    pumpState: false,
    lastUpdated: '2 mins ago'
  });

  // Global settings configuration
  const [config, setConfig] = useState<AppConfig>({
    plantNickname: 'My Peace Lily',
    moistureThreshold: 35,
    pumpDuration: 15,
    minTemp: 18,
    maxTemp: 28,
    minHumidity: 40,
    maxHumidity: 70,
    wateringAlerts: true,
    envCriticalAlerts: true,
    controller: 'ESP32-WROOM-32',
    firmware: 'v2.4.1-stable',
    macAddress: 'CC:50:E3:94:6B:14'
  });

  // seeded Alerts feed matching mockup and system specs
  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: 'alert-1',
      type: 'critical',
      title: 'Low Soil Moisture (18%)',
      description: 'Ficus Lyrata is approaching critical dehydration. Immediate irrigation required to prevent wilting.',
      time: '10 mins ago'
    },
    {
      id: 'alert-2',
      type: 'info',
      title: 'Pump Auto-Activated',
      description: "Automation rule 'Morning Dew' triggered. 250ml delivered to Zone A successfully.",
      time: '11 mins ago'
    },
    {
      id: 'alert-3',
      type: 'warning',
      title: 'High Temperature (36°C)',
      description: 'Ambient temperature in the sunroom exceeds optimal range for tropical plants.',
      time: '2 hours ago'
    },
    {
      id: 'alert-4',
      type: 'info',
      title: 'Self-Check Complete',
      description: 'System integrity at 100%',
      time: '12:45 PM'
    }
  ]);

  // Seeded PlantBot Chat history matching the exact chat logs screenshot
  const [chatHistory, setChatHistory] = useState<Message[]>([
    {
      id: 'seed-1',
      sender: 'bot',
      text: 'Based on current readings, your plant is healthy but could use a light watering soon.',
      time: '12:40 PM'
    },
    {
      id: 'seed-2',
      sender: 'user',
      text: 'Should I fertilize it today as well?',
      time: '12:42 PM'
    },
    {
      id: 'seed-3',
      sender: 'bot',
      text: "It's best to wait until the next watering cycle for fertilization. Your last feed was only 10 days ago.",
      time: '12:45 PM'
    }
  ]);

  // Helper to log activities dynamically
  const addActivity = (title: string, description: string, type: 'critical' | 'warning' | 'info') => {
    const newAlert: AlertItem = {
      id: `alert-${Date.now()}`,
      type,
      title,
      description,
      time: 'Just now'
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const handleTabTransition = (tab: TabType) => {
    prevTabRef.current = activeTab;
    setActiveTab(tab);
  };

  // Dynamically count active/unresolved alerts
  const criticalCount = alerts.filter(a => a.type === 'critical' || a.type === 'warning').length;

  return (
    <div className="min-h-screen bg-[#f3f3f3] md:py-8 flex justify-center items-center">
      
      {/* Mobile Frame Container for gorgeous desktop alignment */}
      <div className="w-full max-w-md bg-[#f9f9f9] min-h-[100vh] md:min-h-[850px] md:max-h-[900px] md:rounded-[40px] md:shadow-2xl relative overflow-hidden flex flex-col border border-black/5">
        
        {/* Main Header */}
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-black/5 px-6 py-4 flex items-center justify-between z-30 h-16 shrink-0">
          <div className="flex items-center gap-3">
            {activeTab === 'settings' ? (
              <button 
                onClick={() => setActiveTab(prevTabRef.current)}
                className="p-1.5 hover:bg-black/5 rounded-full text-[#0d631b]"
              >
                <ChevronLeft size={20} />
              </button>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-[#abf4ac]/25 flex items-center justify-center text-[#0d631b] border border-[#0d631b]/5 shadow-sm">
                <Radio size={20} className="animate-pulse" />
              </div>
            )}
            <div>
              <h1 className="font-bold text-[#0d631b] text-base leading-tight">
                {activeTab === 'dashboard' && 'PlantCare'}
                {activeTab === 'history' && 'Growth History'}
                {activeTab === 'alerts' && 'Notification Center'}
                {activeTab === 'plantbot' && 'Ask PlantBot'}
                {activeTab === 'settings' && 'Settings'}
              </h1>
              {activeTab !== 'settings' && (
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#0d631b] animate-ping" />
                  <span className="text-[9px] font-bold tracking-wide text-[#40493d]/80 uppercase">
                    {activeTab === 'plantbot' ? 'Online & Analyzing' : 'ESP32 Online'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {activeTab !== 'settings' && (
            <button 
              onClick={() => handleTabTransition('settings')}
              className="p-2 hover:bg-[#abf4ac]/20 text-[#40493d] hover:text-[#0d631b] rounded-full transition-colors active:scale-95 duration-200"
            >
              <Settings size={20} />
            </button>
          )}
        </header>

        {/* Scrollable View Content */}
        <main className="flex-grow overflow-y-auto px-6 pb-24 pt-4 scrollbar-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTab === 'dashboard' && (
                <DashboardView 
                  sensorData={sensorData}
                  setSensorData={setSensorData}
                  config={config}
                  alerts={alerts}
                  setAlerts={setAlerts}
                  addActivity={addActivity}
                  setActiveTab={setActiveTab}
                />
              )}
              {activeTab === 'history' && (
                <HistoryView 
                  sensorData={sensorData}
                  config={config}
                />
              )}
              {activeTab === 'alerts' && (
                <AlertsView 
                  alerts={alerts}
                  setAlerts={setAlerts}
                  setActiveTab={setActiveTab}
                />
              )}
              {activeTab === 'plantbot' && (
                <PlantBotView 
                  sensorData={sensorData}
                  config={config}
                  chatHistory={chatHistory}
                  setChatHistory={setChatHistory}
                />
              )}
              {activeTab === 'settings' && (
                <SettingsView 
                  config={config}
                  setConfig={setConfig}
                  onBack={() => setActiveTab(prevTabRef.current)}
                  addActivity={addActivity}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Global Floating Glass bottom-nav bar matching visual specification */}
        <nav className="absolute bottom-0 left-0 w-full bg-white/95 border-t border-black/5 shadow-[0_-4px_24px_rgba(0,0,0,0.03)] rounded-t-3xl px-4 py-2 flex justify-around items-center z-30">
          
          {/* Dashboard Tab */}
          <button 
            onClick={() => handleTabTransition('dashboard')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-full transition-all active:scale-90 ${
              activeTab === 'dashboard' 
                ? 'bg-[#abf4ac] text-[#2e7238]' 
                : 'text-[#40493d] hover:text-[#0d631b]'
            }`}
          >
            <LayoutGrid size={18} />
            <span className="text-[9px] font-bold uppercase tracking-wider">Dashboard</span>
          </button>

          {/* History Tab */}
          <button 
            onClick={() => handleTabTransition('history')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-full transition-all active:scale-90 ${
              activeTab === 'history' 
                ? 'bg-[#abf4ac] text-[#2e7238]' 
                : 'text-[#40493d] hover:text-[#0d631b]'
            }`}
          >
            <History size={18} />
            <span className="text-[9px] font-bold uppercase tracking-wider">History</span>
          </button>

          {/* Alerts Tab */}
          <button 
            onClick={() => handleTabTransition('alerts')}
            className={`relative flex flex-col items-center gap-1 px-4 py-2 rounded-full transition-all active:scale-90 ${
              activeTab === 'alerts' 
                ? 'bg-[#abf4ac] text-[#2e7238]' 
                : 'text-[#40493d] hover:text-[#0d631b]'
            }`}
          >
            <Bell size={18} />
            <span className="text-[9px] font-bold uppercase tracking-wider">Alerts</span>
            {criticalCount > 0 && (
              <span className="absolute -top-1 right-2.5 w-4 h-4 bg-red-600 text-white text-[8px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-bounce">
                {criticalCount}
              </span>
            )}
          </button>

          {/* PlantBot Tab */}
          <button 
            onClick={() => handleTabTransition('plantbot')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-full transition-all active:scale-90 ${
              activeTab === 'plantbot' 
                ? 'bg-[#abf4ac] text-[#2e7238]' 
                : 'text-[#40493d] hover:text-[#0d631b]'
            }`}
          >
            <Bot size={18} />
            <span className="text-[9px] font-bold uppercase tracking-wider">PlantBot</span>
          </button>

        </nav>

      </div>
    </div>
  );
}
