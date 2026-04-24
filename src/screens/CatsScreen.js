import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import SettingsModal from '../components/SettingsModal';

// ─── Constants ────────────────────────────────────────────────────────────────
const API_BASE   = 'https://saareloomad.ee/wp-json/wp/v2';
const PER_PAGE   = 100;  // Max allowed by WordPress API

// ─── Text Helpers ─────────────────────────────────────────────────────────────
const stripHtml = (html) => {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&hellip;/g, '...')
    .replace(/\s\s+/g, ' ')
    .trim();
};

// ─── Parse WordPress Post ─────────────────────────────────────────────────────
const parsePost = (post) => {
  const content = post.content?.rendered ?? '';
  const description = stripHtml(post.excerpt?.rendered ?? '').substring(0, 300);
  const name = post.title?.rendered ?? 'Unknown';
  
  // Get image from embedded media
  let imageUrl = null;
  if (post._embedded && post._embedded['wp:featuredmedia']) {
    const media = post._embedded['wp:featuredmedia'][0];
    imageUrl = media?.source_url ?? media?.media_details?.sizes?.medium?.source_url ?? null;
  }

  // Filter cats based on content patterns
  const contentUpper = content.toUpperCase();
  
  // Exclude deceased cats (VIKERKAARELE = rainbow bridge)
  if (contentUpper.includes('VIKERKAARELE')) {
    return {
      id: post.id,
      name,
      imageUrl,
      description,
      link: post.link,
      isAvailable: false,
    };
  }
  
  // Exclude adopted cats
  if (contentUpper.includes('KODU LEIDNUD') || 
      contentUpper.includes('KOJU LÄINUD') ||
      contentUpper.includes('LEIDIS KODU')) {
    return {
      id: post.id,
      name,
      imageUrl,
      description,
      link: post.link,
      isAvailable: false,
    };
  }
  
  // Include only cats that mention being in/arrived at shelter
  const inShelter = contentUpper.includes('TURVAKODUS') || 
                    contentUpper.includes('TURVAKODUSSE');
  
  return {
    id: post.id,
    name,
    imageUrl,
    description,
    link: post.link,
    isAvailable: inShelter,
  };
};

// ─── Cat Card ─────────────────────────────────────────────────────────────────
const CatCard = React.memo(({ cat, isSelected, onPress, darkMode }) => {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        darkMode && styles.cardDark,
        isSelected && styles.cardSelected,
      ]}
      onPress={() => onPress(cat)}
      activeOpacity={0.85}
    >
      <View style={styles.photoWrapper}>
        {cat.imageUrl ? (
          <Image source={{ uri: cat.imageUrl }} style={styles.catPhoto} resizeMode="cover" />
        ) : (
          <View style={[styles.catPhoto, styles.noPhoto]}>
            <Text style={styles.noPhotoEmoji}>🐱</Text>
          </View>
        )}
        {isSelected && (
          <View style={styles.selectedBadge}>
            <Ionicons name="checkmark-circle" size={22} color="#fff" />
          </View>
        )}
      </View>
      <Text style={[styles.catName, darkMode && styles.textDark]} numberOfLines={2}>
        {cat.name}
      </Text>
    </TouchableOpacity>
  );
});

// ─── Cat Profile Modal ────────────────────────────────────────────────────────
function CatProfileModal({ cat, visible, onClose, onChoose, isSelected, getText, darkMode }) {
  if (!cat) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.profileOverlay}>
        <View style={[styles.profileBox, darkMode && styles.profileBoxDark]}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={26} color={darkMode ? '#fff' : '#333'} />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false}>
            {cat.imageUrl ? (
              <Image source={{ uri: cat.imageUrl }} style={styles.profilePhoto} resizeMode="cover" />
            ) : (
              <View style={[styles.profilePhoto, styles.noPhoto]}>
                <Text style={{ fontSize: 64 }}>🐱</Text>
              </View>
            )}

            <Text style={[styles.profileName, darkMode && styles.textDark]}>{cat.name}</Text>
            <Text style={[styles.profileDesc, darkMode && styles.descDark]}>
              {cat.description || getText('No description available.', 'Kirjeldus puudub.')}
            </Text>

            <View style={[styles.infoBox, darkMode && styles.infoBoxDark]}>
              <Ionicons name="information-circle-outline" size={18} color={darkMode ? '#aaa' : '#666'} />
              <Text style={[styles.infoText, darkMode && styles.descDark]}>
                {getText(
                  'This is a real cat at Saaremaa Animal Shelter waiting for a home.',
                  'See on päris kass Saaremaa loomade turvakodus, kes ootab kodu.'
                )}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.chooseButton, isSelected && styles.chooseButtonSelected]}
              onPress={() => {
                onChoose(cat);
                onClose();
              }}
            >
              <Ionicons name={isSelected ? 'checkmark-circle' : 'paw'} size={22} color="#fff" />
              <Text style={styles.chooseButtonText}>
                {isSelected
                  ? getText('Already your cat! ✓', 'Juba sinu kass! ✓')
                  : getText('Choose this cat!', 'Vali see kass!')}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ─── Main CatsScreen ──────────────────────────────────────────────────────────
