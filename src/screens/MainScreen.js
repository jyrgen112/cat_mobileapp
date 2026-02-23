import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import SettingsModal from '../components/SettingsModal';
import { useSettings } from '../context/SettingsContext';
import { useNavigation } from '@react-navigation/native';

// ─── Color Tint Mapping ───────────────────────────────────────────────────────
// Maps cat colors to CSS filter values for Lottie tinting
const COLOR_FILTERS = {
  orange: { tintColor: '#FF8C42' },
  black:  { tintColor: '#2C2C2C' },
  white:  { tintColor: '#F5F5F5' },
  gray:   { tintColor: '#8B8B8B' },
  tabby:  { tintColor: '#B8956A' },
};

// ─── Need Bubble ──────────────────────────────────────────────────────────────
function NeedBubble({ value, icon, darkMode }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const isLow = value < 30;

  useEffect(() => {
    if (isLow) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.18, duration: 500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 500, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isLow]);

  const getBorderColor = () => {
    if (value >= 50) return '#33CC33';
    if (value >= 25) return '#FFD700';
    return '#FF3333';
  };

  const getIconColor = () => {
    if (value >= 50) return darkMode ? '#aaffaa' : '#1a7a1a';
    if (value >= 25) return '#CC9900';
    return '#CC0000';
  };

  return (
    <Animated.View
      style={[
        styles.statusBubble,
        { borderColor: getBorderColor(), transform: [{ scale: pulseAnim }] },
        darkMode && styles.statusBubbleDark,
      ]}
    >
      <Ionicons name={icon} size={24} color={getIconColor()} />
    </Animated.View>
  );
}

// ─── Animated Lottie Cat with Color Tinting ───────────────────────────────────
function AnimatedLottieCat({ catStats, catColor }) {
  const lottieRef = useRef(null);
  const isHappy = catStats.happiness >= 60;
  const animationSource = isHappy
    ? require('../../assets/cat-tail.json')
    : require('../../assets/cat-idle.json');

  const tintColor = COLOR_FILTERS[catColor]?.tintColor || COLOR_FILTERS.gray.tintColor;

  return (
    <View style={styles.catWrapper}>
      <LottieView
        ref={lottieRef}
        source={animationSource}
        autoPlay
        loop
        style={[styles.lottieAnimation, { tintColor }]}
        colorFilters={[
          { keypath: '*', color: tintColor },
        ]}
      />
    </View>
  );
}

