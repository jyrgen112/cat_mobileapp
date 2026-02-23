import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, Animated, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../context/SettingsContext';

const { width: W } = Dimensions.get('window');

const CARD_EMOJIS = [
  '🐟', '🧶', '🐾', '🏠', '🐱', '🛏️',
  '🪺', '🧸', '🎀', '🪵'
];

const DIFFICULTIES = {
  easy:   { label: 'Easy',   labelEt: 'Lihtne',   cols: 4, pairs: 6,  coins: 20 },
  medium: { label: 'Medium', labelEt: 'Keskmine', cols: 4, pairs: 8,  coins: 35 },
  hard:   { label: 'Hard',   labelEt: 'Raske',    cols: 4, pairs: 10, coins: 50 },
};

const CARD_MARGIN = 6;

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Single flip card component
function Card({ card, onPress, cardSize }) {
  const flipAnim = useRef(new Animated.Value(0)).current;
  const prevFlipped = useRef(false);

  useEffect(() => {
    if (card.flipped !== prevFlipped.current) {
      prevFlipped.current = card.flipped;
      Animated.spring(flipAnim, {
        toValue: card.flipped ? 1 : 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }
  }, [card.flipped]);

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });
  const backRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const frontOpacity = flipAnim.interpolate({ inputRange: [0.5, 1], outputRange: [0, 1] });
  const backOpacity  = flipAnim.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0] });

  return (
    <TouchableOpacity
      onPress={() => onPress(card.id)}
      disabled={card.flipped || card.matched}
      style={[styles.cardWrapper, { width: cardSize, height: cardSize }]}
      activeOpacity={0.8}
    >
      {/* Back of card */}
      <Animated.View style={[
        styles.card,
        styles.cardBack,
        { width: cardSize, height: cardSize, opacity: backOpacity, transform: [{ rotateY: backRotate }] },
        card.matched && styles.cardMatched,
      ]}>
        <Text style={styles.cardBackText}>🐾</Text>
      </Animated.View>

      {/* Front of card */}
      <Animated.View style={[
        styles.card,
        styles.cardFront,
        { width: cardSize, height: cardSize, opacity: frontOpacity, transform: [{ rotateY: frontRotate }] },
        card.matched && styles.cardMatched,
      ]}>
        <Text style={{ fontSize: cardSize * 0.45 }}>{card.emoji}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function MemoryGame({ onBack }) {
  const { addCoins, darkMode, language } = useSettings();
  const isEt = language === 'estonian';

  const [gameState, setGameState] = useState('choose');
  const [difficulty, setDifficulty] = useState(null);
  const [cards, setCards] = useState([]);
  const [flippedIds, setFlippedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [canFlip, setCanFlip] = useState(true);

  const timerRef = useRef(null);
  const diffConfig = difficulty ? DIFFICULTIES[difficulty] : null;

  const bg = darkMode ? '#1A1A1A' : '#FFF5F7';
  const textColor = darkMode ? '#FFF' : '#333';
  const cardSize = Math.floor((W - CARD_MARGIN * 10) / 4);

  // Timer
  useEffect(() => {
    if (gameState !== 'playing') return;
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [gameState]);

  // Check win
  useEffect(() => {
    if (!diffConfig) return;
    if (matches === diffConfig.pairs) {
      clearInterval(timerRef.current);
      // Bonus coins for fewer moves
      const bonus = Math.max(0, diffConfig.pairs * 3 - moves);
      const total = diffConfig.coins + bonus;
      setCoinsEarned(total);
      addCoins(total);
      setTimeout(() => setGameState('ended'), 500);
    }
  }, [matches]);

  const buildCards = (diff) => {
    const config = DIFFICULTIES[diff];
    const emojis = shuffle(CARD_EMOJIS).slice(0, config.pairs);
    const paired = [...emojis, ...emojis];
    
    // Shuffle multiple times to make sure pairs are well separated
    let shuffled = shuffle(paired);
    shuffled = shuffle(shuffled);
    shuffled = shuffle(shuffled);
  
    // Make sure no two same cards are next to each other
    for (let i = 0; i < shuffled.length - 1; i++) {
      if (shuffled[i] === shuffled[i + 1]) {
        // Swap with a random card further away
        const swapIdx = Math.floor(Math.random() * (shuffled.length - i - 2)) + i + 2;
        if (swapIdx < shuffled.length) {
          [shuffled[i + 1], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[i + 1]];
        }
      }
    }
  
    return shuffled.map((emoji, i) => ({
      id: i,
      emoji,
      flipped: false,
      matched: false,
    }));
  };

  const startGame = (diff) => {
    setDifficulty(diff);
    setCards(buildCards(diff));
    setFlippedIds([]);
    setMoves(0);
    setMatches(0);
    setSeconds(0);
    setCoinsEarned(0);
    setCanFlip(true);
    setGameState('playing');
  };

  const handleCardPress = (id) => {
    if (!canFlip) return;
    if (flippedIds.includes(id)) return;
    if (flippedIds.length === 2) return;

    // Flip card
    setCards(prev => prev.map(c => c.id === id ? { ...c, flipped: true } : c));
    const newFlipped = [...flippedIds, id];
    setFlippedIds(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      setCanFlip(false);

      const [a, b] = newFlipped.map(fid => cards.find(c => c.id === fid));

      if (a.emoji === b.emoji) {
        // Match!
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === a.id || c.id === b.id ? { ...c, matched: true, flipped: true } : c
          ));
          setMatches(m => m + 1);
          setFlippedIds([]);
          setCanFlip(true);
        }, 600);
      } else {
        // No match - flip back
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === a.id || c.id === b.id ? { ...c, flipped: false } : c
          ));
          setFlippedIds([]);
          setCanFlip(true);
        }, 1000);
      }
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // ── CHOOSE DIFFICULTY ──────────────────────────────────
  if (gameState === 'choose') {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={28} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: textColor }]}>
          🎴 {isEt ? 'Mälu!' : 'Memory!'}
        </Text>
        <Text style={[styles.subtitle, { color: textColor }]}>
          {isEt
            ? 'Leia kõik paarid!\nVähem käike = rohkem münte!'
            : 'Find all matching pairs!\nFewer moves = more coins!'}
        </Text>
        <Text style={[styles.chooseText, { color: textColor }]}>
          {isEt ? 'Vali raskusaste:' : 'Choose difficulty:'}
        </Text>
        {Object.entries(DIFFICULTIES).map(([key, config]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.diffBtn,
              key === 'easy'   && { backgroundColor: '#4CAF50' },
              key === 'medium' && { backgroundColor: '#FF9800' },
              key === 'hard'   && { backgroundColor: '#F44336' },
            ]}
            onPress={() => startGame(key)}
          >
            <Text style={styles.diffBtnText}>
              {isEt ? config.labelEt : config.label}
            </Text>
            <Text style={styles.diffDesc}>
              {config.pairs * 2} {isEt ? 'kaarti' : 'cards'} • 🪙 {isEt ? `kuni ${config.coins + config.pairs * 3} münti` : `up to ${config.coins + config.pairs * 3} coins`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  // ── GAME OVER ──────────────────────────────────────────
  if (gameState === 'ended') {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={styles.gameOverTitle}>
          {isEt ? '🎉 Tegid ära!' : '🎉 You did it!'}
        </Text>
        <Text style={[styles.statText, { color: textColor }]}>
          ⏱ {isEt ? `Aeg: ${formatTime(seconds)}` : `Time: ${formatTime(seconds)}`}
        </Text>
        <Text style={[styles.statText, { color: textColor }]}>
          🃏 {isEt ? `Käike: ${moves}` : `Moves: ${moves}`}
        </Text>
        <Text style={styles.coinsEarned}>
          🪙 +{coinsEarned} {isEt ? 'münti!' : 'coins!'}
        </Text>
        <TouchableOpacity style={styles.actionBtn} onPress={() => setGameState('choose')}>
          <Text style={styles.actionBtnText}>
            {isEt ? 'Mängi uuesti' : 'Play Again'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#666', marginTop: 12 }]}
          onPress={() => { setGameState('choose'); onBack(); }}
        >
          <Text style={styles.actionBtnText}>
            {isEt ? 'Tagasi mängudesse' : 'Back to Games'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── PLAYING ────────────────────────────────────────────
  return (
    <View style={[styles.gameArea, { backgroundColor: bg }]}>
      {/* HUD */}
      <View style={styles.hud}>
        <Text style={[styles.hudText, { color: textColor }]}>⏱ {formatTime(seconds)}</Text>
        <Text style={[styles.hudText, { color: textColor }]}>
          ✅ {matches}/{diffConfig?.pairs}
        </Text>
        <Text style={[styles.hudText, { color: textColor }]}>🃏 {moves}</Text>
      </View>

      {/* Cards grid */}
      <ScrollView contentContainerStyle={styles.grid}>
        <View style={styles.gridInner}>
          {cards.map(card => (
            <Card
              key={card.id}
              card={card}
              onPress={handleCardPress}
              cardSize={cardSize}
            />
          ))}
        </View>
      </ScrollView>

      {/* Quit */}
      <TouchableOpacity style={styles.quitBtn} onPress={() => { clearInterval(timerRef.current); setGameState('choose'); }}>
        <Text style={styles.quitText}>{isEt ? 'Loobu' : 'Give Up'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  backBtn: {
    position: 'absolute',
    top: 55,
    left: 20,
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 35,
    lineHeight: 24,
  },
  chooseText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  diffBtn: {
    width: '80%',
    padding: 16,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 12,
  },
  diffBtnText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  diffDesc: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    marginTop: 4,
  },
  gameArea: {
    flex: 1,
  },
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  hudText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  grid: {
    padding: CARD_MARGIN,
    paddingBottom: 120,
  },
  gridInner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  cardWrapper: {
    margin: CARD_MARGIN,
  },
  card: {
    position: 'absolute',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backfaceVisibility: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  cardBack: {
    backgroundColor: '#FF6B9D',
  },
  cardFront: {
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#FF6B9D',
  },
  cardMatched: {
    backgroundColor: '#C8F5C8',
    borderColor: '#4CAF50',
  },
  cardBackText: {
    fontSize: 26,
  },
  statText: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
  },
  coinsEarned: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 40,
  },
  gameOverTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FF6B9D',
    marginBottom: 20,
  },
  actionBtn: {
    width: '80%',
    backgroundColor: '#FF6B9D',
    padding: 16,
    borderRadius: 15,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quitBtn: {
    position: 'absolute',
    bottom: 110,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  quitText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});