export default function CatsScreen() {
  const {
    selectedCat, chooseCat, getText, darkMode,
    cachedCats, catsLoading, preFetchCats,
  } = useSettings();

  const [settingsVisible, setSettingsVisible] = useState(false);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [profileCat, setProfileCat] = useState(null);
  const [profileVisible, setProfileVisible] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState('');

  // ── Fetch ALL cats and filter out deceased ones ────────────────────────
  const fetchAllCats = useCallback(async () => {
    // Check if we have cached data first
    if (cachedCats && cachedCats.length > 0) {
      console.log('Using pre-fetched cats data');
      setCats(cachedCats);
      setLoading(false);
      return;
    }

    // If currently loading in background, wait for it
    if (catsLoading) {
      console.log('Cats are being pre-fetched...');
      setLoading(true);
      setLoadingProgress('Loading cats...');
      // Poll for cached data
      const checkInterval = setInterval(() => {
        if (cachedCats && cachedCats.length > 0) {
          setCats(cachedCats);
          setLoading(false);
          clearInterval(checkInterval);
        }
      }, 500);
      // Timeout after 10 seconds
      setTimeout(() => clearInterval(checkInterval), 10000);
      return;
    }

    // No cache, trigger fetch
    setLoading(true);
    setLoadingProgress('Fetching cats...');
    const result = await preFetchCats();
    if (result) {
      setCats(result);
    } else {
      setError('Failed to load cats');
    }
    setLoading(false);
  }, [cachedCats, catsLoading, preFetchCats]);

  useEffect(() => {
    fetchAllCats();
  }, [fetchAllCats]);

  const handleCardPress = (cat) => {
    setProfileCat(cat);
    setProfileVisible(true);
  };

  const handleChooseCat = (cat) => {
    chooseCat(cat);
    Alert.alert(
      getText('🐱 Cat chosen!', '🐱 Kass valitud!'),
      getText(
        `${cat.name} is now your cat! Go take care of them.`,
        `${cat.name} on nüüd sinu kass! Mine hoolitse tema eest.`
      )
    );
  };

  return (
    <View style={[styles.container, darkMode && styles.containerDark]}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, darkMode && styles.textDark]}>
            {getText('🐱 Shelter Cats', '🐱 Varjupaiga kassid')}
          </Text>
          <Text style={[styles.subtitle, darkMode && styles.descDark]}>
            {getText('Choose your cat to care for', 'Vali kass, kelle eest hoolitseda')}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.settingsButton, darkMode && styles.settingsButtonDark]}
          onPress={() => setSettingsVisible(true)}
        >
          <Ionicons name="settings-outline" size={24} color={darkMode ? '#fff' : '#111'} />
        </TouchableOpacity>
      </View>

      {/* ── Selected cat banner ── */}
      {selectedCat && (
        <View style={[styles.selectedBanner, darkMode && styles.selectedBannerDark]}>
          {selectedCat.imageUrl && (
            <Image source={{ uri: selectedCat.imageUrl }} style={styles.bannerThumb} />
          )}
          <View style={styles.bannerText}>
            <Text style={styles.bannerLabel}>
              {getText('Your current cat:', 'Sinu praegune kass:')}
            </Text>
            <Text style={styles.bannerName}>{selectedCat.name}</Text>
          </View>
          <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
        </View>
      )}

      {/* ── Loading state ── */}
      {loading && (
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color="#E8944A" />
          <Text style={[styles.loadingText, darkMode && styles.descDark]}>
            {loadingProgress}
          </Text>
        </View>
      )}

      {/* ── Error state ── */}
      {error && !loading && (
        <View style={styles.errorBox}>
          <Text style={styles.errorEmoji}>😿</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchAllCats}>
            <Text style={styles.retryText}>{getText('Try again', 'Proovi uuesti')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Cat grid ── */}
      {!loading && !error && (
        <FlatList
          data={cats}
          keyExtractor={(item) => item.id.toString()}
          numColumns={3}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <CatCard
              cat={item}
              isSelected={selectedCat?.id === item.id}
              onPress={handleCardPress}
              darkMode={darkMode}
            />
          )}
          showsVerticalScrollIndicator={false}
          // Performance optimizations
          removeClippedSubviews={true}
          maxToRenderPerBatch={15}
          initialNumToRender={12}
          windowSize={5}
          updateCellsBatchingPeriod={50}
          getItemLayout={(data, index) => ({
            length: 140,
            offset: 140 * index,
            index,
          })}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🐾</Text>
              <Text style={[styles.emptyText, darkMode && styles.descDark]}>
                {getText('No cats found.', 'Kasse ei leitud.')}
              </Text>
            </View>
          }
        />
      )}

      {/* ── Total cats info ── */}
      {!loading && !error && cats.length > 0 && (
        <View style={[styles.totalInfo, darkMode && styles.totalInfoDark]}>
          <Text style={[styles.totalInfoText, darkMode && styles.descDark]}>
            {getText(
              `${cats.length} cats in shelter`,
              `${cats.length} kassi turvakodus`
            )}
          </Text>
        </View>
      )}

      {/* ── Cat profile modal ── */}
      <CatProfileModal
        cat={profileCat}
        visible={profileVisible}
        onClose={() => setProfileVisible(false)}
        onChoose={handleChooseCat}
        isSelected={selectedCat?.id === profileCat?.id}
        getText={getText}
        darkMode={darkMode}
      />

      {/* ── Settings modal ── */}
      <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const BEIGE = '#F5F0E8';
