import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Modal,
  ScrollView,
  PanResponder,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import SettingsModal from '../components/SettingsModal';
import { useSettings } from '../context/SettingsContext';
import { useNavigation } from '@react-navigation/native';
import { SOUND_ASSETS, loadPlaylistSound, playSoundEffect, setSoundVolume, safeUnload } from '../utils/audio';

const INVENTORY_ITEMS = [
  {
    id: 'wet_food',
    emoji: '🥫',
    nameEn: 'Wet Cat Food',
    nameEt: 'Marg kassitoit',
    hungerRestore: 40,
    waterRestore: 0,
    happinessRestore: 5,
  },
  {
    id: 'treats',
    emoji: '🐟',
    nameEn: 'Cat Treats',
    nameEt: 'Kassi maiused',
    hungerRestore: 15,
    waterRestore: 0,
    happinessRestore: 10,
  },
  {
    id: 'premium_food',
    emoji: '⭐',
    nameEn: 'Premium Food',
    nameEt: 'Premium toit',
    hungerRestore: 70,
    waterRestore: 0,
    happinessRestore: 15,
  },
  {
    id: 'water',
    emoji: '💧',
    nameEn: 'Water Refill',
    nameEt: 'Vee taide',
    hungerRestore: 0,
    waterRestore: 40,
    happinessRestore: 5,
  },
];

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

