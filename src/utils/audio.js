import { Audio } from 'expo-av';

export const SOUND_ASSETS = {
  // Background music playlist
  song1: require('../../assets/musci/NextToYou.mp3'),
  song2: require('../../assets/musci/happy.mp3'),
  song3: require('../../assets/musci/song18.mp3'),
  song4: require('../../assets/musci/TownTheme.mp3'),
  
  // Cat sound effects (in sounds folder)
  purr: require('../../assets/sounds/dragon-studio-purring-cat-401727.mp3'),
  meow1: require('../../assets/sounds/dragon-studio-cute-cat-meow-472372.mp3'),
  meow2: require('../../assets/sounds/dragon-studio-cat-meow-401729.mp3'),
};

// Global audio state
let backgroundMusicSound = null;
let currentMusicVolume = 0.2; // Lower default
let currentSfxVolume = 0.7;

// Initialize audio mode
export async function initAudio() {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
    });
  } catch (e) {
    console.log('Audio init error:', e);
  }
}

// Play a sound effect once (uses SFX volume)
export async function playSoundEffect(source, customVolume = null) {
  try {
    const volume = customVolume !== null ? customVolume : currentSfxVolume;
    const { sound } = await Audio.Sound.createAsync(source, {
      shouldPlay: true,
      isLooping: false,
      volume,
    });
    
    // Auto-unload after playing
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.didJustFinish) {
        sound.unloadAsync();
      }
    });
    
    return sound;
  } catch (e) {
    console.log('Failed to play sound effect:', e);
    return null;
  }
}

// Load and play background music (uses music volume)
export async function playBackgroundMusic(source) {
  try {
    // Stop and unload existing music
    if (backgroundMusicSound) {
      await safeUnload(backgroundMusicSound);
    }
    
    const { sound } = await Audio.Sound.createAsync(source, {
      shouldPlay: true,
      isLooping: true,
      volume: currentMusicVolume,
    });
    
    backgroundMusicSound = sound;
    return sound;
  } catch (e) {
    console.log('Failed to play background music:', e);
    return null;
  }
}

// Stop background music
export async function stopBackgroundMusic() {
  if (backgroundMusicSound) {
    await safeUnload(backgroundMusicSound);
    backgroundMusicSound = null;
  }
}

// Update music volume (only affects background music)
export async function setMusicVolume(volume) {
  currentMusicVolume = Math.max(0, Math.min(1, volume));
  
  if (backgroundMusicSound) {
    try {
      await backgroundMusicSound.setVolumeAsync(currentMusicVolume);
    } catch (e) {
      console.log('Failed to set music volume:', e);
    }
  }
}

// Update SFX volume (only affects sound effects)
export function setSfxVolume(volume) {
  currentSfxVolume = Math.max(0, Math.min(1, volume));
}

// Get current volumes
export function getCurrentVolumes() {
  return {
    music: currentMusicVolume,
    sfx: currentSfxVolume,
  };
}

// Legacy function for compatibility
export async function setSoundVolume(sound, volume = 0.7) {
  if (!sound) return;
  try {
    await sound.setVolumeAsync(volume);
  } catch (e) {
    console.log('Failed to set sound volume:', e);
  }
}

// Safely unload a sound
export async function safeUnload(sound) {
  if (!sound) return;
  try {
    await sound.stopAsync();
  } catch (_) {}
  try {
    await sound.unloadAsync();
  } catch (_) {}
}

// Cleanup on app close
export async function cleanupAudio() {
  await stopBackgroundMusic();
}