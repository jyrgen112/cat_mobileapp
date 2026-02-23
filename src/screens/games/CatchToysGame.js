import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, Animated, PanResponder
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../context/SettingsContext';

const { width: W, height: H } = Dimensions.get('window');
const BASKET_WIDTH = 80;
const BASKET_HEIGHT = 50;
const TOY_SIZE = 44;
const FLOOR_Y = H - 160;
const GAME_DURATION = 60;

const TOYS = ['🧶', '🪶', '🐟', '🐭'];

const DIFFICULTIES = {
  easy:   { label: 'Easy',    labelEt: 'Lihtne',   fallSpeed: 3,  spawnRate: 1200, coins: 3 },
  medium: { label: 'Medium',  labelEt: 'Keskmine', fallSpeed: 5,  spawnRate: 900,  coins: 4 },
  hard:   { label: 'Hard',    labelEt: 'Raske',    fallSpeed: 8,  spawnRate: 650,  coins: 5 },
};

let toyIdCounter = 0;

export default function CatchToysGame({ onBack }) {
  const { addCoins, darkMode, language } = useSettings();
  const isEt = language === 'estonian';

  const [gameState, setGameState] = useState('choose');
  const [difficulty, setDifficulty] = useState(null);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [toys, setToys] = useState([]);

  const basketX = useRef(new Animated.Value(W / 2 - BASKET_WIDTH / 2)).current;
  const basketXValue = useRef(W / 2 - BASKET_WIDTH / 2);
  const gameActiveRef = useRef(false);
  const spawnRef = useRef(null);
  const countdownRef = useRef(null);
  const frameRef = useRef(null);
  const toysRef = useRef([]);
  const difficultyRef = useRef(null);

  const bg = darkMode ? '#1A1A1A' : '#FFF5F7';
  const textColor = darkMode ? '#FFF' : '#333';

  // Keep toysRef in sync
  useEffect(() => { toysRef.current = toys; }, [toys]);

  useEffect(() => { return () => stopAll(); }, []);

  // Track basket position
  useEffect(() => {
    const id = basketX.addListener(({ value }) => {
      basketXValue.current = value;
    });
    return () => basketX.removeListener(id);
  }, []);

  const stopAll = () => {
    gameActiveRef.current = false;
    clearInterval(spawnRef.current);
    clearInterval(countdownRef.current);
    cancelAnimationFrame(frameRef.current);
  };

  // Pan responder for dragging basket
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const newX = Math.max(0, Math.min(W - BASKET_WIDTH, gesture.moveX - BASKET_WIDTH / 2));
        basketX.setValue(newX);
      },
    })
  ).current;

  const startGame = (diff) => {
    stopAll();
    toyIdCounter = 0;
    difficultyRef.current = diff;
    setDifficulty(diff);
    setTimeLeft(GAME_DURATION);
    setScore(0);
    setMissed(0);
    setTotalCoins(0);
    setToys([]);
    toysRef.current = [];
    basketX.setValue(W / 2 - BASKET_WIDTH / 2);
    gameActiveRef.current = true;
    setGameState('playing');
  };

  // Countdown
  useEffect(() => {
    if (gameState !== 'playing') return;
    countdownRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { endGame(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [gameState]);

  // Spawn toys
  useEffect(() => {
    if (gameState !== 'playing' || !difficulty) return;
    const config = DIFFICULTIES[difficulty];

    const spawn = () => {
      if (!gameActiveRef.current) return;
      const id = toyIdCounter++;
      const x = Math.random() * (W - TOY_SIZE - 10) + 5;
      const emoji = TOYS[Math.floor(Math.random() * TOYS.length)];
      setToys(prev => [...prev, { id, x, y: -TOY_SIZE, emoji }]);
    };

    spawn();
    spawnRef.current = setInterval(spawn, config.spawnRate);
    return () => clearInterval(spawnRef.current);
  }, [gameState, difficulty]);

  // Move toys down each frame
  useEffect(() => {
    if (gameState !== 'playing' || !difficulty) return;
    const config = DIFFICULTIES[difficulty];

    const tick = () => {
      if (!gameActiveRef.current) return;

      setToys(prev => {
        const bx = basketXValue.current;
        const updated = [];

        for (const toy of prev) {
          const newY = toy.y + config.fallSpeed;

          // Check catch
          const caught =
            newY + TOY_SIZE >= FLOOR_Y &&
            newY <= FLOOR_Y + BASKET_HEIGHT &&
            toy.x + TOY_SIZE >= bx &&
            toy.x <= bx + BASKET_WIDTH;

          // Check missed
          const fallen = newY > FLOOR_Y + BASKET_HEIGHT + 10;

          if (caught) {
            setScore(s => s + 1);
            setTotalCoins(c => c + config.coins);
            addCoins(config.coins);
          } else if (fallen) {
            setMissed(m => m + 1);
          } else {
            updated.push({ ...toy, y: newY });
          }
        }
        return updated;
      });

      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [gameState, difficulty]);

  const endGame = () => {
    stopAll();
    setToys([]);
    setGameState('ended');
  };

  // ── CHOOSE DIFFICULTY ────────────────────────────────────
  if (gameState === 'choose') {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={28} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: textColor }]}>
          🧺 {isEt ? 'Püüa Mänguasjad!' : 'Catch the Toys!'}
        </Text>
        <Text style={[styles.subtitle, { color: textColor }]}>
          {isEt
            ? 'Lohista korvi et püüda langevaid mänguasju!'
            : 'Drag the basket to catch falling toys!'}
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
              {key === 'easy'   && (isEt ? `Aeglane • 🪙 ${config.coins} münti` : `Slow • 🪙 ${config.coins} coins`)}
              {key === 'medium' && (isEt ? `Keskmine • 🪙 ${config.coins} münti` : `Medium speed • 🪙 ${config.coins} coins`)}
              {key === 'hard'   && (isEt ? `Kiire • 🪙 ${config.coins} münti` : `Fast • 🪙 ${config.coins} coins`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  // ── GAME OVER ────────────────────────────────────────────
  if (gameState === 'ended') {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={styles.gameOverTitle}>
          {isEt ? '🎉 Mäng läbi!' : '🎉 Game Over!'}
        </Text>
        <Text style={[styles.statText, { color: textColor }]}>
          {isEt ? `Püütud: ${score}` : `Caught: ${score}`} 🧺
        </Text>
        <Text style={[styles.statText, { color: '#F44336' }]}>
          {isEt ? `Kaotatud: ${missed}` : `Missed: ${missed}`} 💨
        </Text>
        <Text style={styles.coinsEarned}>
          🪙 +{totalCoins} {isEt ? 'münti!' : 'coins!'}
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

  // ── PLAYING ──────────────────────────────────────────────
  return (
    <View style={[styles.gameArea, { backgroundColor: bg }]} {...panResponder.panHandlers}>
      {/* HUD */}
      <View style={styles.hud}>
        <Text style={[styles.hudText, { color: textColor }]}>⏱ {timeLeft}s</Text>
        <Text style={[styles.hudText, { color: textColor }]}>🧺 {score}</Text>
        <Text style={[styles.hudText, { color: textColor }]}>🪙 {totalCoins}</Text>
      </View>

      {/* Falling toys */}
      {toys.map(toy => (
        <Text
          key={toy.id}
          style={[styles.toy, { left: toy.x, top: toy.y }]}
        >
          {toy.emoji}
        </Text>
      ))}

      {/* Floor line */}
      <View style={styles.floor} />

      {/* Basket */}
      <Animated.View style={[styles.basket, { transform: [{ translateX: basketX }], top: FLOOR_Y }]}>
        <Text style={styles.basketEmoji}>🧺</Text>
      </Animated.View>

      {/* Missed counter */}
      <View style={styles.missedContainer}>
        <Text style={[styles.missedText, { color: textColor }]}>
          {isEt ? `Kaotatud: ${missed}` : `Missed: ${missed}`}
        </Text>
      </View>

      {/* Quit button */}
      <TouchableOpacity style={styles.quitBtn} onPress={endGame}>
        <Text style={styles.quitText}>
          {isEt ? 'Loobu' : 'Give Up'}
        </Text>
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
    fontSize: 32,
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
    position: 'relative',
    overflow: 'hidden',
  },
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  hudText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  toy: {
    position: 'absolute',
    fontSize: TOY_SIZE,
    width: TOY_SIZE + 10,
    height: TOY_SIZE + 10,
  },
  floor: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: FLOOR_Y + BASKET_HEIGHT,
    height: 2,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  basket: {
    position: 'absolute',
    width: BASKET_WIDTH,
    height: BASKET_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  basketEmoji: {
    fontSize: 50,
  },
  missedContainer: {
    position: 'absolute',
    bottom: 160,
    alignSelf: 'center',
  },
  missedText: {
    fontSize: 16,
    fontWeight: '600',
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
  gameOverTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FF6B9D',
    marginBottom: 20,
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
});