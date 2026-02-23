import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../context/SettingsContext';

// ── 20 Cat Breeds ────────────────────────────────────────
const BREEDS = [
  {
    id: 'persian',
    name: 'Persian',
    nameEt: 'Pärsia kass',
    emoji: '🐱',
    description: 'Long fluffy fur, flat face, very calm and quiet. Loves to lounge indoors.',
    descriptionEt: 'Pikk kohev kasukas, lame nägu, väga rahulik. Armastab toas lebada.',
  },
  {
    id: 'siamese',
    name: 'Siamese',
    nameEt: 'Siami kass',
    emoji: '🐈',
    description: 'Sleek body, blue eyes, dark ears and paws. Very vocal and social.',
    descriptionEt: 'Sale keha, sinised silmad, tumedad kõrvad ja käpad. Väga jutukad.',
  },
  {
    id: 'maine_coon',
    name: 'Maine Coon',
    nameEt: 'Maine Cooni kass',
    emoji: '🦁',
    description: 'Very large cat with tufted ears and a bushy tail. Friendly like a dog.',
    descriptionEt: 'Väga suur kass tuttkõrvade ja koheva sabaga. Sõbralik nagu koer.',
  },
  {
    id: 'bengal',
    name: 'Bengal',
    nameEt: 'Bengali kass',
    emoji: '🐯',
    description: 'Wild leopard-like spots, athletic build. Loves water and climbing.',
    descriptionEt: 'Metsik leoparditaoline täpiline, sportlik kehaehitus. Armastab vett.',
  },
  {
    id: 'ragdoll',
    name: 'Ragdoll',
    nameEt: 'Ragdoll kass',
    emoji: '😸',
    description: 'Goes limp when held, bright blue eyes, very gentle and relaxed.',
    descriptionEt: 'Läheb käte vahel lõdvaks, heledad sinised silmad, väga õrn.',
  },
  {
    id: 'scottish_fold',
    name: 'Scottish Fold',
    nameEt: 'Šoti kõrvakass',
    emoji: '🐼',
    description: 'Unique folded ears, round face and big round eyes. Very calm.',
    descriptionEt: 'Ainulaadsed kõverdunud kõrvad, ümmargune nägu ja suured silmad.',
  },
  {
    id: 'sphynx',
    name: 'Sphynx',
    nameEt: 'Sfinksi kass',
    emoji: '👽',
    description: 'Completely hairless, wrinkled skin, very warm to touch. Loves cuddles.',
    descriptionEt: 'Täiesti karvuta, kortsus nahk, väga soe puudutada. Armastab kallistusi.',
  },
  {
    id: 'british_shorthair',
    name: 'British Shorthair',
    nameEt: 'Briti lühikarvaline',
    emoji: '🫐',
    description: 'Dense plush coat, chubby cheeks, calm and independent nature.',
    descriptionEt: 'Tihe pehme kasukas, paksud põsed, rahulik ja iseseisev iseloom.',
  },
  {
    id: 'norwegian_forest',
    name: 'Norwegian Forest Cat',
    nameEt: 'Norra metsikass',
    emoji: '🌲',
    description: 'Thick waterproof double coat, loves climbing trees. Built for cold.',
    descriptionEt: 'Paks veekindel topeltkasukas, armastab puude otsa ronida.',
  },
  {
    id: 'abyssinian',
    name: 'Abyssinian',
    nameEt: 'Abessiinia kass',
    emoji: '🏃',
    description: 'Slender and athletic, ticked coat pattern, extremely active and curious.',
    descriptionEt: 'Sale ja sportlik, täpiline kasukamuster, äärmiselt aktiivne.',
  },
  {
    id: 'burmese',
    name: 'Burmese',
    nameEt: 'Birma kass',
    emoji: '🌙',
    description: 'Silky brown coat, golden eyes, very affectionate and playful.',
    descriptionEt: 'Siidine pruun kasukas, kuldsed silmad, väga kiindunud ja mängimine.',
  },
  {
    id: 'russian_blue',
    name: 'Russian Blue',
    nameEt: 'Vene sinine kass',
    emoji: '💙',
    description: 'Distinctive grey-blue coat, vivid green eyes, shy but loyal.',
    descriptionEt: 'Eripärane hallsinise kasukaga, erksad rohelised silmad, arg aga truu.',
  },
  {
    id: 'devon_rex',
    name: 'Devon Rex',
    nameEt: 'Devon Rexi kass',
    emoji: '🧝',
    description: 'Curly short coat, large ears, very mischievous and playful.',
    descriptionEt: 'Lokkis lühike kasukas, suured kõrvad, väga kaval ja mängimine.',
  },
  {
    id: 'turkish_angora',
    name: 'Turkish Angora',
    nameEt: 'Türgi Angora kass',
    emoji: '🤍',
    description: 'Silky long white fur, odd colored eyes common. Graceful and clever.',
    descriptionEt: 'Siidine pikk valge kasukas, erinevat värvi silmad. Graatsiline.',
  },
  {
    id: 'american_shorthair',
    name: 'American Shorthair',
    nameEt: 'Ameerika lühikarvaline',
    emoji: '🇺🇸',
    description: 'Athletic build, round face, great hunter. Adaptable family cat.',
    descriptionEt: 'Sportlik kehaehitus, ümmargune nägu, suurepärane jahimees.',
  },
  {
    id: 'birman',
    name: 'Birman',
    nameEt: 'Birmaani kass',
    emoji: '🙏',
    description: 'White gloves on paws, silky coat, blue eyes. Sacred temple cat.',
    descriptionEt: 'Valged kindad käppadel, siidine kasukas, sinised silmad. Püha kass.',
  },
  {
    id: 'exotic_shorthair',
    name: 'Exotic Shorthair',
    nameEt: 'Eksootilise lühikarvaline',
    emoji: '🧸',
    description: 'Like a Persian but with short fur. Teddy bear appearance, very gentle.',
    descriptionEt: 'Nagu pärsia kass, kuid lühikese kasukaga. Mängukaru välimus.',
  },
  {
    id: 'tonkinese',
    name: 'Tonkinese',
    nameEt: 'Tonkini kass',
    emoji: '🌊',
    description: 'Cross between Siamese and Burmese. Aqua colored eyes, very social.',
    descriptionEt: 'Siami ja Birma kassi ristend. Akvamariinsilmad, väga seltskondlik.',
  },
  {
    id: 'savannah',
    name: 'Savannah',
    nameEt: 'Savanni kass',
    emoji: '🌿',
    description: 'Tall and slender, spotted like a wild cat. Can be walked on a leash!',
    descriptionEt: 'Pikk ja sale, täpiline nagu metsloom. Saab jalutada rihma otsas!',
  },
  {
    id: 'manx',
    name: 'Manx',
    nameEt: 'Manxi kass',
    emoji: '🍑',
    description: 'Born without a tail or very short tail. Round body, great jumper.',
    descriptionEt: 'Sünnib ilma sabata või väga lühikese sabaga. Ümmargune keha.',
  },
];

