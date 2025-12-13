import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ReactNode } from 'react';
import type { Device, SensorReading, Alert, UserSettings, PredictionData } from '@/types';


import type { ThresholdSettings } from '@/types';

export interface DeviceSettings {
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  language: string;
  theme: string;
  thresholds: ThresholdSettings;
}

// Use UserSettings for updateSettings typing
export interface DeviceContextValue {
  devices: Device[];
  selectedDevice: Device | null;
  setSelectedDevice: (device: Device | null) => void;
  sensorReadings: Record<string, SensorReading[]>;
  predictions: Record<string, PredictionData>;
  isLoading: boolean;
  addDevice: (device: Omit<Device, 'id' | 'pairedAt' | 'lastSeen'>) => Promise<void>;
  removeDevice: (deviceId: string) => Promise<void>;
  updateDevice: (deviceId: string, updates: Partial<Device>) => Promise<void>;
  selectDevice: (deviceId: string | null) => void;
  fetchSensorReadings: (deviceId: string) => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  markAlertAsRead: (alertId: string) => void;
  clearAllAlerts: () => void;
}

const DEVICES_KEY = '@ecoguard_devices';
const SETTINGS_KEY = '@ecoguard_settings';
const ALERTS_KEY = '@ecoguard_alerts';

const DEFAULT_SETTINGS: UserSettings = {
  userId: '',
  thresholds: {
    co2Warning: 1000,
    co2Critical: 2000,
    so2Warning: 0.5,
    so2Critical: 1.0,
    filterWarning: 30,
  },
  language: 'en',
  theme: 'light',
  notificationsEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
};

const generateMockSensorReadings = (deviceId: string, count: number = 20): SensorReading[] => {
  const readings: SensorReading[] = [];
  const now = Date.now();
  
  for (let i = count - 1; i >= 0; i--) {
    readings.push({
      id: `${deviceId}-${i}`,
      deviceId,
      co2: 400 + Math.random() * 1000 + Math.sin(i / 3) * 300,
      so2: 0.1 + Math.random() * 0.5 + Math.sin(i / 2) * 0.2,
      filterStatus: 100 - (i * 2) - Math.random() * 10,
      timestamp: new Date(now - i * 5 * 60 * 1000),
    });
  }
  
  return readings;
};

const generateMockPrediction = (): PredictionData => ({
  nextCo2Peak: {
    value: 1850,
    timestamp: new Date(Date.now() + 2 * 60 * 60 * 1000),
    confidence: 0.85,
  },
  nextSo2Peak: {
    value: 0.75,
    timestamp: new Date(Date.now() + 3 * 60 * 60 * 1000),
    confidence: 0.78,
  },
  filterDegradation: {
    percentage: 35,
    daysRemaining: 12,
  },
});

const DeviceContext = createContext<DeviceContextValue | undefined>(undefined);

