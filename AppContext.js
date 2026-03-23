import React, { createContext, useContext, useState, useEffect } from 'react';
import { ref, onValue, set, push, serverTimestamp } from 'firebase/database';
import { db } from '../utils/firebase';

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

const DEFAULT_SCHEDULE = [
  { id: '1', time: '07:00', title: 'Wake Up & Brush', icon: '🌅', done: false },
  { id: '2', time: '07:30', title: 'Breakfast', icon: '🥣', done: false },
  { id: '3', time: '08:15', title: 'Get Dressed', icon: '👕', done: false },
  { id: '4', time: '09:00', title: 'Learning Time', icon: '📚', done: false },
  { id: '5', time: '10:30', title: 'Snack Break', icon: '🍎', done: false },
  { id: '6', time: '11:00', title: 'Play Outside', icon: '⚽', done: false },
  { id: '7', time: '12:30', title: 'Lunch', icon: '🍱', done: false },
  { id: '8', time: '13:00', title: 'Rest / Quiet Time', icon: '😴', done: false },
  { id: '9', time: '15:00', title: 'Art / Creative Time', icon: '🎨', done: false },
  { id: '10', time: '17:00', title: 'Therapy Session', icon: '🧩', done: false },
  { id: '11', time: '18:30', title: 'Dinner', icon: '🍽️', done: false },
  { id: '12', time: '20:00', title: 'Bedtime Routine', icon: '🌙', done: false },
];

export const AppProvider = ({ children }) => {
  const [mode, setMode] = useState(null); // 'parent' | 'child' | null
  const [childProfile, setChildProfile] = useState({ name: 'Your Child', age: 8 });
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE);
  const [stars, setStars] = useState(0);
  const [stressLevel, setStressLevel] = useState('calm'); // calm | elevated | high | crisis
  const [vitals, setVitals] = useState({
    heartRate: 78,
    spo2: 98,
    gsr: 12,
    temperature: 36.6,
  });
  const [alerts, setAlerts] = useState([]);
  const [helpRequested, setHelpRequested] = useState(false);
  const [calmingMode, setCalmingMode] = useState(false);

  // ── Firebase listeners ──────────────────────────────────────
  useEffect(() => {
    // Listen for vitals updates (ESP32 writes here)
    const vitalsRef = ref(db, 'device/vitals');
    const unsubVitals = onValue(vitalsRef, (snap) => {
      if (snap.exists()) setVitals(snap.val());
    });

    // Listen for stress level
    const stressRef = ref(db, 'device/stressLevel');
    const unsubStress = onValue(stressRef, (snap) => {
      if (snap.exists()) setStressLevel(snap.val());
    });

    // Listen for schedule
    const scheduleRef = ref(db, 'app/schedule');
    const unsubSchedule = onValue(scheduleRef, (snap) => {
      if (snap.exists()) setSchedule(snap.val());
    });

    // Listen for stars
    const starsRef = ref(db, 'app/stars');
    const unsubStars = onValue(starsRef, (snap) => {
      if (snap.exists()) setStars(snap.val());
    });

    // Listen for help requests from child
    const helpRef = ref(db, 'app/helpRequested');
    const unsubHelp = onValue(helpRef, (snap) => {
      if (snap.exists()) setHelpRequested(snap.val());
    });

    // Listen for alerts
    const alertsRef = ref(db, 'app/alerts');
    const unsubAlerts = onValue(alertsRef, (snap) => {
      if (snap.exists()) {
        const data = snap.val();
        const arr = data ? Object.values(data).reverse().slice(0, 20) : [];
        setAlerts(arr);
      }
    });

    return () => {
      unsubVitals();
      unsubStress();
      unsubSchedule();
      unsubStars();
      unsubHelp();
      unsubAlerts();
    };
  }, []);

  // ── Actions ─────────────────────────────────────────────────
  const markTaskDone = (taskId) => {
    const updated = schedule.map(t =>
      t.id === taskId ? { ...t, done: true } : t
    );
    setSchedule(updated);
    set(ref(db, 'app/schedule'), updated);
    const newStars = stars + 1;
    setStars(newStars);
    set(ref(db, 'app/stars'), newStars);
  };

  const requestHelp = () => {
    setHelpRequested(true);
    set(ref(db, 'app/helpRequested'), true);
    addAlert({ type: 'help', message: 'Child pressed the Help button', level: 'warning' });
  };

  const dismissHelp = () => {
    setHelpRequested(false);
    set(ref(db, 'app/helpRequested'), false);
  };

  const toggleCalmingMode = (val) => {
    setCalmingMode(val);
    set(ref(db, 'app/calmingMode'), val);
  };

  const addAlert = (alert) => {
    const alertsRef = ref(db, 'app/alerts');
    push(alertsRef, { ...alert, timestamp: Date.now() });
  };

  const updateSchedule = (newSchedule) => {
    setSchedule(newSchedule);
    set(ref(db, 'app/schedule'), newSchedule);
  };

  const updateChildProfile = (profile) => {
    setChildProfile(profile);
    set(ref(db, 'app/childProfile'), profile);
  };

  // Simulate ESP32 data for demo (remove when real hardware connected)
  const simulateVitals = () => {
    const levels = ['calm', 'elevated', 'high', 'crisis'];
    const hr = Math.floor(70 + Math.random() * 60);
    const gsr = Math.floor(5 + Math.random() * 40);
    let level = 'calm';
    if (hr > 110 || gsr > 30) level = 'elevated';
    if (hr > 125 || gsr > 40) level = 'high';
    if (hr > 140 || gsr > 50) level = 'crisis';
    const newVitals = { heartRate: hr, spo2: 97 + Math.floor(Math.random() * 2), gsr, temperature: 36.4 + Math.random() * 0.8 };
    setVitals(newVitals);
    setStressLevel(level);
    set(ref(db, 'device/vitals'), newVitals);
    set(ref(db, 'device/stressLevel'), level);
    if (level === 'high' || level === 'crisis') {
      addAlert({ type: 'stress', message: `Stress level: ${level.toUpperCase()} — HR: ${hr} bpm`, level });
    }
  };

  return (
    <AppContext.Provider value={{
      mode, setMode,
      childProfile, updateChildProfile,
      schedule, markTaskDone, updateSchedule,
      stars,
      stressLevel, vitals,
      alerts,
      helpRequested, requestHelp, dismissHelp,
      calmingMode, toggleCalmingMode,
      simulateVitals,
    }}>
      {children}
    </AppContext.Provider>
  );
};
