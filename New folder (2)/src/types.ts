export type TabType = 'dashboard' | 'history' | 'alerts' | 'plantbot' | 'settings';

export interface SensorData {
  temperature: number;
  humidity: number;
  soilMoisture: number;
  pumpState: boolean; // true = ON, false = OFF
  lastUpdated: string;
}

export interface AlertItem {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  time: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

export interface AppConfig {
  plantNickname: string;
  moistureThreshold: number;
  pumpDuration: number; // in seconds
  minTemp: number;
  maxTemp: number;
  minHumidity: number;
  maxHumidity: number;
  wateringAlerts: boolean;
  envCriticalAlerts: boolean;
  controller: string;
  firmware: string;
  macAddress: string;
}