export function DeviceProvider({ children }: { children: ReactNode }) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [sensorReadings, setSensorReadings] = useState<Record<string, SensorReading[]>>({});
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [predictions, setPredictions] = useState<Record<string, PredictionData>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadData();
  }, []);

  const checkThresholds = useCallback((reading: SensorReading) => {
    const newAlerts: Alert[] = [];

    if (reading.co2 > settings.thresholds.co2Critical) {
      newAlerts.push({
        id: `alert-${Date.now()}-co2`,
        deviceId: reading.deviceId,
        type: 'co2_high',
        severity: 'critical',
        message: `Critical CO₂ level detected: ${reading.co2.toFixed(0)} ppm`,
        value: reading.co2,
        threshold: settings.thresholds.co2Critical,
        timestamp: new Date(),
        read: false,
      });
    }

    if (reading.so2 > settings.thresholds.so2Critical) {
      newAlerts.push({
        id: `alert-${Date.now()}-so2`,
        deviceId: reading.deviceId,
        type: 'so2_high',
        severity: 'critical',
        message: `Critical SO₂ level detected: ${reading.so2.toFixed(2)} ppm`,
        value: reading.so2,
        threshold: settings.thresholds.so2Critical,
        timestamp: new Date(),
        read: false,
      });
    }

    if (newAlerts.length > 0) {
      setAlerts(prev => {
        const updated = [...newAlerts, ...prev];
        AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(updated));
        return updated;
      });
    }
  }, [settings]);

  const simulateRealtimeData = useCallback((deviceId: string) => {
    setSensorReadings(prev => {
      const existingReadings = prev[deviceId] || [];
      const lastReading = existingReadings[existingReadings.length - 1];
      
      const newReading: SensorReading = {
        id: `${deviceId}-${Date.now()}`,
        deviceId,
        co2: lastReading ? lastReading.co2 + (Math.random() - 0.5) * 100 : 800,
        so2: lastReading ? Math.max(0, lastReading.so2 + (Math.random() - 0.5) * 0.1) : 0.3,
        filterStatus: lastReading ? Math.max(0, lastReading.filterStatus - 0.1) : 70,
        timestamp: new Date(),
      };
      
      const updatedReadings = [...existingReadings, newReading].slice(-50);
      
      checkThresholds(newReading);
      
      return { ...prev, [deviceId]: updatedReadings };
    });
  }, [checkThresholds]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (selectedDevice) {
        simulateRealtimeData(selectedDevice.id);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedDevice, simulateRealtimeData]);

  const loadData = async () => {
    try {
      const [devicesJson, settingsJson, alertsJson] = await Promise.all([
        AsyncStorage.getItem(DEVICES_KEY),
        AsyncStorage.getItem(SETTINGS_KEY),
        AsyncStorage.getItem(ALERTS_KEY),
      ]);

      if (devicesJson) {
        const loadedDevices = JSON.parse(devicesJson);
        setDevices(loadedDevices);
        
        if (loadedDevices.length > 0) {
          setSelectedDevice(loadedDevices[0]);
          const readings = generateMockSensorReadings(loadedDevices[0].id);
          setSensorReadings({ [loadedDevices[0].id]: readings });
          setPredictions({ [loadedDevices[0].id]: generateMockPrediction() });
        }
      }

      if (settingsJson) {
        setSettings(JSON.parse(settingsJson));
      }

      if (alertsJson) {
        setAlerts(JSON.parse(alertsJson));
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addDevice = async (deviceData: Omit<Device, 'id' | 'pairedAt' | 'lastSeen'>) => {
    const newDevice: Device = {
      ...deviceData,
      id: Math.random().toString(36).substring(7),
      pairedAt: new Date(),
      lastSeen: new Date(),
    };

    const updatedDevices = [...devices, newDevice];
    setDevices(updatedDevices);
    setSelectedDevice(newDevice);
    
    const readings = generateMockSensorReadings(newDevice.id);
    setSensorReadings(prev => ({ ...prev, [newDevice.id]: readings }));
    setPredictions(prev => ({ ...prev, [newDevice.id]: generateMockPrediction() }));
    
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(updatedDevices));
  };

  const removeDevice = async (deviceId: string) => {
    const updatedDevices = devices.filter(d => d.id !== deviceId);
    setDevices(updatedDevices);
    
    if (selectedDevice?.id === deviceId) {
      setSelectedDevice(updatedDevices[0] || null);
    }
    
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(updatedDevices));
  };

  const updateDevice = async (deviceId: string, updates: Partial<Device>) => {
    const updatedDevices = devices.map(d => 
      d.id === deviceId ? { ...d, ...updates } : d
    );
    setDevices(updatedDevices);
    
    if (selectedDevice?.id === deviceId) {
      setSelectedDevice({ ...selectedDevice, ...updates });
    }
    
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(updatedDevices));
  };

  const selectDevice = useCallback((deviceId: string | null) => {
    if (!deviceId) {
      setSelectedDevice(null);
      return;
    }
    
    const device = devices.find(d => d.id === deviceId);
    if (device) {
      setSelectedDevice(device);
      
      if (!sensorReadings[deviceId]) {
        const readings = generateMockSensorReadings(deviceId);
        setSensorReadings(prev => ({ ...prev, [deviceId]: readings }));
      }
      
      if (!predictions[deviceId]) {
        setPredictions(prev => ({ ...prev, [deviceId]: generateMockPrediction() }));
      }
    }
  }, [devices, sensorReadings, predictions]);

  const fetchSensorReadings = async (deviceId: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const readings = generateMockSensorReadings(deviceId, 50);
    setSensorReadings(prev => ({ ...prev, [deviceId]: readings }));
  };

  const updateSettings = async (updates: Partial<UserSettings>) => {
    const updatedSettings = { ...settings, ...updates };
    setSettings(updatedSettings);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings));
  };

  const markAlertAsRead = (alertId: string) => {
    setAlerts(prev => {
      const updated = prev.map(a => a.id === alertId ? { ...a, read: true } : a);
      AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearAllAlerts = () => {
    setAlerts([]);
    AsyncStorage.removeItem(ALERTS_KEY);
  };

  return (
    <DeviceContext.Provider value={{
      devices,
      selectedDevice,
      setSelectedDevice, // <- expose setter here
      sensorReadings,
      predictions,
      isLoading,
      addDevice,
      removeDevice,
      updateDevice,
      selectDevice,
      fetchSensorReadings,
      updateSettings,
      markAlertAsRead,
      clearAllAlerts,
    }}>
      {children}
    </DeviceContext.Provider>
  );
}

export function useDevices() {
  const ctx = useContext(DeviceContext);
  if (!ctx) throw new Error('useDevices must be used within DeviceProvider');
  return ctx;
}
