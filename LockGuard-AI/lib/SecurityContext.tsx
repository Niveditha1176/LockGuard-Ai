import React, { createContext, useContext, useState, useMemo, useCallback, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type SecurityMode = 'home' | 'away' | 'auto';
export type SensitivityLevel = 'low' | 'medium' | 'high';
export type SecurityStatus = 'safe' | 'alert' | 'suspicious';
export type ThreatLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SecurityEvent {
  id: string;
  eventType: string;
  threatLevel: ThreatLevel;
  confidence: number;
  time: string;
  date: string;
  suggestedAction: string;
  status: SecurityStatus;
  acknowledged: boolean;
}

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
}

interface SecurityContextValue {
  isConnected: boolean;
  chipId: string;
  signalStatus: string;
  securityStatus: SecurityStatus;
  mode: SecurityMode;
  sensitivity: SensitivityLevel;
  lastEvent: SecurityEvent | null;
  events: SecurityEvent[];
  trustedContacts: TrustedContact[];
  isCalibrating: boolean;
  calibrationStep: number;
  calibrationComplete: boolean;
  connectDevice: () => void;
  disconnectDevice: () => void;
  setMode: (mode: SecurityMode) => void;
  setSensitivity: (level: SensitivityLevel) => void;
  acknowledgeEvent: (id: string) => void;
  startCalibration: () => void;
  advanceCalibration: () => void;
  finishCalibration: () => void;
  addTrustedContact: (name: string, phone: string) => void;
  removeTrustedContact: (id: string) => void;
}

const SecurityContext = createContext<SecurityContextValue | null>(null);

const SAMPLE_EVENTS: SecurityEvent[] = [
  {
    id: '1',
    eventType: 'Authorized Access',
    threatLevel: 'LOW',
    confidence: 95,
    time: '08:14 PM',
    date: 'Today',
    suggestedAction: 'No action needed',
    status: 'safe',
    acknowledged: true,
  },
  {
    id: '2',
    eventType: 'Suspicious Vibration Pattern',
    threatLevel: 'HIGH',
    confidence: 86,
    time: '10:42 PM',
    date: 'Today',
    suggestedAction: 'Inspect immediately',
    status: 'alert',
    acknowledged: false,
  },
  {
    id: '3',
    eventType: 'Lock Tampering',
    threatLevel: 'CRITICAL',
    confidence: 91,
    time: '11:15 PM',
    date: 'Yesterday',
    suggestedAction: 'Inspect immediately',
    status: 'alert',
    acknowledged: false,
  },
  {
    id: '4',
    eventType: 'Authorized Access',
    threatLevel: 'LOW',
    confidence: 98,
    time: '07:30 AM',
    date: 'Yesterday',
    suggestedAction: 'No action needed',
    status: 'safe',
    acknowledged: true,
  },
  {
    id: '5',
    eventType: 'Repeated Failed Attempt',
    threatLevel: 'HIGH',
    confidence: 78,
    time: '03:22 AM',
    date: '2 days ago',
    suggestedAction: 'Review security footage',
    status: 'suspicious',
    acknowledged: false,
  },
  {
    id: '6',
    eventType: 'Suspicious Handling',
    threatLevel: 'MEDIUM',
    confidence: 72,
    time: '09:45 PM',
    date: '2 days ago',
    suggestedAction: 'Monitor closely',
    status: 'suspicious',
    acknowledged: true,
  },
];

export function SecurityProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [mode, setModeState] = useState<SecurityMode>('away');
  const [sensitivity, setSensitivityState] = useState<SensitivityLevel>('medium');
  const [events, setEvents] = useState<SecurityEvent[]>(SAMPLE_EVENTS);
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([]);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibrationStep, setCalibrationStep] = useState(0);
  const [calibrationComplete, setCalibrationComplete] = useState(false);

  useEffect(() => {
    loadPersistedState();
  }, []);

  const loadPersistedState = async () => {
    try {
      const savedMode = await AsyncStorage.getItem('security_mode');
      const savedSensitivity = await AsyncStorage.getItem('sensitivity');
      const savedContacts = await AsyncStorage.getItem('trusted_contacts');
      if (savedMode) setModeState(savedMode as SecurityMode);
      if (savedSensitivity) setSensitivityState(savedSensitivity as SensitivityLevel);
      if (savedContacts) setTrustedContacts(JSON.parse(savedContacts));
    } catch (e) {
      // ignore
    }
  };

  const connectDevice = useCallback(() => {
    setIsConnected(true);
  }, []);

  const disconnectDevice = useCallback(() => {
    setIsConnected(false);
  }, []);

  const setMode = useCallback(async (m: SecurityMode) => {
    setModeState(m);
    await AsyncStorage.setItem('security_mode', m);
  }, []);

  const setSensitivity = useCallback(async (level: SensitivityLevel) => {
    setSensitivityState(level);
    await AsyncStorage.setItem('sensitivity', level);
  }, []);

  const acknowledgeEvent = useCallback((id: string) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, acknowledged: true } : e));
  }, []);

  const startCalibration = useCallback(() => {
    setIsCalibrating(true);
    setCalibrationStep(1);
    setCalibrationComplete(false);
  }, []);

  const advanceCalibration = useCallback(() => {
    setCalibrationStep(prev => prev + 1);
  }, []);

  const finishCalibration = useCallback(() => {
    setIsCalibrating(false);
    setCalibrationStep(0);
    setCalibrationComplete(true);
  }, []);

  const addTrustedContact = useCallback(async (name: string, phone: string) => {
    const newContact: TrustedContact = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      phone,
    };
    setTrustedContacts(prev => {
      const updated = [...prev, newContact];
      AsyncStorage.setItem('trusted_contacts', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeTrustedContact = useCallback(async (id: string) => {
    setTrustedContacts(prev => {
      const updated = prev.filter(c => c.id !== id);
      AsyncStorage.setItem('trusted_contacts', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const securityStatus: SecurityStatus = useMemo(() => {
    const unacknowledged = events.filter(e => !e.acknowledged);
    if (unacknowledged.some(e => e.status === 'alert')) return 'alert';
    if (unacknowledged.some(e => e.status === 'suspicious')) return 'suspicious';
    return 'safe';
  }, [events]);

  const lastEvent = useMemo(() => events[0] || null, [events]);

  const value = useMemo(() => ({
    isConnected,
    chipId: 'SG-102',
    signalStatus: 'Stable',
    securityStatus,
    mode,
    sensitivity,
    lastEvent,
    events,
    trustedContacts,
    isCalibrating,
    calibrationStep,
    calibrationComplete,
    connectDevice,
    disconnectDevice,
    setMode,
    setSensitivity,
    acknowledgeEvent,
    startCalibration,
    advanceCalibration,
    finishCalibration,
    addTrustedContact,
    removeTrustedContact,
  }), [isConnected, securityStatus, mode, sensitivity, lastEvent, events, trustedContacts, isCalibrating, calibrationStep, calibrationComplete, connectDevice, disconnectDevice, setMode, setSensitivity, acknowledgeEvent, startCalibration, advanceCalibration, finishCalibration, addTrustedContact, removeTrustedContact]);

  return (
    <SecurityContext.Provider value={value}>
      {children}
    </SecurityContext.Provider>
  );
}

export function useSecurity() {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurity must be used within SecurityProvider');
  }
  return context;
}