// ─── Choose Cat Prompt ────────────────────────────────────────────────────────
function ChooseCatPrompt({ getText, darkMode, onPress }) {
  return (
    <View style={styles.promptContainer}>
      <View style={[styles.promptBox, darkMode && styles.promptBoxDark]}>
        <Ionicons name="paw" size={64} color={darkMode ? '#888' : '#CCC'} />
        <Text style={[styles.promptTitle, darkMode && styles.textDark]}>
          {getText('No cat chosen yet', 'Kassi pole veel valitud')}
        </Text>
        <Text style={[styles.promptSubtitle, darkMode && styles.descDark]}>
          {getText(
            'Go to the Cats tab to choose your cat',
            'Mine Kassid vahekaardile, et valida oma kass'
          )}
        </Text>
        <TouchableOpacity style={styles.promptButton} onPress={onPress}>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
          <Text style={styles.promptButtonText}>
            {getText('Choose Cat', 'Vali kass')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Shelter Cat Photo Frame ──────────────────────────────────────────────────
function ShelterCatFrame({ selectedCat, darkMode, getText }) {
  if (!selectedCat) {
    return (
      <View style={[styles.photoFrame, darkMode && styles.photoFrameDark]}>
        <View style={styles.noPhotoBox}>
          <Ionicons name="paw-outline" size={28} color="#999" />
          <Text style={styles.noPhotoText}>
            {getText('No cat', 'Pole kassi')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.photoFrame, darkMode && styles.photoFrameDark]}>
      {selectedCat.imageUrl ? (
        <Image
          source={{ uri: selectedCat.imageUrl }}
          style={styles.photoFrameImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.noPhotoBox}>
          <Text style={{ fontSize: 32 }}>🐱</Text>
        </View>
      )}
      <Text style={[styles.photoFrameName, darkMode && styles.textDark]} numberOfLines={1}>
        {selectedCat.name}
      </Text>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function MainScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [settingsVisible, setSettingsVisible] = useState(false);

  const {
    coins, addCoins,
    catStats,
    feedCat, giveWater, useBed,
    selectedCat,
    darkMode, getText,
  } = useSettings();

  const bgColor = darkMode ? '#5A4A2F' : '#B8A06F';

  // If no cat chosen, show prompt
  if (!selectedCat) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
        <View style={[styles.container, { backgroundColor: bgColor }]}>
          <TouchableOpacity
            style={[styles.settingsButtonFloat, darkMode && styles.settingsButtonDark]}
            onPress={() => setSettingsVisible(true)}
          >
            <Ionicons name="settings-outline" size={28} color={darkMode ? '#fff' : '#111'} />
          </TouchableOpacity>

          <ChooseCatPrompt
            getText={getText}
            darkMode={darkMode}
            onPress={() => navigation.navigate('Cats')}
          />

          <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
        </View>
      </SafeAreaView>
    );
  }

  // Normal main screen with cat
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
      <View style={[styles.container, { backgroundColor: bgColor }]}>

        {/* ── Top bar ── */}
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <View style={styles.leftSection}>
            <ShelterCatFrame selectedCat={selectedCat} darkMode={darkMode} getText={getText} />
          </View>

          <View style={[styles.coinContainer, darkMode && styles.coinContainerDark]}>
            <Text style={[styles.coinText, darkMode && styles.textDark]}>🪙 {coins}</Text>
          </View>

          <View style={styles.rightSection}>
            <TouchableOpacity onPress={() => setSettingsVisible(true)}>
              <Ionicons name="settings-outline" size={28} color={darkMode ? '#fff' : '#111'} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.clockContainer}>
              <View style={[styles.imagePlaceholder, darkMode && styles.placeholderDark]}>
                <Ionicons name="time" size={28} color={darkMode ? '#ccc' : '#666'} />
                <Text style={[styles.placeholderText, darkMode && styles.textDark]}>Clock</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Test button ── */}
        <TouchableOpacity style={styles.testButton} onPress={() => addCoins(10)}>
          <Text style={styles.testButtonText}>+10</Text>
        </TouchableOpacity>

        {/* ── Need bubbles ── */}
        <View style={styles.statusRow}>
          <NeedBubble value={catStats.hunger}    icon="restaurant-outline" darkMode={darkMode} />
          <NeedBubble value={catStats.water}     icon="water-outline"      darkMode={darkMode} />
          <NeedBubble value={catStats.happiness} icon="happy-outline"      darkMode={darkMode} />
        </View>

        {/* ── Fridge ── */}
        <TouchableOpacity style={styles.fridgeContainer} onPress={() => feedCat(15, 5)}>
          <View style={[styles.imagePlaceholder, styles.fridgePlaceholder, darkMode && styles.placeholderDark]}>
            <Ionicons name="fast-food" size={40} color={darkMode ? '#ccc' : '#666'} />
            <Text style={[styles.placeholderText, darkMode && styles.textDark]}>Fridge</Text>
          </View>
        </TouchableOpacity>

        {/* ── Water bowl ── */}
        <TouchableOpacity style={styles.waterBowlContainer} onPress={() => giveWater(10, 5)}>
          <View style={[styles.imagePlaceholder, styles.waterBowlPlaceholder, darkMode && styles.placeholderDark]}>
            <Ionicons name="water" size={36} color={darkMode ? '#ccc' : '#666'} />
            <Text style={[styles.placeholderText, darkMode && styles.textDark]}>Water</Text>
          </View>
        </TouchableOpacity>

        {/* ── Cat bed ── */}
        <TouchableOpacity style={styles.catBedContainer} onPress={() => useBed(15)}>
          <View style={[styles.imagePlaceholder, styles.catBedPlaceholder, darkMode && styles.placeholderDark]}>
            <Ionicons name="bed" size={36} color={darkMode ? '#ccc' : '#666'} />
            <Text style={[styles.placeholderText, darkMode && styles.textDark]}>Bed</Text>
          </View>
        </TouchableOpacity>

        {/* ── Animated Lottie cat with color tinting ── */}
        <View style={styles.catArea}>
          <AnimatedLottieCat catStats={catStats} catColor={selectedCat.color || 'gray'} />
        </View>

        <View style={styles.floor} />
        <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, position: 'relative' },

  // Top bar
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 16 },
  leftSection: { flex: 1, alignItems: 'flex-start' },
  rightSection: { flex: 1, alignItems: 'flex-end', gap: 10 },

  coinContainer: {
    backgroundColor: 'rgba(255,255,255,0.35)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#111',
    alignSelf: 'center',
  },
  coinContainerDark: { backgroundColor: 'rgba(0,0,0,0.3)', borderColor: '#fff' },
  coinText: { fontSize: 16, fontWeight: 'bold', color: '#111' },

  photoFrame: {
    width: 85,
    height: 110,
    borderWidth: 3,
    borderColor: '#111',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.4)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 10,
  },
  photoFrameDark: { backgroundColor: 'rgba(0,0,0,0.3)', borderColor: '#fff' },
  photoFrameImage: { width: '100%', height: 82 },
  photoFrameName: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#111',
    textAlign: 'center',
    paddingHorizontal: 3,
    paddingVertical: 4,
  },
  noPhotoBox: {
    width: '100%',
    height: 82,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  noPhotoText: { fontSize: 8, color: '#999', marginTop: 3, textAlign: 'center' },

  clockContainer: { marginTop: 0 },

  settingsButtonFloat: {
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
  settingsButtonDark: { backgroundColor: 'rgba(0,0,0,0.3)', borderColor: '#fff' },

  testButton: {
    position: 'absolute',
    top: 130,
    right: 20,
    backgroundColor: '#FF6B9D',
    padding: 6,
    borderRadius: 10,
    zIndex: 10,
  },
  testButtonText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },

  statusRow: { marginTop: 30, flexDirection: 'row', gap: 22, justifyContent: 'center', alignItems: 'center' },
  statusBubble: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBubbleDark: { backgroundColor: 'rgba(0,0,0,0.25)' },

  fridgeContainer:    { position: 'absolute', top: 240,    left: 20,  zIndex: 5 },
  waterBowlContainer: { position: 'absolute', bottom: 140, left: 30,  zIndex: 5 },
  catBedContainer:    { position: 'absolute', bottom: 140, right: 30, zIndex: 5 },

  imagePlaceholder: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 2,
    borderColor: '#111',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  placeholderDark: { backgroundColor: 'rgba(0,0,0,0.25)', borderColor: '#ccc' },
  fridgePlaceholder:    { width: 100, height: 120 },
  waterBowlPlaceholder: { width: 70,  height: 50  },
  catBedPlaceholder:    { width: 90,  height: 70  },
  placeholderText: { fontSize: 11, fontWeight: 'bold', color: '#333', marginTop: 4 },

  catArea: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 120, zIndex: 1 },
  catWrapper: { alignItems: 'center', justifyContent: 'center' },
  lottieAnimation: { width: 280, height: 280 },

  floor: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: 120,
    backgroundColor: 'rgba(5,5,5,0.58)',
    zIndex: 0,
  },

  // Choose cat prompt
  promptContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  promptBox: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#111',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  promptBoxDark: { backgroundColor: 'rgba(0,0,0,0.4)', borderColor: '#fff' },
  promptTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginTop: 20, textAlign: 'center' },
  promptSubtitle: { fontSize: 14, color: '#666', marginTop: 10, textAlign: 'center', lineHeight: 22 },
  promptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8944A',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 24,
  },
  promptButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  textDark: { color: '#F0EDE8' },
  descDark: { color: '#AAA' },
});