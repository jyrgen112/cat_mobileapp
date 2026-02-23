import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../context/SettingsContext';

const { width: W } = Dimensions.get('window');

// Maze sizes per difficulty
const DIFFICULTIES = {
  easy:   { label: 'Easy',   labelEt: 'Lihtne',   cols: 7,  rows: 9,  baseCoins: 30 },
  medium: { label: 'Medium', labelEt: 'Keskmine', cols: 11, rows: 13, baseCoins: 50 },
  hard:   { label: 'Hard',   labelEt: 'Raske',    cols: 15, rows: 17, baseCoins: 80 },
};

// ── Maze Generator (Recursive Backtracker) ──────────────
function generateMaze(cols, rows) {
  // Each cell has walls: top, right, bottom, left
  const cells = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      r, c,
      walls: { top: true, right: true, bottom: true, left: true },
      visited: false,
    }))
  );

  const stack = [];
  // Start from center
  const startR = Math.floor(rows / 2);
  const startC = Math.floor(cols / 2);
  cells[startR][startC].visited = true;
  stack.push(cells[startR][startC]);

  const dirs = [
    { dr: -1, dc: 0, wall: 'top',    opposite: 'bottom' },
    { dr: 0,  dc: 1, wall: 'right',  opposite: 'left'   },
    { dr: 1,  dc: 0, wall: 'bottom', opposite: 'top'    },
    { dr: 0,  dc: -1,wall: 'left',   opposite: 'right'  },
  ];

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const neighbors = dirs
      .map(d => ({ ...d, nr: cur.r + d.dr, nc: cur.c + d.dc }))
      .filter(d => d.nr >= 0 && d.nr < rows && d.nc >= 0 && d.nc < cols && !cells[d.nr][d.nc].visited);

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
      cells[cur.r][cur.c].walls[chosen.wall] = false;
      cells[chosen.nr][chosen.nc].walls[chosen.opposite] = false;
      cells[chosen.nr][chosen.nc].visited = true;
      stack.push(cells[chosen.nr][chosen.nc]);
    }
  }

  return cells;
}

