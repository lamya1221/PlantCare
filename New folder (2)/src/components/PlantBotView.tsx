import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, Sparkles, Cpu } from 'lucide-react';
import { Message, SensorData, AppConfig } from '../types';

interface PlantBotViewProps {
  sensorData: SensorData;
  config: AppConfig;
  chatHistory: Message[];
  setChatHistory: React.Dispatch<React.SetStateAction<Message[]>>;
}

export default function PlantBotView({
  sensorData,
  config,
  chatHistory,
  setChatHistory
}: PlantBotViewProps) {
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isThinking]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isThinking) return;

    setErrorText(null);
    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMessage]);
    setInputText('');
    setIsThinking(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: textToSend,
          // map history items to simpler structure
          history: chatHistory.map(m => ({ sender: m.sender, text: m.text })),
          context: {
            plantNickname: config.plantNickname,
            temperature: sensorData.temperature,
            humidity: sensorData.humidity,
            soilMoisture: sensorData.soilMoisture,
            pumpState: sensorData.pumpState ? "ON" : "OFF",
            moistureThreshold: config.moistureThreshold
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${response.status}`);
      }

      const data = await response.json();
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: data.text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory(prev => [...prev, botMessage]);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Failed to communicate with AI Care Assistant.");
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend(inputText);
    }
  };

  const quickChips = [
    "Watering tips?",
    "Is it too hot?",
    "Next fertilizer?"
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] max-w-2xl mx-auto w-full relative">
      
      {/* Scrollable messages container */}
      <div className="flex-grow overflow-y-auto px-1 py-4 space-y-4 scrollbar-none">
        
        {/* System telemetry snapshot bubble */}
        <div className="flex justify-center mb-6">
          <div className="bg-[#f3f3f3] border border-[#bfcaba]/30 rounded-2xl px-4 py-3 max-w-[90%] flex gap-3 items-start shadow-sm">
            <span className="text-[#0d631b] mt-0.5">
              <Cpu size={16} className="animate-pulse" />
            </span>
            <p className="text-xs text-[#40493d]">
              I see your soil moisture is at <span className="font-bold text-[#0d631b]">{sensorData.soilMoisture}%</span>. Would you like advice on watering your {config.plantNickname}?
            </p>
          </div>
        </div>

        {/* Chat History */}
        <AnimatePresence initial={false}>
          {chatHistory.map((msg) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex items-end gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {/* Bot Avatar */}
              {msg.sender === 'bot' && (
                <div className="w-8 h-8 rounded-full bg-[#abf4ac] flex-shrink-0 flex items-center justify-center border border-[#0d631b]/10 overflow-hidden shadow-sm">
                  <img 
                    className="w-full h-full object-cover" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAbQVIs7JLYSKjqp-3bIEmHf5CjmPi7kbXPEciMMJ4TyMEMHvOz9a5cTsLrtsfkcXSMeTrHMrG3oRlHs6uHPSGd_KKu5WeoFSKUr1yMYepwP5fU9U_vDG4YfrovH8B3i0gqbqqQkFB4MoueG-TF8g4pmh4b6Ji7YMlUqPsZcH_XBmBEtZ47IIjG2539UGACLKMOEzaGW91TAQNhMH3GGIh_6L64mYCsZyLxd-y3ef8YZmvqJ3pJh1MzzQ"
                    alt="PlantBot"
                  />
                </div>
              )}

              {/* Chat bubble text */}
              <div 
                className={`max-w-[75%] px-4 py-3 rounded-2xl shadow-sm text-sm ${
                  msg.sender === 'user' 
                    ? 'bg-[#0d631b] text-white rounded-br-none' 
                    : 'bg-[#f0f7ef] text-[#286b33] rounded-bl-none border border-[#abf4ac]/40'
                }`}
              >
                <p className="leading-relaxed">{msg.text}</p>
                <span className={`block text-[8px] text-right mt-1 opacity-70 ${msg.sender === 'user' ? 'text-white/80' : 'text-[#286b33]/80'}`}>
                  {msg.time}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Thinking State */}
        {isThinking && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-end gap-2.5 justify-start"
          >
            <div className="w-8 h-8 rounded-full bg-[#abf4ac] flex-shrink-0 flex items-center justify-center border border-[#0d631b]/10 overflow-hidden shadow-sm">
              <Bot size={16} className="text-[#0d631b] animate-bounce" />
            </div>
            <div className="px-4 py-3 bg-[#f0f7ef] text-[#286b33] rounded-2xl rounded-bl-none border border-[#abf4ac]/40 flex gap-1">
              <span className="w-1.5 h-1.5 bg-[#0d631b] rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-[#0d631b] rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-[#0d631b] rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </motion.div>
        )}

        {/* Error Notification */}
        {errorText && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs text-center font-medium">
            {errorText}
          </div>
        )}

        {/* Dummy to auto-scroll */}
        <div ref={chatEndRef} />
      </div>

      {/* Input / quick chips interaction drawer */}
      <div className="bg-[#f9f9f9] pt-2 pb-20 space-y-3">
        
        {/* Quick action chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {quickChips.map((chip, i) => (
            <button
              key={i}
              onClick={() => handleSend(chip)}
              className="whitespace-nowrap px-4 py-2 rounded-full bg-[#abf4ac]/30 border border-[#abf4ac] text-[#2e7238] font-semibold text-xs hover:bg-[#abf4ac]/50 transition-colors active:scale-95 flex-shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Text Input container */}
        <div className="flex items-center gap-2">
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask PlantBot anything..."
            disabled={isThinking}
            className="flex-grow bg-white border border-[#bfcaba] px-4 py-3.5 rounded-xl text-sm focus:outline-none focus:border-[#0d631b] focus:ring-1 focus:ring-[#0d631b] disabled:opacity-60 text-[#1a1c1c] shadow-inner"
          />
          <button 
            onClick={() => handleSend(inputText)}
            disabled={!inputText.trim() || isThinking}
            className="w-12 h-12 rounded-full bg-[#0d631b] hover:bg-[#286b33] disabled:opacity-50 text-white flex items-center justify-center shadow-md active:scale-90 transition-transform flex-shrink-0"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
