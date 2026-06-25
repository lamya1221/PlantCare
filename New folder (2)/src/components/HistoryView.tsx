import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sprout, Thermometer, FileDown, Droplet } from 'lucide-react';
import { SensorData, AppConfig } from '../types';

interface HistoryViewProps {
  sensorData: SensorData;
  config: AppConfig;
}

type RangeType = '1h' | '24h' | '7d' | '30d';

interface HistoricalDataPoint {
  timeLabel: string;
  moisture: number;
  temp: number;
  pumpEvent?: boolean;
}

export default function HistoryView({ sensorData, config }: HistoryViewProps) {
  const [range, setRange] = useState<RangeType>('24h');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Seed historic data for each timeframe
  const datasets: Record<RangeType, HistoricalDataPoint[]> = {
    '1h': [
      { timeLabel: '08:00 AM', moisture: 42, temp: 28.5 },
      { timeLabel: '08:15 AM', moisture: 41, temp: 28.6 },
      { timeLabel: '08:30 AM', moisture: 40, temp: 28.8 },
      { timeLabel: '08:45 AM', moisture: 39, temp: 29.1 },
      { timeLabel: '09:00 AM', moisture: 58, temp: 27.8, pumpEvent: true },
      { timeLabel: 'NOW', moisture: sensorData.soilMoisture, temp: sensorData.temperature }
    ],
    '24h': [
      { timeLabel: '08:00 AM', moisture: 45, temp: 24.2 },
      { timeLabel: '12:00 PM', moisture: 68, temp: 21.5, pumpEvent: true },
      { timeLabel: '04:00 PM', moisture: 60, temp: 25.8 },
      { timeLabel: '08:00 PM', moisture: 54, temp: 23.4 },
      { timeLabel: '12:00 AM', moisture: 48, temp: 20.2 },
      { timeLabel: 'NOW', moisture: sensorData.soilMoisture, temp: sensorData.temperature }
    ],
    '7d': [
      { timeLabel: 'Mon', moisture: 68, temp: 22.4 },
      { timeLabel: 'Tue', moisture: 55, temp: 23.1, pumpEvent: true },
      { timeLabel: 'Wed', moisture: 48, temp: 24.5 },
      { timeLabel: 'Thu', moisture: 72, temp: 21.8, pumpEvent: true },
      { timeLabel: 'Fri', moisture: 61, temp: 22.9 },
      { timeLabel: 'Sat', moisture: 50, temp: 23.6 },
      { timeLabel: 'NOW', moisture: sensorData.soilMoisture, temp: sensorData.temperature }
    ],
    '30d': [
      { timeLabel: 'Week 1', moisture: 65, temp: 21.8, pumpEvent: true },
      { timeLabel: 'Week 2', moisture: 58, temp: 22.4, pumpEvent: true },
      { timeLabel: 'Week 3', moisture: 62, temp: 23.0, pumpEvent: true },
      { timeLabel: 'Week 4', moisture: 52, temp: 23.8 },
      { timeLabel: 'NOW', moisture: sensorData.soilMoisture, temp: sensorData.temperature }
    ]
  };

  const activeData = datasets[range];

  // Calculations for stats
  const moistures = activeData.map(d => d.moisture);
  const temps = activeData.map(d => d.temp);

  const minMoist = Math.min(...moistures);
  const maxMoist = Math.max(...moistures);
  const avgMoist = Math.round(moistures.reduce((a, b) => a + b, 0) / moistures.length);

  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const avgTemp = (temps.reduce((a, b) => a + b, 0) / temps.length);

  // Generator for custom SVG paths dynamically scaling
  const width = 400;
  const height = 200;
  const padding = 20;

  const pointsCount = activeData.length;
  const stepX = (width - padding * 2) / (pointsCount - 1);

  // Helper to map values to coordinates
  const getXCoordinate = (index: number) => padding + index * stepX;
  const getYCoordinate = (val: number, min: number, max: number) => {
    const rangeVal = max - min || 1;
    // 0 is top of SVG, so we subtract scaled height from bottom
    const plotHeight = height - padding * 2;
    return height - padding - ((val - min) / rangeVal) * plotHeight;
  };

  // Generate paths
  const moisturePoints = activeData.map((d, i) => ({
    x: getXCoordinate(i),
    y: getYCoordinate(d.moisture, 0, 100)
  }));

  const tempPoints = activeData.map((d, i) => ({
    x: getXCoordinate(i),
    y: getYCoordinate(d.temp, 10, 45) // scale temp from 10 to 45
  }));

  const makeLinePath = (pts: {x: number, y: number}[]) => {
    if (pts.length === 0) return '';
    return pts.reduce((acc, curr, i) => i === 0 ? `M${curr.x},${curr.y}` : `${acc} L${curr.x},${curr.y}`, '');
  };

  const makeAreaPath = (pts: {x: number, y: number}[]) => {
    if (pts.length === 0) return '';
    const linePath = makeLinePath(pts);
    return `${linePath} L${pts[pts.length - 1].x},${height - padding} L${pts[0].x},${height - padding} Z`;
  };

  const moistureLine = makeLinePath(moisturePoints);
  const moistureArea = makeAreaPath(moisturePoints);
  const tempLine = makeLinePath(tempPoints);

  // Real CSV Exporter Function
  const handleExportCSV = () => {
    const headers = 'Timestamp,Plant Nickname,Soil Moisture (%),Temperature (C)\n';
    const rows = activeData.map(d => {
      const displayLabel = d.timeLabel === 'NOW' ? new Date().toLocaleTimeString() : d.timeLabel;
      return `"${displayLabel}","${config.plantNickname}",${d.moisture.toFixed(0)},${d.temp.toFixed(1)}`;
    }).join('\n');

    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + rows);
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `${config.plantNickname.replace(/\s+/g, '_')}_growth_history_${range}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header & Time range selector */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#1a1c1c] tracking-tight">Growth History</h2>
        <div className="flex p-1 bg-[#eeeeee] rounded-2xl gap-1">
          {(['1h', '24h', '7d', '30d'] as RangeType[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                range === r 
                  ? 'bg-white text-[#0d631b] shadow-sm' 
                  : 'text-[#40493d] hover:text-[#0d631b]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="bg-white rounded-3xl p-6 border border-black/5 shadow-sm space-y-6 relative overflow-hidden">
        <div className="flex justify-between items-center">
          <div className="flex gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#0d631b]" />
              <span className="text-xs font-bold text-[#40493d]">Moisture</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#704d40]" />
              <span className="text-xs font-bold text-[#40493d]">Temp</span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[#0d631b]">
            <Droplet size={14} className="animate-pulse" />
            <span className="text-xs font-bold font-mono">Active Monitoring</span>
          </div>
        </div>

        {/* Dynamic Interactive SVG Chart */}
        <div className="w-full relative min-h-[220px]">
          <svg className="w-full h-full min-h-[200px] overflow-visible" viewBox={`0 0 ${width} ${height}`}>
            {/* Grid Lines */}
            <line stroke="#bfcaba" strokeOpacity="0.2" strokeWidth="1" x1={padding} x2={width - padding} y1={padding} y2={padding} />
            <line stroke="#bfcaba" strokeOpacity="0.2" strokeWidth="1" x1={padding} x2={width - padding} y1={height / 2} y2={height / 2} />
            <line stroke="#bfcaba" strokeOpacity="0.2" strokeWidth="1" x1={padding} x2={width - padding} y1={height - padding} y2={height - padding} />

            {/* Area Fill for Moisture */}
            <path d={moistureArea} fill="#abf4ac" fillOpacity="0.15" />

            {/* Moisture Solid Line */}
            <path 
              d={moistureLine} 
              fill="none" 
              stroke="#0d631b" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
            />

            {/* Temperature Dashed Line */}
            <path 
              d={tempLine} 
              fill="none" 
              stroke="#704d40" 
              strokeWidth="2" 
              strokeDasharray="4 4" 
              strokeLinecap="round" 
            />

            {/* Pump Activation Event Markers */}
            {activeData.map((d, i) => {
              if (!d.pumpEvent) return null;
              const x = getXCoordinate(i);
              const y = getYCoordinate(d.moisture, 0, 100);
              return (
                <g key={`pump-${i}`} className="cursor-pointer">
                  {/* Outer pulsing ring */}
                  <circle cx={x} cy={y} r="10" className="text-[#0d631b]/20 fill-current pulse-event" />
                  <circle cx={x} cy={y} r="4" className="text-[#0d631b] fill-current" />
                  <text 
                    x={x} 
                    y={y - 12} 
                    className="text-[9px] font-bold fill-[#0d631b] text-center"
                    textAnchor="middle"
                  >
                    PUMP
                  </text>
                </g>
              );
            })}

            {/* Interactive Data Dots & Hover Area */}
            {activeData.map((d, i) => {
              const mx = getXCoordinate(i);
              const my = getYCoordinate(d.moisture, 0, 100);
              const isHovered = hoverIndex === i;

              return (
                <g key={`dot-${i}`} onMouseEnter={() => setHoverIndex(i)} onMouseLeave={() => setHoverIndex(null)}>
                  {/* Invisible wide interactive bar to capture touch/hover easily */}
                  <rect 
                    x={mx - stepX / 2} 
                    y="0" 
                    width={stepX} 
                    height={height} 
                    fill="transparent" 
                    className="cursor-pointer" 
                  />

                  {/* Hover guideline vertical */}
                  {isHovered && (
                    <line 
                      x1={mx} 
                      y1={padding} 
                      x2={mx} 
                      y2={height - padding} 
                      stroke="#0d631b" 
                      strokeOpacity="0.3" 
                      strokeWidth="1.5" 
                      strokeDasharray="2 2"
                    />
                  )}

                  {/* Solid dot */}
                  <circle 
                    cx={mx} 
                    cy={my} 
                    r={isHovered ? "6" : "3.5"} 
                    className={`${isHovered ? 'fill-[#0d631b] stroke-white stroke-2' : 'fill-[#0d631b]'} transition-all`} 
                  />
                </g>
              );
            })}
          </svg>

          {/* Hover Tooltip overlay */}
          <AnimatePresence>
            {hoverIndex !== null && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white/95 border border-[#0d631b]/20 p-3 rounded-2xl shadow-xl flex gap-3 text-xs z-30 backdrop-blur-md"
              >
                <div>
                  <p className="text-[10px] font-bold text-[#40493d]/70 uppercase">{activeData[hoverIndex].timeLabel}</p>
                  <div className="flex items-center gap-1 mt-0.5 font-bold text-[#0d631b]">
                    <Droplet size={12} />
                    <span>{activeData[hoverIndex].moisture}%</span>
                  </div>
                </div>
                <div className="border-l border-black/5 pl-3">
                  <p className="text-[10px] font-bold text-[#40493d]/70 uppercase">Temperature</p>
                  <div className="flex items-center gap-1 mt-0.5 font-bold text-[#704d40]">
                    <Thermometer size={12} />
                    <span>{activeData[hoverIndex].temp.toFixed(1)}°C</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Timeline labels */}
        <div className="flex justify-between text-[10px] font-bold text-[#40493d]/80 px-2 uppercase font-mono">
          {activeData.map((d, i) => (
            <span key={i} className="text-center">{d.timeLabel}</span>
          ))}
        </div>
      </div>

      {/* Statistics Grid */}
      <section className="grid grid-cols-2 gap-4">
        {/* Moisture stats */}
        <div className="bg-white rounded-3xl p-5 border border-black/5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-[#0d631b]">
            <Droplet size={18} />
            <h4 className="text-sm font-bold text-[#1a1c1c]">Soil Moisture</h4>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[#40493d]/70">MIN</span>
              <span className="text-sm font-bold font-mono text-[#1a1c1c]">{minMoist}%</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[#40493d]/70">MAX</span>
              <span className="text-sm font-bold font-mono text-[#1a1c1c]">{maxMoist}%</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[#40493d]/70">AVG</span>
              <span className="text-sm font-bold font-mono text-[#0d631b]">{avgMoist}%</span>
            </div>
          </div>
        </div>

        {/* Temp stats */}
        <div className="bg-white rounded-3xl p-5 border border-black/5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-[#704d40]">
            <Thermometer size={18} />
            <h4 className="text-sm font-bold text-[#1a1c1c]">Temperature</h4>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[#40493d]/70">MIN</span>
              <span className="text-sm font-bold font-mono text-[#1a1c1c]">{minTemp.toFixed(1)}°C</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[#40493d]/70">MAX</span>
              <span className="text-sm font-bold font-mono text-[#1a1c1c]">{maxTemp.toFixed(1)}°C</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[#40493d]/70">AVG</span>
              <span className="text-sm font-bold font-mono text-[#704d40]">{avgTemp.toFixed(1)}°C</span>
            </div>
          </div>
        </div>
      </section>

      {/* Export Report & Botanical Insight */}
      <div className="space-y-4">
        {/* Export Button */}
        <button 
          onClick={handleExportCSV}
          className="w-full py-4 bg-[#0d631b] hover:bg-[#286b33] text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98]"
        >
          <FileDown size={18} />
          Export CSV Data Report
        </button>

        {/* PlantBot recommendation */}
        <div className="bg-[#abf4ac]/10 border border-[#abf4ac] rounded-3xl p-5 relative overflow-hidden">
          <div className="flex items-start gap-4">
            <span className="p-3 bg-[#abf4ac] text-[#286b33] rounded-full">
              <Sprout size={20} />
            </span>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-[#2e7238]">PlantBot Insight</h4>
              <p className="text-xs text-[#40493d] leading-relaxed">
                Your plant's moisture levels stayed within the optimal 50-70% range for 85% of the last 24 hours. The automated pump activation at 11:42 AM successfully prevented a potential stress dip.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