export default function MazeGame({ onBack }) {
  const { addCoins, darkMode, language } = useSettings();
  const isEt = language === 'estonian';

  const [gameState, setGameState] = useState('choose');
  const [difficulty, setDifficulty] = useState(null);
  const [maze, setMaze] = useState(null);
  const [catPos, setCatPos] = useState({ r: 0, c: 0 });
  const [mousePos, setMousePos] = useState({ r: 0, c: 0 });
  const [seconds, setSeconds] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);

  const timerRef = useRef(null);
  const bg = darkMode ? '#1A1A1A' : '#FFF5F7';
  const textColor = darkMode ? '#FFF' : '#333';
  const wallColor = darkMode ? '#EEE' : '#333';
  const cellBg = darkMode ? '#2C2C2C' : '#FFF';

  useEffect(() => { return () => clearInterval(timerRef.current); }, []);

  // Timer
  useEffect(() => {
    if (gameState !== 'playing') return;
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [gameState]);

  const startGame = (diff) => {
    const config = DIFFICULTIES[diff];
    const newMaze = generateMaze(config.cols, config.rows);
    const startR = Math.floor(config.rows / 2);
    const startC = Math.floor(config.cols / 2);
    // Store mouse position in state so we only have ONE
    const mouseC = Math.floor(config.cols / 2);
    setMousePos({ r: 0, c: mouseC });
    setDifficulty(diff);
    setMaze(newMaze);
    setCatPos({ r: startR, c: startC });
    setSeconds(0);
    setCoinsEarned(0);
    setGameState('playing');
  };

  const movecat = (dir) => {
    if (!maze || !difficulty) return;
    const config = DIFFICULTIES[difficulty];
    const { r, c } = catPos;
    const cell = maze[r][c];

    const moves = {
      up:    { wall: 'top',    nr: r - 1, nc: c },
      down:  { wall: 'bottom', nr: r + 1, nc: c },
      left:  { wall: 'left',   nr: r,     nc: c - 1 },
      right: { wall: 'right',  nr: r,     nc: c + 1 },
    };

    const move = moves[dir];
    if (!move) return;
    if (cell.walls[move.wall]) return; // wall blocking
    if (move.nr < 0 || move.nr >= config.rows || move.nc < 0 || move.nc >= config.cols) return;

    const newPos = { r: move.nr, c: move.nc };
    setCatPos(newPos);

    // Only win if cat reaches the exact mouse position
    if (move.nr === mousePos.r && move.nc === mousePos.c) {
      clearInterval(timerRef.current);
      const timeBonus = Math.max(0, 60 - seconds);
      const total = config.baseCoins + timeBonus;
      setCoinsEarned(total);
      addCoins(total);
      setTimeout(() => setGameState('ended'), 300);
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
          🌀 {isEt ? 'Labürint!' : 'Maze!'}
        </Text>
        <Text style={[styles.subtitle, { color: textColor }]}>
          {isEt
            ? '🐱 Põgene labürindist et püüda hiirt! 🐭\nKiirem lahendus = rohkem münte!'
            : '🐱 Escape the maze to catch the mouse! 🐭\nFaster solve = more coins!'}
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
              {config.cols}x{config.rows} • 🪙 {isEt ? `kuni ${config.baseCoins + 60} münti` : `up to ${config.baseCoins + 60} coins`}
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
          {isEt ? '🎉 Põgenesid!' : '🎉 Escaped!'}
        </Text>
        <Text style={{ fontSize: 60, marginBottom: 10 }}>🐱🐭</Text>
        <Text style={[styles.statText, { color: textColor }]}>
          ⏱ {isEt ? `Aeg: ${formatTime(seconds)}` : `Time: ${formatTime(seconds)}`}
        </Text>
        <Text style={styles.coinsEarned}>
          🪙 +{coinsEarned} {isEt ? 'münti!' : 'coins!'}
        </Text>
        <TouchableOpacity style={styles.actionBtn} onPress={() => setGameState('choose')}>
          <Text style={styles.actionBtnText}>{isEt ? 'Mängi uuesti' : 'Play Again'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#666', marginTop: 12 }]}
          onPress={() => { setGameState('choose'); onBack(); }}
        >
          <Text style={styles.actionBtnText}>{isEt ? 'Tagasi' : 'Back to Games'}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── PLAYING ────────────────────────────────────────────
  if (!maze || !difficulty) return null;
  const config = DIFFICULTIES[difficulty];
  const cellSize = Math.floor((W - 32) / config.cols);
  const wallW = 2;

  return (
    <View style={[styles.gameArea, { backgroundColor: bg }]}>
      {/* HUD */}
      <View style={styles.hud}>
        <TouchableOpacity onPress={() => { clearInterval(timerRef.current); setGameState('choose'); onBack(); }}>
          <Ionicons name="arrow-back" size={28} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.hudText, { color: textColor }]}>⏱ {formatTime(seconds)}</Text>
        <Text style={[styles.hudText, { color: textColor }]}>
          {isEt ? 'Põgene! 🐭' : 'Escape! 🐭'}
        </Text>
      </View>

      {/* Maze */}
      <View style={[styles.mazeContainer, { width: cellSize * config.cols, height: cellSize * config.rows }]}>
        {maze.map((row, r) =>
          row.map((cell, c) => {
            const isCat = catPos.r === r && catPos.c === c;
            const isStart =
              r === Math.floor(config.rows / 2) &&
              c === Math.floor(config.cols / 2);

            return (
              <View
                key={`${r}-${c}`}
                style={[
                  styles.cell,
                  {
                    width: cellSize,
                    height: cellSize,
                    left: c * cellSize,
                    top: r * cellSize,
                    backgroundColor: isStart && !isCat ? 'rgba(255,107,157,0.1)' : cellBg,
                    borderTopWidth:    cell.walls.top    ? wallW : 0,
                    borderRightWidth:  cell.walls.right  ? wallW : 0,
                    borderBottomWidth: cell.walls.bottom ? wallW : 0,
                    borderLeftWidth:   cell.walls.left   ? wallW : 0,
                    borderColor: wallColor,
                  },
                ]}
              >
                {isCat && <Text style={{ fontSize: cellSize * 0.7 }}>🐱</Text>}
                {!isCat && r === mousePos.r && c === mousePos.c && (
                  <Text style={{ fontSize: cellSize * 0.6 }}>🐭</Text>
                )}
              </View>
            );
          })
        )}
      </View>

      {/* Arrow Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.arrowBtn} onPress={() => movecat('up')}>
          <Ionicons name="chevron-up" size={32} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.arrowRow}>
          <TouchableOpacity style={styles.arrowBtn} onPress={() => movecat('left')}>
            <Ionicons name="chevron-back" size={32} color="#FFF" />
          </TouchableOpacity>
          <View style={[styles.arrowBtn, { backgroundColor: 'transparent' }]} />
          <TouchableOpacity style={styles.arrowBtn} onPress={() => movecat('right')}>
            <Ionicons name="chevron-forward" size={32} color="#FFF" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.arrowBtn} onPress={() => movecat('down')}>
          <Ionicons name="chevron-down" size={32} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Quit */}
      <TouchableOpacity
        style={styles.quitBtn}
        onPress={() => { clearInterval(timerRef.current); setGameState('choose'); }}
      >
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
    alignItems: 'center',
  },
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  hudText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  mazeContainer: {
    position: 'relative',
    marginTop: 10,
  },
  cell: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controls: {
    alignItems: 'center',
    marginTop: 16,
  },
  arrowRow: {
    flexDirection: 'row',
    gap: 8,
  },
  arrowBtn: {
    width: 56,
    height: 56,
    backgroundColor: '#FF6B9D',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  quitBtn: {
    marginTop: 12,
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
    marginBottom: 10,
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