import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated, Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../context/SettingsContext';

// ── Moods data ───────────────────────────────────────────
const MOODS = [
  {
    id: 'happy',
    emoji: '😸',
    label: 'Happy',
    labelEt: 'Õnnelik',
    description: 'Tail up, purring, relaxed ears',
    descriptionEt: 'Saba üleval, nurrumine, lõdvestunud kõrvad',
    // image: require('../../../assets/moods/happy.png'), // uncomment when you have images
  },
  {
    id: 'angry',
    emoji: '😾',
    label: 'Angry',
    labelEt: 'Vihane',
    description: 'Ears flat, hissing, puffed tail',
    descriptionEt: 'Kõrvad lamedas, sisisemine, kohev saba',
  },
  {
    id: 'scared',
    emoji: '🙀',
    label: 'Scared',
    labelEt: 'Hirmunud',
    description: 'Arched back, wide eyes, hiding',
    descriptionEt: 'Kaarjas selg, laiad silmad, peitmine',
  },
  {
    id: 'playful',
    emoji: '😺',
    label: 'Playful',
    labelEt: 'Mängimine',
    description: 'Crouching, wiggling tail, dilated pupils',
    descriptionEt: 'Kükitamine, saba liputamine, laienenud pupillid',
  },
  {
    id: 'sleepy',
    emoji: '😽',
    label: 'Sleepy',
    labelEt: 'Unine',
    description: 'Half closed eyes, slow blinking, curled up',
    descriptionEt: 'Poolsuletud silmad, aeglane pilgutamine, kokkurullitud',
  },
  {
    id: 'hungry',
    emoji: '😻',
    label: 'Hungry',
    labelEt: 'Näljane',
    description: 'Meowing loudly, circling food bowl',
    descriptionEt: 'Vali mäugumine, toidukausi ümber ringimine',
  },
  {
    id: 'curious',
    emoji: '🐱',
    label: 'Curious',
    labelEt: 'Uudishimulik',
    description: 'Head tilted, ears forward, sniffing',
    descriptionEt: 'Pea kallutatud, kõrvad ees, nuusutamine',
  },
];

const DIFFICULTIES = {
  easy:   { label: 'Easy',   labelEt: 'Lihtne',   questions: 5,  timePerQ: 15, coins: 10 },
  medium: { label: 'Medium', labelEt: 'Keskmine', questions: 8,  timePerQ: 10, coins: 15 },
  hard:   { label: 'Hard',   labelEt: 'Raske',    questions: 12, timePerQ: 7,  coins: 20 },
};

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildQuestions(count) {
  const shuffled = shuffle(MOODS);
  const questions = [];
  for (let i = 0; i < count; i++) {
    const correct = shuffled[i % shuffled.length];
    // Get 3 wrong answers
    const wrong = shuffle(MOODS.filter(m => m.id !== correct.id)).slice(0, 3);
    const options = shuffle([correct, ...wrong]);
    questions.push({ correct, options });
  }
  return questions;
}

