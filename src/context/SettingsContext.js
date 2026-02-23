import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsContext = createContext();
export const useSettings = () => useContext(SettingsContext);

// ─── Color Detection Helper ──────────────────────────────────────────────────
// Analyze cat photo and return dominant color category
const detectCatColor = async (imageUrl) => {
  if (!imageUrl) return 'gray'; // default fallback
  
  try {
    // Fetch image and convert to data
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    
    // Simple heuristic based on filename or return default
    // In production, you'd use actual image analysis, but for a student project
    // we can use a simpler approach or just default to gray
    const url = imageUrl.toLowerCase();
    
    if (url.includes('orange') || url.includes('oranž')) return 'orange';
    if (url.includes('black') || url.includes('must')) return 'black';
    if (url.includes('white') || url.includes('valge')) return 'white';
    if (url.includes('tabby') || url.includes('triip')) return 'tabby';
    if (url.includes('gray') || url.includes('grey') || url.includes('hall')) return 'gray';
    
    // Default fallback
    return 'gray';
  } catch (e) {
    console.log('Color detection failed:', e);
    return 'gray';
  }
};

export function SettingsProvider({ children }) {
  // ── App Settings ─────────────────────────────────────────────────────────
  const [volume, setVolume] = useState(0.7);
  const [music, setMusic] = useState(0.5);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('english');
  const [notifications, setNotifications] = useState(true);
  const [gameActive, setGameActive] = useState(false);

  // ── Currency ──────────────────────────────────────────────────────────────
  const [coins, setCoins] = useState(0);

  // ── Cat Stats ─────────────────────────────────────────────────────────────
  const [catStats, setCatStats] = useState({
    hunger: 75,
    water: 60,
    happiness: 85,
  });

  // ── Inventory ─────────────────────────────────────────────────────────────
  const [inventory, setInventory] = useState({
    wet_food: 0,
    treats: 0,
    premium_food: 0,
    water: 0,
  });

  // ── Selected Shelter Cat ──────────────────────────────────────────────────
  // Stores: { id, name, imageUrl, description, color }
  const [selectedCat, setSelectedCat] = useState(null);

  // ── Load on startup ───────────────────────────────────────────────────────
  useEffect(() => {
    loadSettings();
  }, []);

  // ── Auto-save (debounced 1s) ──────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      saveSettings();
    }, 1000);
    return () => clearTimeout(timer);
  }, [volume, music, darkMode, language, notifications, coins, catStats, inventory, selectedCat]);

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
        setCoins(s.coins ?? 0);
        setCatStats(s.catStats ?? { hunger: 75, water: 60, happiness: 85 });
        setInventory(s.inventory ?? { wet_food: 0, treats: 0, premium_food: 0, water: 0 });
        setSelectedCat(s.selectedCat ?? null);
      }
    } catch (e) {
      console.log('Error loading settings:', e);
    }
  };

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem('appSettings', JSON.stringify({
        volume, music, darkMode, language, notifications,
        coins, catStats, inventory, selectedCat,
      }));
    } catch (e) {
      console.log('Error saving settings:', e);
    }
  };

  // ── Coin helpers ──────────────────────────────────────────────────────────
  const addCoins = (amount) => {
    const num = parseInt(amount, 10);
    if (!isNaN(num)) setCoins(prev => prev + num);
  };

  const spendCoins = (amount) => {
    if (coins >= amount) {
      setCoins(prev => prev - amount);
      return true;
    }
    return false;
  };

  // ── Inventory helpers ─────────────────────────────────────────────────────
  const addToInventory = (itemId, qty = 1) => {
    setInventory(prev => ({
      ...prev,
      [itemId]: (prev[itemId] ?? 0) + qty,
    }));
  };

  const useFromInventory = (itemId) => {
    if ((inventory[itemId] ?? 0) > 0) {
      setInventory(prev => ({ ...prev, [itemId]: prev[itemId] - 1 }));
      return true;
    }
    return false;
  };

  // ── Cat stat helpers ──────────────────────────────────────────────────────
  const clamp = (val) => Math.min(100, Math.max(0, val));

  const feedCat = (hungerAmount = 15, happinessAmount = 5) => {
    setCatStats(prev => ({
      ...prev,
      hunger: clamp(prev.hunger + hungerAmount),
      happiness: clamp(prev.happiness + happinessAmount),
    }));
  };

  const giveWater = (waterAmount = 10, happinessAmount = 5) => {
    setCatStats(prev => ({
      ...prev,
      water: clamp(prev.water + waterAmount),
      happiness: clamp(prev.happiness + happinessAmount),
    }));
  };

  const useBed = (happinessAmount = 15) => {
    setCatStats(prev => ({
      ...prev,
      happiness: clamp(prev.happiness + happinessAmount),
    }));
  };

  const useItemOnCat = (item) => {
    const hasItem = useFromInventory(item.id);
    if (!hasItem) return false;
    setCatStats(prev => ({
      hunger:    item.hungerRestore    ? clamp(prev.hunger    + item.hungerRestore)    : prev.hunger,
      water:     item.waterRestore     ? clamp(prev.water     + item.waterRestore)     : prev.water,
      happiness: item.happinessRestore ? clamp(prev.happiness + item.happinessRestore) : prev.happiness,
    }));
    return true;
  };

  // ── Selected cat helper ───────────────────────────────────────────────────
  // Detect color and store it with the cat data
  const chooseCat = async (cat) => {
    const color = await detectCatColor(cat.imageUrl);
    setSelectedCat({ ...cat, color });
    setCatStats({ hunger: 75, water: 75, happiness: 75 });
  };

  // ── Language helper ───────────────────────────────────────────────────────
  const getText = (english, estonian) => {
    return language === 'estonian' ? estonian : english;
  };

  return (
    <SettingsContext.Provider value={{
      // Settings
      volume, setVolume,
      music, setMusic,
      darkMode, setDarkMode,
      language, setLanguage,
      notifications, setNotifications,
      gameActive, setGameActive,
      // Coins
      coins, addCoins, spendCoins,
      // Cat stats
      catStats, feedCat, giveWater, useBed, useItemOnCat,
      // Inventory
      inventory, addToInventory, useFromInventory,
      // Selected shelter cat
      selectedCat, chooseCat,
      // Language
      getText,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}