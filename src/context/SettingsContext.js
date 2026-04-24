import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Try to import audio utils, but don't crash if it fails
let AudioUtils = null;
try {
  AudioUtils = require('../utils/audio');
} catch (e) {
  console.log('Audio not available:', e.message);
}

const SettingsContext = createContext();
export const useSettings = () => useContext(SettingsContext);

// ─── Color Detection Helper ──────────────────────────────────────────────────
const detectCatColor = async (imageUrl) => {
  if (!imageUrl) return 'gray';
  
  try {
    const url = imageUrl.toLowerCase();
    if (url.includes('orange') || url.includes('oranž')) return 'orange';
    if (url.includes('black') || url.includes('must')) return 'black';
    if (url.includes('white') || url.includes('valge')) return 'white';
    if (url.includes('tabby') || url.includes('triip')) return 'tabby';
    if (url.includes('gray') || url.includes('grey') || url.includes('hall')) return 'gray';
    return 'gray';
  } catch (e) {
    console.log('Color detection failed:', e);
    return 'gray';
  }
};

export function SettingsProvider({ children }) {
  // ── App Settings ─────────────────────────────────────────────────────────
  const [volume, setVolume] = useState(0.7);
  const [music, setMusic] = useState(0.2); // Lower default music volume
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

  // ── Last Update Timestamp (for decay calculation) ────────────────────────
  const [lastUpdateTime, setLastUpdateTime] = useState(Date.now());

  // ── Inventory ─────────────────────────────────────────────────────────────
  const [inventory, setInventory] = useState({
    wet_food: 0,
    treats: 0,
    premium_food: 0,
    water: 0,
  });

  // ── Upgrades (permanent purchased items) ─────────────────────────────────
  const [upgrades, setUpgrades] = useState([]);

  // ── Pre-loaded Data Cache ────────────────────────────────────────────────
  const [cachedCats, setCachedCats] = useState(null);
  const [catsLoading, setCatsLoading] = useState(false);
  const [catsLastFetched, setCatsLastFetched] = useState(null);
  const [donationWebViewReady, setDonationWebViewReady] = useState(false);

  // ── Selected Shelter Cat ──────────────────────────────────────────────────
  const [selectedCat, setSelectedCat] = useState(null);

  // ── Load on startup ───────────────────────────────────────────────────────
  useEffect(() => {
    loadSettings();
    
    // Initialize audio (only if available)
    if (AudioUtils) {
      AudioUtils.initAudio();
    }
    
    // Pre-fetch cats data in background - start immediately
    preFetchCats();
  }, []);

  // ── Update music volume when slider changes ──────────────────────────────
  useEffect(() => {
    if (AudioUtils) {
      AudioUtils.setMusicVolume(music);
    }
  }, [music]);

  // ── Update SFX volume when slider changes ────────────────────────────────
  useEffect(() => {
    if (AudioUtils) {
      AudioUtils.setSfxVolume(volume);
    }
  }, [volume]);

  // ── Stat Decay Timer (every 5 minutes) ───────────────────────────────────
  useEffect(() => {
    const decayInterval = setInterval(() => {
      const { hungerMult, waterMult, happinessMult} = getDecayMultipliers();
      setCatStats(prev => {
        const clamp = (val) => Math.max(0, val);
        return {
          hunger: clamp(prev.hunger - (5 * hungerMult)),
          water: clamp(prev.water - (5 * waterMult)),
          happiness: clamp(prev.happiness - (3 * happinessMult)),
        };
      });
      setLastUpdateTime(Date.now());
    }, 5 * 60 * 1000); // 5 minutes in milliseconds

    return () => clearInterval(decayInterval);
  }, [upgrades]); // Re-run when upgrades change

  // ── Auto-save (debounced 1s) ──────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      saveSettings();
    }, 1000);
    return () => clearTimeout(timer);
  }, [volume, music, darkMode, language, notifications, coins, catStats, inventory, upgrades, selectedCat, lastUpdateTime]);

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
        
        const savedStats = s.catStats ?? { hunger: 75, water: 60, happiness: 85 };
        const savedTime = s.lastUpdateTime ?? Date.now();
        
        // Calculate decay for time away from app
        const now = Date.now();
        const minutesAway = Math.floor((now - savedTime) / (60 * 1000));
        const decayCycles = Math.floor(minutesAway / 5); // One decay per 5 minutes
        
        if (decayCycles > 0) {
          const clamp = (val) => Math.max(0, val);
          setCatStats({
            hunger: clamp(savedStats.hunger - (decayCycles * 5)),
            water: clamp(savedStats.water - (decayCycles * 5)),
            happiness: clamp(savedStats.happiness - (decayCycles * 3)),
          });
        } else {
          setCatStats(savedStats);
        }
        
        setLastUpdateTime(now);
        setInventory(s.inventory ?? { wet_food: 0, treats: 0, premium_food: 0, water: 0 });
        setUpgrades(s.upgrades ?? []);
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
        coins, catStats, inventory, upgrades, selectedCat, lastUpdateTime,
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

  // ── Upgrade helpers ───────────────────────────────────────────────────────
  const addUpgrade = (upgradeId) => {
    if (!upgrades.includes(upgradeId)) {
      setUpgrades(prev => [...prev, upgradeId]);
    }
  };

  const hasUpgrade = (upgradeId) => {
    return upgrades.includes(upgradeId);
  };

  // Calculate decay multipliers based on owned upgrades
  const getDecayMultipliers = () => {
    let hungerMult = 1.0;
    let waterMult = 1.0;
    let happinessMult = 1.0;

    // Luxury bed: -20% all decay
    if (hasUpgrade('luxury_bed')) {
      hungerMult *= 0.8;
      waterMult *= 0.8;
      happinessMult *= 0.8;
    }

    // Premium water bowl: -20% water decay
    if (hasUpgrade('premium_bowl')) {
      waterMult *= 0.8;
    }

    // Feather toy: -15% happiness decay
    if (hasUpgrade('feather_toy')) {
      happinessMult *= 0.85;
    }

    // Laser pointer: -25% happiness decay
    if (hasUpgrade('laser_pointer')) {
      happinessMult *= 0.75;
    }

    return { hungerMult, waterMult, happinessMult };
  };

  // ── Cat stat helpers ──────────────────────────────────────────────────────
  const clamp = (val) => Math.min(100, Math.max(0, val));

  const feedCat = (hungerAmount = 15, happinessAmount = 5) => {
    setCatStats(prev => ({
      ...prev,
      hunger: clamp(prev.hunger + hungerAmount),
      happiness: clamp(prev.happiness + happinessAmount),
    }));
    setLastUpdateTime(Date.now());
  };

  const giveWater = (waterAmount = 10, happinessAmount = 5) => {
    setCatStats(prev => ({
      ...prev,
      water: clamp(prev.water + waterAmount),
      happiness: clamp(prev.happiness + happinessAmount),
    }));
    setLastUpdateTime(Date.now());
  };

  const useBed = (happinessAmount = 15) => {
    setCatStats(prev => ({
      ...prev,
      happiness: clamp(prev.happiness + happinessAmount),
    }));
    setLastUpdateTime(Date.now());
  };

  const useItemOnCat = (item) => {
    const hasItem = useFromInventory(item.id);
    if (!hasItem) return false;
    setCatStats(prev => ({
      hunger:    item.hungerRestore    ? clamp(prev.hunger    + item.hungerRestore)    : prev.hunger,
      water:     item.waterRestore     ? clamp(prev.water     + item.waterRestore)     : prev.water,
      happiness: item.happinessRestore ? clamp(prev.happiness + item.happinessRestore) : prev.happiness,
    }));
    setLastUpdateTime(Date.now());
    return true;
  };

  // ── Selected cat helper ───────────────────────────────────────────────────
  const chooseCat = async (cat) => {
    const color = await detectCatColor(cat.imageUrl);
    setSelectedCat({ ...cat, color });
    setCatStats({ hunger: 75, water: 75, happiness: 75 });
    setLastUpdateTime(Date.now());
  };

  // ── Pre-fetch cats data ───────────────────────────────────────────────────
  const preFetchCats = async () => {
    if (catsLoading) return; // Already loading
    
    // Check if we have recent cached data (less than 30 minutes old)
    if (cachedCats && catsLastFetched) {
      const thirtyMinutes = 30 * 60 * 1000;
      if (Date.now() - catsLastFetched < thirtyMinutes) {
        console.log('Using cached cats data');
        return cachedCats;
      }
    }

    setCatsLoading(true);
    try {
      const totalPages = 7;
      const promises = [];
      
      for (let page = 1; page <= totalPages; page++) {
        promises.push(
          fetch(`https://saareloomad.ee/wp-json/wp/v2/kassid?per_page=100&page=${page}&_embed`)
            .then(res => res.json())
        );
      }

      const results = await Promise.all(promises);
      const allCats = results.flat();

      // Parse and filter cats
      const parsedCats = allCats.map(post => {
        const name = post.title?.rendered || 'Unknown';
        const imageUrl = post._embedded?.['wp:featuredmedia']?.[0]?.source_url || null;
        const description = post.content?.rendered || '';
        const content = description.replace(/<[^>]*>/g, '');
        const contentUpper = content.toUpperCase();

        // Filter logic
        const isDeceased = contentUpper.includes('VIKERKAARELE');
        const isAdopted = contentUpper.includes('KODU LEIDNUD') || 
                          contentUpper.includes('KOJU LÄINUD') ||
                          contentUpper.includes('LEIDIS KODU');
        const isAvailable = !isDeceased && !isAdopted;

        return {
          id: post.id,
          name,
          imageUrl,
          description,
          link: post.link,
          isAvailable,
        };
      });

      const availableCats = parsedCats.filter(cat => cat.isAvailable);
      
      setCachedCats(availableCats);
      setCatsLastFetched(Date.now());
      setCatsLoading(false);
      
      console.log(`Pre-fetched ${availableCats.length} cats`);
      return availableCats;
    } catch (error) {
      console.error('Pre-fetch cats error:', error);
      setCatsLoading(false);
      return null;
    }
  };

  // ── Language helper ───────────────────────────────────────────────────────
  const getText = (english, estonian) => {
    return language === 'estonian' ? estonian : english;
  };

  // ── Audio helpers ─────────────────────────────────────────────────────────
  const playMusic = async (source) => {
    if (AudioUtils) {
      await AudioUtils.playBackgroundMusic(source);
    } else {
      console.log('Audio not available - music disabled');
    }
  };

  const stopMusic = async () => {
    if (AudioUtils) {
      await AudioUtils.stopBackgroundMusic();
    }
  };

  const playSoundEffect = async (source) => {
    if (AudioUtils) {
      await AudioUtils.playSoundEffect(source);
    } else {
      console.log('Audio not available - sound effects disabled');
    }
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
      // Upgrades
      upgrades, addUpgrade, hasUpgrade, getDecayMultipliers,
      // Selected shelter cat
      selectedCat, chooseCat,
      // Pre-loaded data
      cachedCats, catsLoading, preFetchCats,
      donationWebViewReady, setDonationWebViewReady,
      // Audio
      playMusic, stopMusic, playSoundEffect,
      // Language
      getText,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}