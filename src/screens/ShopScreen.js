import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import SettingsModal from '../components/SettingsModal';

// ─── Shop Items Data ──────────────────────────────────────────────────────────
const FOOD_ITEMS = [
  {
    id: 'wet_food',
    emoji: '🥫',
    nameEn: 'Wet Cat Food',
    nameEt: 'Märg kassitoit',
    descEn: 'A delicious can of wet food. Fills hunger well!',
    descEt: 'Maitsev purk märgtoitu. Täidab kõhu hästi!',
    price: 30,
    hungerRestore: 40,
    waterRestore: 0,
    happinessRestore: 5,
  },
  {
    id: 'treats',
    emoji: '🐟',
    nameEn: 'Cat Treats',
    nameEt: 'Kassi maiused',
    descEn: 'Tasty snacks your cat will love!',
    descEt: 'Maitsvad suupisted, mida su kass armastab!',
    price: 15,
    hungerRestore: 15,
    waterRestore: 0,
    happinessRestore: 10,
  },
  {
    id: 'premium_food',
    emoji: '⭐',
    nameEn: 'Premium Food',
    nameEt: 'Premium toit',
    descEn: 'Top quality food for a happy, healthy cat.',
    descEt: 'Kõrgeima kvaliteediga toit õnnelikule kassile.',
    price: 60,
    hungerRestore: 70,
    waterRestore: 0,
    happinessRestore: 15,
  },
  {
    id: 'water',
    emoji: '💧',
    nameEn: 'Water Refill',
    nameEt: 'Vee täide',
    descEn: 'Fresh water to keep your cat hydrated.',
    descEt: 'Värske vesi, et kass oleks hüdreeritud.',
    price: 10,
    hungerRestore: 0,
    waterRestore: 40,
    happinessRestore: 5,
  },
];

