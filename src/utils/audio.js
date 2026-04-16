import { Audio } from 'expo-av';

export const SOUND_ASSETS = {
  // Background music playlist
  song1: require('../../assets/Next to You.mp3'),
  song2: require('../../assets/happy.mp3'),
  
  // Cat sound effects
  purr: require('../../assets/dragon-studio-purring-cat-401727.mp3'),
  meow1: require('../../assets/dragon-studio-cute-cat-meow-472372.mp3'),
  meow2: require('../../assets/dragon-studio-cat-meow-401729.mp3'),
};

// Play a sound effect once (not looping)
export async function playSoundEffect(source, volume = 0.3) {
  try {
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

// Play background music with playlist support
export async function loadPlaylistSound(sources, volume = 0.5, onSongEnd) {
  try {
    const { sound } = await Audio.Sound.createAsync(sources[0], {
      shouldPlay: true,
      isLooping: false,
      volume,
    });

    // Call onSongEnd when song finishes (for playlist progression)
    if (onSongEnd) {
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          onSongEnd();
        }
      });
    }

    return sound;
  } catch (e) {
    console.log('Failed to load/play playlist sound:', e);
    return null;
  }
}

export async function setSoundVolume(sound, volume = 0.7) {
  if (!sound) return;
  try {
    await sound.setVolumeAsync(volume);
  } catch (e) {
    console.log('Failed to set sound volume:', e);
  }
}

export async function safeUnload(sound) {
  if (!sound) return;
  try {
    await sound.stopAsync();
  } catch (_) {}
  try {
    await sound.unloadAsync();
  } catch (_) {}
}