// ─── Animated Lottie Cat with Petting ────────────────────────────────────────
function AnimatedLottieCat({ catStats, volume, useBed }) {
  const lottieRef = useRef(null);
  const purrSoundRef = useRef(null);
  const lastMeowTime = useRef(0);
  
  const isHappy = catStats.happiness >= 60;
  const animationSource = isHappy
    ? require('../../assets/cat-tail.json')
    : require('../../assets/cat-idle.json');

  // Pan responder for petting
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: async () => {
        // Start purring
        if (!purrSoundRef.current) {
          purrSoundRef.current = await playSoundEffect(SOUND_ASSETS.purr, volume * 0.4);
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        // Increase happiness when stroking
        if (Math.abs(gestureState.dx) > 10 || Math.abs(gestureState.dy) > 10) {
          useBed(2);
        }
      },
      onPanResponderRelease: async () => {
        // Stop purring
        if (purrSoundRef.current) {
          await safeUnload(purrSoundRef.current);
          purrSoundRef.current = null;
        }
        
        // Play meow (throttled)
        const now = Date.now();
        if (now - lastMeowTime.current >= 3000) {
          lastMeowTime.current = now;
          const meows = [SOUND_ASSETS.meow1, SOUND_ASSETS.meow2];
          const randomMeow = meows[Math.floor(Math.random() * meows.length)];
          await playSoundEffect(randomMeow, volume * 0.3);
        }
      },
    })
  ).current;

  useEffect(() => {
    return () => {
      if (purrSoundRef.current) {
        safeUnload(purrSoundRef.current);
      }
    };
  }, []);

  return (
    <View style={styles.catWrapper} {...panResponder.panHandlers}>
      <LottieView
        ref={lottieRef}
        source={animationSource}
        autoPlay
        loop
        style={styles.lottieAnimation}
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
  const [fridgeVisible, setFridgeVisible] = useState(false);

  const {
    coins, addCoins,
    catStats,
    inventory, useItemOnCat, giveWater, useBed,
    selectedCat,
    darkMode, getText,
    volume, music,
  } = useSettings();

  const bgColor = darkMode ? '#5A4A2F' : '#B8A06F';

  // ── Background Music Playlist ──
  const musicRef = useRef(null);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const playlist = [SOUND_ASSETS.song1, SOUND_ASSETS.song2];

  const playNextSong = async () => {
    if (musicRef.current) {
      await safeUnload(musicRef.current);
    }

    const nextIndex = (currentSongIndex + 1) % playlist.length;
    setCurrentSongIndex(nextIndex);

    musicRef.current = await loadPlaylistSound(
      [playlist[nextIndex]],
      music,
      playNextSong
    );
  };

  useEffect(() => {
    const startMusic = async () => {
      musicRef.current = await loadPlaylistSound(
        [playlist[0]],
        music,
        playNextSong
      );
    };
    startMusic();

    return () => {
      if (musicRef.current) {
        safeUnload(musicRef.current);
      }
    };
  }, []);

  // Update music volume when slider changes
  useEffect(() => {
    if (musicRef.current) {
      setSoundVolume(musicRef.current, music);
    }
  }, [music]);

  const inventoryWithStock = Object.entries(inventory)
    .filter(([, qty]) => qty > 0)
    .map(([id]) => {
      const itemData = INVENTORY_ITEMS.find(item => item.id === id);
      if (itemData) return itemData;
      return {
        id,
        emoji: '📦',
        nameEn: id.replace(/_/g, ' '),
        nameEt: id.replace(/_/g, ' '),
        hungerRestore: 0,
        waterRestore: 0,
        happinessRestore: 0,
      };
    });

  const handleUseInventoryItem = (item) => {
    useItemOnCat(item);
  };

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
        <TouchableOpacity style={styles.fridgeContainer} onPress={() => setFridgeVisible(true)}>
          <View style={styles.fridgePlaceholder}>
            <Image
              source={require('../../assets/refrigerator.png')}
              style={styles.fridgeImage}
              resizeMode="contain"
            />
          </View>
        </TouchableOpacity>

        {/* ── Water bowl ── */}
        <TouchableOpacity style={styles.waterBowlContainer} onPress={() => giveWater(10, 5)}>
          <View style={styles.waterBowlPlaceholder}>
            <Image
              source={require('../../assets/water.png')}
              style={styles.waterBowlImage}
              resizeMode="contain"
            />
          </View>
        </TouchableOpacity>

        {/* ── Animated Lottie cat with petting ── */}
        <View style={styles.catArea} pointerEvents="box-only">
          <AnimatedLottieCat catStats={catStats} volume={volume} useBed={useBed} />
        </View>

        <View style={styles.floor} />

        {/* ── Fridge Inventory Modal ── */}
        <Modal visible={fridgeVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.fridgeModal, darkMode && styles.fridgeModalDark]}>
              <View style={styles.fridgeModalHeader}>
                <Text style={[styles.fridgeModalTitle, darkMode && styles.textDark]}>
                  {getText('Fridge Inventory', 'Kulmkapi sisu')}
                </Text>
                <TouchableOpacity onPress={() => setFridgeVisible(false)}>
                  <Ionicons name="close" size={24} color={darkMode ? '#fff' : '#111'} />
                </TouchableOpacity>
              </View>

              {inventoryWithStock.length === 0 ? (
                <Text style={[styles.emptyFridgeText, darkMode && styles.descDark]}>
                  {getText('Your fridge is empty. Buy items from the Shop.', 'Kulmkapp on tuhi. Osta poest asju.')}
                </Text>
              ) : (
                <ScrollView style={styles.fridgeScroll} contentContainerStyle={styles.fridgeScrollContent}>
                  {inventoryWithStock.map((item) => (
                    <View key={item.id} style={[styles.inventoryRow, darkMode && styles.inventoryRowDark]}>
                      <View style={styles.inventoryRowLeft}>
                        <Text style={styles.inventoryEmoji}>{item.emoji}</Text>
                        <View>
                          <Text style={[styles.inventoryName, darkMode && styles.textDark]}>
                            {getText(item.nameEn, item.nameEt)}
                          </Text>
                          <Text style={[styles.inventoryCount, darkMode && styles.descDark]}>
                            x{inventory[item.id] ?? 0}
                          </Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.useItemButton}
                        onPress={() => handleUseInventoryItem(item)}
                      >
                        <Text style={styles.useItemButtonText}>
                          {getText('Use', 'Kasuta')}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>
          </View>
        </Modal>

        <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, position: 'relative' },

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

  fridgeContainer:    { position: 'absolute', top: 210,    left: -50,  zIndex: 5 },
  waterBowlContainer: { position: 'absolute', bottom: 130, left: 24,  zIndex: 5 },

  fridgeImage: { width: '200%', height: '300%' },
  waterBowlImage: { width: '100%', height: '100%' },
  fridgePlaceholder:    { width: 120, height: 150 },
  waterBowlPlaceholder: { width: 92,  height: 66  },

  catArea: { flex: 1, justifyContent: 'flex-end', alignItems: 'flex-end', paddingBottom: 120, paddingRight: -70, zIndex: 1 },
  catWrapper: { alignItems: 'center', justifyContent: 'center' },
  lottieAnimation: { width: 280, height: 280 },

  floor: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: 120,
    backgroundColor: 'rgba(5,5,5,0.58)',
    zIndex: 0,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fridgeModal: {
    width: '86%',
    maxHeight: '70%',
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 2,
    borderColor: '#111',
  },
  fridgeModalDark: { backgroundColor: '#2F2A24', borderColor: '#DDD' },
  fridgeModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  fridgeModalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111' },
  emptyFridgeText: { fontSize: 14, color: '#666', lineHeight: 20 },
  fridgeScroll: { marginTop: 4 },
  fridgeScrollContent: { gap: 10, paddingBottom: 8 },
  inventoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F4EFE5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inventoryRowDark: { backgroundColor: '#3A342D' },
  inventoryRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  inventoryEmoji: { fontSize: 22 },
  inventoryName: { fontSize: 15, fontWeight: '600', color: '#111' },
  inventoryCount: { fontSize: 12, color: '#666' },
  useItemButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  useItemButtonText: { color: '#fff', fontWeight: '700', fontSize: 12 },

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