// ─── Item Card ────────────────────────────────────────────────────────────────
function ShopItemCard({ item, coins, inventory, onBuy, onUse, getText, darkMode }) {
  const canAfford = coins >= item.price;
  const owned = inventory[item.id] ?? 0;
  const name = getText(item.nameEn, item.nameEt);
  const desc = getText(item.descEn, item.descEt);

  return (
    <View style={[styles.card, darkMode && styles.cardDark]}>
      <Text style={styles.cardEmoji}>{item.emoji}</Text>

      {owned > 0 && (
        <View style={styles.ownedBadge}>
          <Text style={styles.ownedBadgeText}>x{owned}</Text>
        </View>
      )}

      <Text style={[styles.cardName, darkMode && styles.textDark]} numberOfLines={2}>
        {name}
      </Text>
      <Text style={[styles.cardDesc, darkMode && styles.descDark]} numberOfLines={2}>
        {desc}
      </Text>

      <View style={styles.cardBottom}>
        <View style={styles.priceTag}>
          <Text style={styles.coinIcon}>🪙</Text>
          <Text style={styles.priceText}>{item.price}</Text>
        </View>
        <TouchableOpacity
          style={[styles.buyButton, !canAfford && styles.buyButtonDisabled]}
          onPress={() => onBuy(item)}
          disabled={!canAfford}
        >
          <Text style={styles.buyButtonText}>{getText('Buy', 'Osta')}</Text>
        </TouchableOpacity>
      </View>

      {owned > 0 && (
        <TouchableOpacity style={styles.useButton} onPress={() => onUse(item)}>
          <Text style={styles.useButtonText}>
            {getText('Use on cat 🐱', 'Kasuta kassile 🐱')}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
function ConfirmModal({ visible, item, coins, onConfirm, onCancel, getText, darkMode }) {
  if (!item) return null;
  const name = getText(item.nameEn, item.nameEt);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.confirmBox, darkMode && styles.confirmBoxDark]}>
          <Text style={styles.confirmEmoji}>{item.emoji}</Text>
          <Text style={[styles.confirmTitle, darkMode && styles.textDark]}>
            {getText('Buy', 'Osta')} {name}?
          </Text>
          <Text style={[styles.confirmDesc, darkMode && styles.descDark]}>
            {getText(
              `This will cost ${item.price} coins.`,
              `See maksab ${item.price} münti.`
            )}
          </Text>
          <View style={styles.confirmCoins}>
            <Text style={styles.confirmCoinText}>
              🪙 {coins} → 🪙 {coins - item.price}
            </Text>
          </View>
          <View style={styles.confirmButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelButtonText}>{getText('Cancel', 'Tühista')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
              <Text style={styles.confirmButtonText}>{getText('Confirm', 'Kinnita')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Main ShopScreen ──────────────────────────────────────────────────────────
export default function ShopScreen() {
  const {
    coins, spendCoins,
    inventory, addToInventory, useItemOnCat,
    getText, darkMode,
  } = useSettings();

  const [settingsVisible, setSettingsVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2000);
  };

  const handleBuyPress = (item) => {
    setSelectedItem(item);
    setConfirmVisible(true);
  };

  const handleConfirmPurchase = () => {
    if (!selectedItem) return;
    const success = spendCoins(selectedItem.price);
    setConfirmVisible(false);
    if (success) {
      addToInventory(selectedItem.id, 1);
      showToast(`✅ ${getText('Bought', 'Ostetud')} ${getText(selectedItem.nameEn, selectedItem.nameEt)}!`);
    } else {
      Alert.alert(
        getText('Not enough coins!', 'Pole piisavalt münte!'),
        getText('Play mini-games to earn more coins.', 'Mängi minimänge, et teenida rohkem münte.')
      );
    }
    setSelectedItem(null);
  };

  const handleCancelPurchase = () => {
    setConfirmVisible(false);
    setSelectedItem(null);
  };

  const handleUseItem = (item) => {
    const success = useItemOnCat(item);
    if (success) {
      showToast(`🐱 ${getText(item.nameEn, item.nameEt)} ${getText('used!', 'kasutatud!')}`);
    } else {
      showToast(`❌ ${getText('No items left!', 'Ühtegi eset pole!')}`);
    }
  };

  return (
    <View style={[styles.container, darkMode && styles.containerDark]}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, darkMode && styles.textDark]}>
            {getText('🛍️ Shop', '🛍️ Pood')}
          </Text>
          <Text style={[styles.subtitle, darkMode && styles.descDark]}>
            {getText('Buy items for your cat', 'Osta oma kassile asju')}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.settingsButton, darkMode && styles.settingsButtonDark]}
          onPress={() => setSettingsVisible(true)}
        >
          <Ionicons name="settings-outline" size={24} color={darkMode ? '#fff' : '#111'} />
        </TouchableOpacity>
      </View>

      {/* ── Coin Balance ── */}
      <View style={[styles.coinBar, darkMode && styles.coinBarDark]}>
        <Text style={styles.coinBarEmoji}>🪙</Text>
        <Text style={[styles.coinBalance, darkMode && styles.textDark]}>
          {coins} {getText('coins', 'münti')}
        </Text>
      </View>

      {/* ── Section Label ── */}
      <Text style={[styles.sectionLabel, darkMode && styles.textDark]}>
        {getText('🍽️ Food & Water', '🍽️ Toit ja vesi')}
      </Text>

      {/* ── Item Grid ── */}
      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {FOOD_ITEMS.map((item) => (
          <ShopItemCard
            key={item.id}
            item={item}
            coins={coins}
            inventory={inventory}
            onBuy={handleBuyPress}
            onUse={handleUseItem}
            getText={getText}
            darkMode={darkMode}
          />
        ))}

        <View style={[styles.comingSoonCard, darkMode && styles.comingSoonCardDark]}>
          <Text style={styles.comingSoonEmoji}>🔒</Text>
          <Text style={[styles.comingSoonText, darkMode && styles.descDark]}>
            {getText('More items coming soon!', 'Rohkem asju tulemas!')}
          </Text>
        </View>
      </ScrollView>

      {/* ── Toast ── */}
      {toastVisible && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      {/* ── Confirm Modal ── */}
      <ConfirmModal
        visible={confirmVisible}
        item={selectedItem}
        coins={coins}
        onConfirm={handleConfirmPurchase}
        onCancel={handleCancelPurchase}
        getText={getText}
        darkMode={darkMode}
      />

      {/* ── Settings Modal ── */}
      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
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
    marginBottom: 14,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 2 },
  settingsButton: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    padding: 9,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#111',
  },
  settingsButtonDark: { backgroundColor: 'rgba(0,0,0,0.3)', borderColor: '#fff' },
  coinBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  coinBarDark: { backgroundColor: '#3A3530' },
  coinBarEmoji: { fontSize: 22, marginRight: 8 },
  coinBalance: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: '#555', paddingHorizontal: 20, marginBottom: 10 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingBottom: 30,
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 14,
    width: '48%',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'center',
  },
  cardDark: { backgroundColor: CARD_DARK },
  cardEmoji: { fontSize: 42, marginBottom: 6 },
  ownedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: ACCENT,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  ownedBadgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  cardName: { fontSize: 14, fontWeight: '700', color: '#333', textAlign: 'center', marginBottom: 4 },
  cardDesc: { fontSize: 11, color: '#888', textAlign: 'center', marginBottom: 10, lineHeight: 15 },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 4,
  },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  coinIcon: { fontSize: 13, marginRight: 2 },
  priceText: { fontSize: 13, fontWeight: 'bold', color: '#C07030' },
  buyButton: { backgroundColor: ACCENT, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  buyButtonDisabled: { backgroundColor: '#CCC' },
  buyButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  useButton: {
    marginTop: 8,
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    width: '100%',
    alignItems: 'center',
  },
  useButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  comingSoonCard: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 14,
    width: '48%',
    marginBottom: 14,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5,
    minHeight: 140,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  comingSoonCardDark: { backgroundColor: CARD_DARK, borderColor: '#555' },
  comingSoonEmoji: { fontSize: 36, marginBottom: 8 },
  comingSoonText: { fontSize: 12, color: '#888', textAlign: 'center' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBox: { backgroundColor: '#fff', borderRadius: 24, padding: 28, width: '80%', alignItems: 'center' },
  confirmBoxDark: { backgroundColor: '#3A3530' },
  confirmEmoji: { fontSize: 52, marginBottom: 10 },
  confirmTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 6 },
  confirmDesc: { fontSize: 14, color: '#888', textAlign: 'center', marginBottom: 12 },
  confirmCoins: { backgroundColor: '#FFF3E0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8, marginBottom: 20 },
  confirmCoinText: { fontSize: 16, fontWeight: '700', color: '#C07030' },
  confirmButtons: { flexDirection: 'row', gap: 12 },
  cancelButton: { flex: 1, backgroundColor: '#EEE', borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  cancelButtonText: { fontWeight: '700', color: '#555', fontSize: 15 },
  confirmButton: { flex: 1, backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  confirmButtonText: { fontWeight: '700', color: '#fff', fontSize: 15 },
  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: '#333',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  toastText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  textDark: { color: '#F0EDE8' },
  descDark: { color: '#AAA' },
});