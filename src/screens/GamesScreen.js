import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SettingsModal from '../components/SettingsModal';
import { useSettings } from '../context/SettingsContext';
import TapTheMiceGame from './games/TapTheMiceGame';
import CatchToysGame from './games/CatchToysGame';
import MemoryGame from './games/MemoryGame';
import MazeGame from './games/MazeGame';
import GuessMoodGame from './games/GuessMoodGame';
import MatchCatsGame from './games/MatchCatsGame';

export default function GamesScreen() {
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [activeGame, setActiveGame] = useState(null);
  const { darkMode, coins, getText, setGameActive } = useSettings();

  const bg = darkMode ? '#1A1A1A' : '#FFF5F7';
  const textColor = darkMode ? '#FFF' : '#333';
  const cardBg = darkMode ? '#2C2C2C' : '#FFF';

  const games = [
    {
      id: 'tap_mice',
      title: getText('Tap the Mice', 'Taba Hiired'),
      image: require('../../assets/face-mouse-cartoon-vector-32493811.jpg.avif'),
      imageScale: 1.2,
      ready: true,
    },
    {
      id: 'catch_toys',
      title: getText('Catch Toys', 'Püüa Mänguasjad'),
      image: require('../../assets/cute-cat-playing-with-yarn-ball-cartoon-vector-icon-illustration-animal-nature-icon-isolated-flat_138676-14878.jpg.avif'),
      imageScale: 1.4,
      ready: true,
    },
    {
      id: 'memory',
      title: getText('Memory', 'Mälu'),
      emoji: '🐱🐟🧶🎾', // Cat-related emojis instead of image
      useEmoji: true,
      imageScale: 1.3,
      ready: true,
    },
    {
      id: 'maze',
      title: getText('Maze', 'Labürint'),
      image: require('../../assets/maze-game-kids-guide-cat-through-maze-mouse_639729-62.jpg.avif'),
      imageScale: 1.4,
      ready: true,
    },
    {
      id: 'guess_mood',
      title: getText('Guess Mood', 'Arva Tuju'),
      // SWAPPED: Now uses mood emojis
      image: require('../../assets/istockphoto-1174824467-612x612.jpg'),
      imageScale: 1.35,
      ready: true,
    },
    {
      id: 'match_cats',
      title: getText('Match Cats', 'Sobita Kassid'),
      // SWAPPED: Now uses cat images
      image: require('../../assets/1000_F_428638430_BoPn10MwTQqMsfGIuBgh8wXpNpIapBKq.jpg'),
      imageScale: 1.5,
      ready: true,
    },
  ];

  const goBack = () => {
    setActiveGame(null);
    setGameActive(false);
  };

  // Full screen game overlay - covers nav bar too
  if (activeGame === 'tap_mice') {
    return (
      <View style={styles.fullScreen}>
        <TapTheMiceGame onBack={goBack} />
      </View>
    );
  }

  if (activeGame === 'catch_toys') {
    return (
      <View style={styles.fullScreen}>
        <CatchToysGame onBack={goBack} />
      </View>
    );
  }

  if (activeGame === 'memory') {
    return (
      <View style={styles.fullScreen}>
        <MemoryGame onBack={goBack} />
      </View>
    );
  }

  if (activeGame === 'maze') {
    return (
      <View style={styles.fullScreen}>
        <MazeGame onBack={goBack} />
      </View>
    );
  }

  if (activeGame === 'guess_mood') {
    return (
      <View style={styles.fullScreen}>
        <GuessMoodGame onBack={() => { setActiveGame(null); setGameActive(false); }} />
      </View>
    );
  }

  if (activeGame === 'match_cats') {
    return (
      <View style={styles.fullScreen}>
        <MatchCatsGame onBack={goBack} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Settings button */}
      <TouchableOpacity
        style={styles.settingsButton}
        onPress={() => setSettingsVisible(true)}
      >
        <Ionicons name="settings-outline" size={28} color={textColor} />
      </TouchableOpacity>

      {/* Coin display */}
      <View style={styles.coinContainer}>
        <Text style={[styles.coinText, { color: textColor }]}>🪙 {coins}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.title, { color: textColor }]}>🎮 {getText('Games', 'Mängud')}</Text>
        <Text style={[styles.subtitle, { color: textColor }]}>
          {getText('Play to earn coins!', 'Mängi et münte teenida!')}
        </Text>

        <View style={styles.gameGrid}>
          {games.map(game => (
            <TouchableOpacity
              key={game.id}
              style={[
                styles.gameCard,
                { backgroundColor: cardBg },
                !game.ready && styles.gameCardLocked,
              ]}
              onPress={() => {
                if (game.ready) {
                  setActiveGame(game.id);
                  setGameActive(true);
                }
              }}
              activeOpacity={game.ready ? 0.7 : 1}
            >
              <View
                style={[
                  styles.gameImageFrame,
                  game.id === 'catch_toys' && styles.catchToysImageFrame,
                  game.id === 'memory' && styles.memoryImageFrame,
                  game.id === 'maze' && styles.mazeImageFrame,
                ]}
              >
                {game.useEmoji ? (
                  <Text style={styles.emojiGrid}>{game.emoji}</Text>
                ) : (
                  <Image
                    source={game.image}
                    style={[styles.gameImage, { transform: [{ scale: game.imageScale ?? 1.3 }] }]}
                    resizeMode="cover"
                  />
                )}
              </View>

              <Text style={[styles.gameTitle, { color: textColor }]}>
                {game.title}
              </Text>

              {!game.ready && (
                <Text style={styles.comingSoonBadge}>
                  {getText('Coming Soon', 'Tulemas')}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Full screen overlay that covers the nav bar
  fullScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  container: {
    flex: 1,
  },
  settingsButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 100,
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 10,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#111',
  },
  coinContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 100,
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#111',
  },
  coinText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 100,
    paddingBottom: 120,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gameCard: {
    width: '48%',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  gameCardLocked: {
    opacity: 0.5,
  },
  gameImageFrame: {
    width: 82,
    height: 82,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catchToysImageFrame: {
    width: 94,
    height: 94,
    borderRadius: 16,
  },
  memoryImageFrame: {
    width: 92,
    backgroundColor: 'rgba(255,182,193,0.2)',
  },
  mazeImageFrame: {
    width: 92,
  },
  gameImage: {
    width: '100%',
    height: '100%',
  },
  emojiGrid: {
    fontSize: 32,
    textAlign: 'center',
    lineHeight: 40,
  },
  gameTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  comingSoonBadge: {
    marginTop: 6,
    fontSize: 11,
    color: '#FF6B9D',
    fontWeight: '600',
  },
});