const BEIGE_DARK = '#2C2A27';
const CARD_BG = '#FFFDF8';
const CARD_DARK = '#3A3530';
const ACCENT = '#E8944A';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BEIGE, paddingTop: 55 },
  containerDark: { backgroundColor: BEIGE_DARK },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  title: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 2 },
  settingsButton: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    padding: 9,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#111',
  },
  settingsButtonDark: { backgroundColor: 'rgba(0,0,0,0.3)', borderColor: '#fff' },

  selectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    padding: 10,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  selectedBannerDark: { backgroundColor: CARD_DARK },
  bannerThumb: { width: 44, height: 44, borderRadius: 22 },
  bannerText: { flex: 1 },
  bannerLabel: { fontSize: 11, color: '#888' },
  bannerName: { fontSize: 15, fontWeight: 'bold', color: '#333' },

  grid: { paddingHorizontal: 10, paddingBottom: 120 },

  card: {
    flex: 1,
    margin: 5,
    backgroundColor: CARD_BG,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
    alignItems: 'center',
    paddingBottom: 8,
  },
  cardDark: { backgroundColor: CARD_DARK },
  cardSelected: { borderWidth: 2.5, borderColor: '#4CAF50' },

  photoWrapper: { width: '100%', position: 'relative' },
  catPhoto: { width: '100%', height: 100 },
  noPhoto: { backgroundColor: '#F0EDE8', justifyContent: 'center', alignItems: 'center' },
  noPhotoEmoji: { fontSize: 36 },

  selectedBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 1,
  },
  catName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginTop: 6,
    paddingHorizontal: 4,
    textAlign: 'center',
  },

  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: '#888', fontSize: 14, fontWeight: '600' },

  errorBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  errorEmoji: { fontSize: 52, marginBottom: 12 },
  errorText: { color: '#888', textAlign: 'center', marginBottom: 16, fontSize: 14 },
  retryButton: { backgroundColor: ACCENT, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 10 },
  retryText: { color: '#fff', fontWeight: 'bold' },

  emptyBox: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: '#888', fontSize: 14 },

  totalInfo: {
    position: 'absolute',
    bottom: 90,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(245,240,232,0.95)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  totalInfoDark: { backgroundColor: 'rgba(44,42,39,0.95)' },
  totalInfoText: { fontSize: 12, color: '#888', fontWeight: '600' },

  profileOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  profileBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '85%',
  },
  profileBoxDark: { backgroundColor: '#3A3530' },
  closeButton: { alignSelf: 'flex-end', padding: 4, marginBottom: 8 },
  profilePhoto: { width: '100%', height: 240, borderRadius: 18, marginBottom: 16, backgroundColor: '#F0EDE8' },
  profileName: { fontSize: 26, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  profileDesc: { fontSize: 14, color: '#555', lineHeight: 22, marginBottom: 16 },

  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F5F0E8',
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginBottom: 20,
  },
  infoBoxDark: { backgroundColor: '#2C2A27' },
  infoText: { flex: 1, fontSize: 13, color: '#666', lineHeight: 20 },

  chooseButton: {
    backgroundColor: ACCENT,
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  chooseButtonSelected: { backgroundColor: '#4CAF50' },
  chooseButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  textDark: { color: '#F0EDE8' },
  descDark: { color: '#AAA' },
});