const DIFFICULTIES = {
  easy:   { label: 'Easy',   labelEt: 'Lihtne',   questions: 6,  timePerQ: 20, coins: 10 },
  medium: { label: 'Medium', labelEt: 'Keskmine', questions: 10, timePerQ: 15, coins: 15 },
  hard:   { label: 'Hard',   labelEt: 'Raske',    questions: 15, timePerQ: 10, coins: 20 },
};

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildQuestions(count) {
  const shuffledBreeds = shuffle(BREEDS);
  return Array.from({ length: count }, (_, i) => {
    const correct = shuffledBreeds[i % shuffledBreeds.length];
    const wrong = shuffle(BREEDS.filter(b => b.id !== correct.id)).slice(0, 3);
    return { correct, options: shuffle([correct, ...wrong]) };
  });
}

export default function MatchCatsGame({ onBack }) {
  const { addCoins, darkMode, language } = useSettings();
  const isEt = language === 'estonian';

  const [gameState, setGameState] = useState('choose');
  const [difficulty, setDifficulty] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [streak, setStreak] = useState(0);

  const timerAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const bg = darkMode ? '#1A1A1A' : '#FFF5F7';
  const textColor = darkMode ? '#FFF' : '#333';
  const cardBg = darkMode ? '#2C2C2C' : '#FFF';

  useEffect(() => { return () => timerAnim.stopAnimation(); }, []);

  // Smooth timer per question
  useEffect(() => {
    if (gameState !== 'playing' || selected !== null || !difficulty) return;
    const config = DIFFICULTIES[difficulty];

    timerAnim.setValue(1);
    Animated.timing(timerAnim, {
      toValue: 0,
      duration: config.timePerQ * 1000,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) handleAnswer(null);
    });

    return () => timerAnim.stopAnimation();
  }, [currentQ, gameState, selected]);

  const startGame = (diff) => {
    const config = DIFFICULTIES[diff];
    setDifficulty(diff);
    setQuestions(buildQuestions(config.questions));
    setCurrentQ(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setTotalCoins(0);
    setGameState('playing');
  };

  const handleAnswer = (option) => {
    if (selected !== null) return;
    timerAnim.stopAnimation();
    setSelected(option);

    const correct = questions[currentQ].correct;
    const isCorrect = option?.id === correct.id;

    if (isCorrect) {
      const config = DIFFICULTIES[difficulty];
      const newStreak = streak + 1;
      setStreak(newStreak);
      const streakBonus = newStreak >= 3 ? 5 : 0;
      const earned = config.coins + streakBonus;
      setScore(s => s + 1);
      setTotalCoins(c => c + earned);
      addCoins(earned);
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.1, duration: 150, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    } else {
      setStreak(0);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }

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
    if (!selected) return [styles.optionBtn, { backgroundColor: cardBg }];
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
          🐱 {isEt ? 'Sobita Kassid!' : 'Match the Cats!'}
        </Text>
        <Text style={[styles.subtitle, { color: textColor }]}>
          {isEt
            ? 'Loe kirjeldust ja arva kassi tõug!\n3 järjest õiget = boonus mündid!'
            : 'Read the description and guess the breed!\n3 correct in a row = bonus coins!'}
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
              {config.questions} {isEt ? 'küsimust' : 'questions'} • {config.timePerQ}s • 🪙 {config.coins} {isEt ? 'münti' : 'coins'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  // ── GAME OVER ──────────────────────────────────────────
  if (gameState === 'ended') {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={styles.gameOverTitle}>
          {isEt ? '🎉 Mäng läbi!' : '🎉 Game Over!'}
        </Text>
        <Text style={{ fontSize: 60, marginBottom: 10 }}>
          {pct >= 80 ? '😸' : pct >= 50 ? '😺' : '😿'}
        </Text>
        <Text style={[styles.statText, { color: textColor }]}>
          {isEt ? `Õiged: ${score}/${questions.length}` : `Correct: ${score}/${questions.length}`} ({pct}%)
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
    <ScrollView style={[styles.gameArea, { backgroundColor: bg }]}
      contentContainerStyle={styles.gameContent}
      scrollEnabled={false}
    >
      {/* HUD */}
      <View style={styles.hud}>
        <TouchableOpacity onPress={() => { timerAnim.stopAnimation(); setGameState('choose'); onBack(); }}>
          <Ionicons name="arrow-back" size={28} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.hudText, { color: textColor }]}>
          {currentQ + 1}/{config.questions}
        </Text>
        <Text style={[styles.hudText, { color: textColor }]}>🪙 {totalCoins}</Text>
      </View>

      {/* Timer bar */}
      <View style={styles.timerBarBg}>
        <Animated.View style={[styles.timerBarFill, {
          width: timerAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          backgroundColor: timerAnim.interpolate({
            inputRange: [0, 0.3, 1],
            outputRange: ['#F44336', '#FF9800', '#4CAF50'],
          }),
        }]} />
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
        <Text style={styles.catEmoji}>{question.correct.emoji}</Text>
        <Text style={[styles.catDesc, { color: textColor }]}>
          {isEt ? question.correct.descriptionEt : question.correct.description}
        </Text>
      </Animated.View>

      {/* Question */}
      <Text style={[styles.question, { color: textColor }]}>
        {isEt ? 'Mis tõugu kass see on?' : 'What breed is this cat?'}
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
              {isEt ? option.nameEt : option.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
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
  },
  gameContent: {
    padding: 16,
    paddingBottom: 30,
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
    fontSize: 70,
    marginBottom: 10,
  },
  catDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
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
    fontSize: 28,
    marginBottom: 4,
  },
  optionText: {
    fontSize: 13,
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