export default function GuessMoodGame({ onBack }) {
  const { addCoins, darkMode, language } = useSettings();
  const isEt = language === 'estonian';

  const [gameState, setGameState] = useState('choose');
  const [difficulty, setDifficulty] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [streak, setStreak] = useState(0);

  const timerRef = useRef(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const timerAnim = useRef(new Animated.Value(1)).current;

  const bg = darkMode ? '#1A1A1A' : '#FFF5F7';
  const textColor = darkMode ? '#FFF' : '#333';
  const cardBg = darkMode ? '#2C2C2C' : '#FFF';

  useEffect(() => { return () => clearInterval(timerRef.current); }, []);

  // Timer per question
  useEffect(() => {
    if (gameState !== 'playing' || selected !== null || !difficulty) return;
    const config = DIFFICULTIES[difficulty];
    setTimeLeft(config.timePerQ);
  
    // Reset and animate timer bar smoothly
    timerAnim.setValue(1);
    Animated.timing(timerAnim, {
      toValue: 0,
      duration: config.timePerQ * 1000,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        handleAnswer(null);
      }
    });
  
    return () => timerAnim.stopAnimation();
  }, [currentQ, gameState, selected]);

  const startGame = (diff) => {
    const config = DIFFICULTIES[diff];
    const qs = buildQuestions(config.questions);
    setDifficulty(diff);
    setQuestions(qs);
    setCurrentQ(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setTotalCoins(0);
    setTimeLeft(config.timePerQ);
    setGameState('playing');
  };

  const handleAnswer = (option) => {
    if (selected !== null) return;
    clearInterval(timerRef.current);
    setSelected(option);

    const correct = questions[currentQ].correct;
    const isCorrect = option?.id === correct.id;

    if (isCorrect) {
      const config = DIFFICULTIES[difficulty];
      const newStreak = streak + 1;
      setStreak(newStreak);
      // Bonus coins for streak
      const streakBonus = newStreak >= 3 ? 5 : 0;
      const earned = config.coins + streakBonus;
      setScore(s => s + 1);
      setTotalCoins(c => c + earned);
      addCoins(earned);

      // Scale animation for correct
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.2, duration: 150, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    } else {
      setStreak(0);
      // Shake animation for wrong
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }

    // Move to next question after 1.5s
    setTimeout(() => {
      if (currentQ + 1 >= questions.length) {
        setGameState('ended');
      } else {
        setCurrentQ(q => q + 1);
        setSelected(null);
      }
    }, 1500);
  };

  const getOptionStyle = (option) => {
    if (selected === null) return [styles.optionBtn, { backgroundColor: cardBg }];
    const correct = questions[currentQ].correct;
    if (option.id === correct.id) return [styles.optionBtn, styles.optionCorrect];
    if (selected?.id === option.id) return [styles.optionBtn, styles.optionWrong];
    return [styles.optionBtn, { backgroundColor: cardBg, opacity: 0.5 }];
  };

  // ── CHOOSE DIFFICULTY ──────────────────────────────────
  if (gameState === 'choose') {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={28} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: textColor }]}>
          😺 {isEt ? 'Arva Kassi Tuju!' : 'Guess the Cat Mood!'}
        </Text>
        <Text style={[styles.subtitle, { color: textColor }]}>
          {isEt
            ? 'Vaata kassi ja arva tema tuju!\n3 järjestikust õiget = boonus mündid!'
            : 'Look at the cat and guess its mood!\n3 correct in a row = bonus coins!'}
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
              {config.questions} {isEt ? 'küsimust' : 'questions'} • {config.timePerQ}s • 🪙 {config.coins} {isEt ? 'münti/küsimus' : 'coins/question'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  // ── GAME OVER ──────────────────────────────────────────
  if (gameState === 'ended') {
    const total = questions.length;
    const pct = Math.round((score / total) * 100);
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={styles.gameOverTitle}>
          {isEt ? '🎉 Mäng läbi!' : '🎉 Game Over!'}
        </Text>
        <Text style={{ fontSize: 60, marginBottom: 10 }}>
          {pct >= 80 ? '😸' : pct >= 50 ? '😺' : '😿'}
        </Text>
        <Text style={[styles.statText, { color: textColor }]}>
          {isEt ? `Õiged: ${score}/${total}` : `Correct: ${score}/${total}`} ({pct}%)
        </Text>
        <Text style={styles.coinsEarned}>
          🪙 +{totalCoins} {isEt ? 'münti!' : 'coins!'}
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
  if (!questions.length) return null;
  const question = questions[currentQ];
  const config = DIFFICULTIES[difficulty];

  return (
    <View style={[styles.gameArea, { backgroundColor: bg }]}>
      {/* HUD */}
      <View style={styles.hud}>
        <TouchableOpacity onPress={() => { clearInterval(timerRef.current); setGameState('choose'); onBack(); }}>
          <Ionicons name="arrow-back" size={28} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.hudText, { color: textColor }]}>
          {currentQ + 1}/{config.questions}
        </Text>
        <Text style={[styles.hudText, { color: textColor }]}>🪙 {totalCoins}</Text>
      </View>

      {/* Timer bar */}
      <View style={styles.timerBarBg}>
  <Animated.View style={[
    styles.timerBarFill,
    {
      width: timerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
      }),
      backgroundColor: timerAnim.interpolate({
        inputRange: [0, 0.3, 1],
        outputRange: ['#F44336', '#FF9800', '#4CAF50'],
      }),
    }
  ]} />
</View>

      {/* Streak */}
      {streak >= 2 && (
        <Text style={styles.streakText}>
          🔥 {streak} {isEt ? 'järjest õiget!' : 'in a row!'}
        </Text>
      )}

      {/* Cat display */}
      <Animated.View style={[
        styles.catDisplay,
        { backgroundColor: cardBg },
        { transform: [{ translateX: shakeAnim }, { scale: scaleAnim }] }
      ]}>
        {/* Uncomment when you have mood images:
        <Image
          source={question.correct.image}
          style={styles.catImage}
          resizeMode="contain"
        />
        */}
        <Text style={styles.catEmoji}>{question.correct.emoji}</Text>
        <Text style={[styles.catDesc, { color: textColor }]}>
          {isEt ? question.correct.descriptionEt : question.correct.description}
        </Text>
      </Animated.View>

      {/* Question */}
      <Text style={[styles.question, { color: textColor }]}>
        {isEt ? 'Mis tuju on kassil?' : 'What mood is the cat in?'}
      </Text>

      {/* Options */}
      <View style={styles.optionsGrid}>
        {question.options.map(option => (
          <TouchableOpacity
            key={option.id}
            style={getOptionStyle(option)}
            onPress={() => handleAnswer(option)}
            disabled={selected !== null}
          >
            <Text style={styles.optionEmoji}>{option.emoji}</Text>
            <Text style={[styles.optionText, { color: textColor }]}>
              {isEt ? option.labelEt : option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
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
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 35,
    lineHeight: 22,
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
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  gameArea: {
    flex: 1,
    padding: 16,
  },
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    marginBottom: 10,
  },
  hudText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  timerBarBg: {
    width: '100%',
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  timerBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  streakText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 8,
  },
  catDisplay: {
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  catEmoji: {
    fontSize: 90,
    marginBottom: 10,
  },
  catImage: {
    width: 160,
    height: 160,
    marginBottom: 10,
  },
  catDesc: {
    fontSize: 13,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  question: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  optionBtn: {
    width: '48%',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  optionCorrect: {
    backgroundColor: '#C8F5C8',
    borderColor: '#4CAF50',
  },
  optionWrong: {
    backgroundColor: '#FFD0D0',
    borderColor: '#F44336',
  },
  optionEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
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