import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }) {
  const [volume, setVolume] = useState(0.7);
  const [music, setMusic] = useState(0.5);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('english');
  const [notifications, setNotifications] = useState(true);

  // Load saved settings when app starts
  useEffect(() => {
    loadSettings();
  }, []);

  // Save settings whenever they change
  useEffect(() => {
    saveSettings();
  }, [volume, music, darkMode, language, notifications]);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem('appSettings');
      if (saved) {
        const s = JSON.parse(saved);
        setVolume(s.volume ?? 0.7);
        setMusic(s.music ?? 0.5);
        setDarkMode(s.darkMode ?? false);
        setLanguage(s.language ?? 'english');
        setNotifications(s.notifications ?? true);
      }
    } catch (e) {
      console.log('Error loading settings:', e);
    }
  };

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem('appSettings', JSON.stringify({
        volume, music, darkMode, language, notifications
      }));
    } catch (e) {
      console.log('Error saving settings:', e);
    }
  };

  const getText = (english, estonian) => {
    return language === 'estonian' ? estonian : english;
  };

  return (
    <SettingsContext.Provider value={{
      volume, setVolume,
      music, setMusic,
      darkMode, setDarkMode,
      language, setLanguage,
      notifications, setNotifications,
      getText,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}