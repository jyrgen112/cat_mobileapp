import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../context/SettingsContext';

const { width: W, height: H } = Dimensions.get('window');

const DIFFICULTIES = {
  easy:   { label: 'Easy',    labelEt: 'Lihtne',   duration: 3000, spawnRate: 1000 },
  medium: { label: 'Medium',  labelEt: 'Keskmine', duration: 1500, spawnRate: 800  },
  hard:   { label: 'Hard',    labelEt: 'Raske',    duration: 2000, spawnRate: 700  },
};

const GAME_DURATION = 30;
let mouseIdCounter = 0;

// Single mouse component - handles its own animation
function Mouse({ id, startX, startY, difficulty, onTap, onExpire }) {
  const posX = useRef(new Animated.Value(startX)).current;
  const posY = useRef(new Animated.Value(startY)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const alive = useRef(true);
  const animRef = useRef(null);

  useEffect(() => {
    // Fade out and expire after duration
    const expireTimer = setTimeout(() => {
      if (!alive.current) return;
      alive.current = false;
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => onExpire(id));
    }, DIFFICULTIES[difficulty].duration);

    // Move around if hard mode
    if (difficulty === 'hard') {
      let vx = (Math.random() - 0.5) * 8;
      let vy = (Math.random() - 0.5) * 8;
      let curX = startX;
      let curY = startY;

      const move = () => {
        if (!alive.current) return;

        curX += vx;
        curY += vy;

        // Bounce off edges
        if (curX <= 10 || curX >= W - 80) { vx = -vx; curX = Math.max(10, Math.min(W - 80, curX)); }
        if (curY <= 80 || curY >= H * 0.65) { vy = -vy; curY = Math.max(80, Math.min(H * 0.65, curY)); }

        // Small random direction change
        if (Math.random() < 0.1) {
          vx += (Math.random() - 0.5) * 2;
          vy += (Math.random() - 0.5) * 2;
          const spd = Math.sqrt(vx * vx + vy * vy);
          if (spd > 9) { vx = (vx / spd) * 9; vy = (vy / spd) * 9; }
        }

        Animated.parallel([
          Animated.timing(posX, { toValue: curX, duration: 80, useNativeDriver: true }),
          Animated.timing(posY, { toValue: curY, duration: 80, useNativeDriver: true }),
        ]).start();

        animRef.current = setTimeout(move, 80);
      };

      animRef.current = setTimeout(move, 80);
    }

    return () => {
      clearTimeout(expireTimer);
      clearTimeout(animRef.current);
    };
  }, []);

  const handleTap = () => {
    if (!alive.current) return;
    alive.current = false;
    clearTimeout(animRef.current);
    onTap(id);
  };

  return (
    <Animated.View
      style={[
        styles.mouse,
        {
          opacity,
          transform: [
            { translateX: posX },
            { translateY: posY },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={handleTap}
        hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        activeOpacity={0.7}
      >
        <Text style={styles.mouseEmoji}>🐭</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function TapTheMiceGame({ onBack }) {
  const { addCoins, darkMode, language } = useSettings();
  const isEt = language === 'estonian';

  const [gameState, setGameState] = useState('choose');
  const [difficulty, setDifficulty] = useState(null);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [mice, setMice] = useState([]);
  const [totalCoins, setTotalCoins] = useState(0);

  const gameActiveRef = useRef(false);
  const spawnRef = useRef(null);
  const countdownRef = useRef(null);

  const bg = darkMode ? '#1A1A1A' : '#FFF5F7';
  const textColor = darkMode ? '#FFF' : '#333';

  useEffect(() => {
    return () => stopAllTimers();
  }, []);

  const stopAllTimers = () => {
    gameActiveRef.current = false;
    clearInterval(spawnRef.current);
    clearInterval(countdownRef.current);
  };

  const startGame = (diff) => {
    stopAllTimers();
    mouseIdCounter = 0;
    setDifficulty(diff);
    setTimeLeft(GAME_DURATION);
    setScore(0);
    setTotalCoins(0);
    setMice([]);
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

  // Spawn mice
  useEffect(() => {
    if (gameState !== 'playing' || !difficulty) return;
    const config = DIFFICULTIES[difficulty];

    const spawn = () => {
      if (!gameActiveRef.current) return;
      const id = mouseIdCounter++;
      const x = Math.random() * (W - 80) + 10;
      const y = Math.random() * (H * 0.45) + 100;
      setMice(prev => [...prev, { id, x, y }]);
    };

    spawn();
    spawnRef.current = setInterval(spawn, config.spawnRate);
    return () => clearInterval(spawnRef.current);
  }, [gameState, difficulty]);

  const endGame = () => {
    stopAllTimers();
    setMice([]);
    setGameState('ended');
  };

  const handleTap = (id) => {
    setMice(prev => prev.filter(m => m.id !== id));
    setScore(prev => prev + 1);
    setTotalCoins(prev => prev + 5);
    addCoins(5);
  };

  const handleExpire = (id) => {
    setMice(prev => prev.filter(m => m.id !== id));
  };

  // ── CHOOSE DIFFICULTY ──────────────────────────────────
  if (gameState === 'choose') {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={28} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.gameTitle, { color: textColor }]}>
          🐭 {isEt ? 'Taba Hiired!' : 'Tap the Mice!'}
        </Text>
        <Text style={[styles.subtitle, { color: textColor }]}>
          {isEt
            ? 'Taba hiired enne kui nad põgenevad!\nIga hiir = 🪙 5 münti'
            : 'Tap the mice before they run away!\nEach mouse = 🪙 5 coins'}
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
              {key === 'easy'   && (isEt ? 'Hiired kaovad aeglaselt' : 'Mice disappear slowly')}
              {key === 'medium' && (isEt ? 'Hiired kaovad kiiremini' : 'Mice disappear faster')}
              {key === 'hard'   && (isEt ? 'Hiired liiguvad ringi!' : 'Mice move around!')}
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
          {isEt ? '🎉 Mäng läbi!' : '🎉 Game Over!'}
        </Text>
        <Text style={[styles.gameOverScore, { color: textColor }]}>
          {isEt ? `Tabatud hiired: ${score}` : `Mice caught: ${score}`}
        </Text>
        <Text style={styles.coinsEarned}>
          🪙 +{totalCoins} {isEt ? 'münti teenitud!' : 'coins earned!'}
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
      <View style={styles.hud}>
        <Text style={[styles.hudText, { color: textColor }]}>⏱ {timeLeft}s</Text>
        <Text style={[styles.hudText, { color: textColor }]}>🐭 {score}</Text>
        <Text style={[styles.hudText, { color: textColor }]}>🪙 {totalCoins}</Text>
      </View>

      {mice.map(mouse => (
        <Mouse
          key={mouse.id}
          id={mouse.id}
          startX={mouse.x}
          startY={mouse.y}
          difficulty={difficulty}
          onTap={handleTap}
          onExpire={handleExpire}
        />
      ))}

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
  gameTitle: {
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
    position: 'relative',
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
  mouse: {
    position: 'absolute',
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    top: 0,
    left: 0,
  },
  mouseEmoji: {
    fontSize: 46,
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
  gameOverScore: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 10,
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