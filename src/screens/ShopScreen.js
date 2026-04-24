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
    id: 'cheap_kibble',
    icon: 'fast-food-outline',
    iconColor: '#8B7355',
    nameEn: 'Cheap Kibble',
    nameEt: 'Odav kuivtoit',
    descEn: 'Basic dry food. Better than nothing!',
    descEt: 'Tavaline kuivtoit. Parem kui mitte midagi!',
    price: 20,
    hungerRestore: 5,
    waterRestore: 0,
    happinessRestore: 0,
    type: 'consumable',
  },
  {
    id: 'standard_food',
    icon: 'nutrition-outline',
    iconColor: '#D4A574',
    nameEn: 'Standard Food',
    nameEt: 'Tavaline toit',
    descEn: 'Regular wet food. Fills hunger decently.',
    descEt: 'Tavaline märgtoit. Täidab kõhu korralikult.',
    price: 40,
    hungerRestore: 10,
    waterRestore: 0,
    happinessRestore: 0,
    type: 'consumable',
  },
  {
    id: 'premium_food',
    icon: 'star',
    iconColor: '#FFD700',
    nameEn: 'Premium Food',
    nameEt: 'Premium toit',
    descEn: 'High quality food with happiness boost!',
    descEt: 'Kõrge kvaliteediga toit õnneboostiga!',
    price: 75,
    hungerRestore: 15,
    waterRestore: 0,
    happinessRestore: 5,
    type: 'consumable',
  },
  {
    id: 'gourmet_meal',
    icon: 'restaurant',
    iconColor: '#C2185B',
    nameEn: 'Gourmet Meal',
    nameEt: 'Gurmeetoit',
    descEn: 'Luxury meal that cats dream about!',
    descEt: 'Luksustoit, millest kassid unistavad!',
    price: 120,
    hungerRestore: 20,
    waterRestore: 0,
    happinessRestore: 10,
    type: 'consumable',
  },
  {
    id: 'tasty_treats',
    icon: 'fish-outline',
    iconColor: '#FF6B35',
    nameEn: 'Tasty Treats',
    nameEt: 'Maitsvad maiused',
    descEn: 'Delicious snacks! Big happiness boost!',
    descEt: 'Maitsvad suupisted! Suur õnneboost!',
    price: 60,
    hungerRestore: 5,
    waterRestore: 0,
    happinessRestore: 20,
    type: 'consumable',
  },
  {
    id: 'water',
    icon: 'water',
    iconColor: '#4FC3F7',
    nameEn: 'Water Refill',
    nameEt: 'Vee täide',
    descEn: 'Fresh water to keep hydrated.',
    descEt: 'Värske vesi hüdreeritud püsimiseks.',
    price: 15,
    hungerRestore: 0,
    waterRestore: 40,
    happinessRestore: 5,
    type: 'consumable',
  },
];

const UPGRADE_ITEMS = [
  {
    id: 'feather_toy',
    icon: 'color-wand-outline',
    iconColor: '#9C27B0',
    nameEn: 'Feather Toy',
    nameEt: 'Sulest mänguasi',
    descEn: 'Slows happiness decay by 15%',
    descEt: 'Aeglustab õnne vähenemist 15%',
    price: 150,
    effect: 'happiness_decay_15',
    type: 'upgrade',
  },
  {
    id: 'laser_pointer',
    icon: 'flashlight-outline',
    iconColor: '#F44336',
    nameEn: 'Laser Pointer',
    nameEt: 'Laserkursor',
    descEn: 'Slows happiness decay by 25%',
    descEt: 'Aeglustab õnne vähenemist 25%',
    price: 200,
    effect: 'happiness_decay_25',
    type: 'upgrade',
  },
  {
    id: 'premium_bowl',
    icon: 'wine-outline',
    iconColor: '#2196F3',
    nameEn: 'Premium Water Bowl',
    nameEt: 'Premium veekauss',
    descEn: 'Slows water decay by 20%',
    descEt: 'Aeglustab vee vähenemist 20%',
    price: 250,
    effect: 'water_decay_20',
    type: 'upgrade',
  },
  {
    id: 'luxury_bed',
    icon: 'bed-outline',
    iconColor: '#FF9800',
    nameEn: 'Luxury Cat Bed',
    nameEt: 'Luksuslik kassivoodialso',
    descEn: 'Slows ALL stat decay by 20%!',
    descEt: 'Aeglustab KÕIKI näitajaid 20%!',
    price: 400,
    effect: 'all_decay_20',
    type: 'upgrade',
  },
  {
    id: 'scratching_post',
    icon: 'grid-outline',
    iconColor: '#795548',
    nameEn: 'Scratching Post',
    nameEt: 'Kratsimispost',
    descEn: '+10 maximum happiness boost!',
    descEt: '+10 maksimaalse õnne boost!',
    price: 300,
    effect: 'max_happiness_10',
    type: 'upgrade',
  },
];

const POWERUP_ITEMS = [
  {
    id: 'catnip',
    icon: 'leaf-outline',
    iconColor: '#4CAF50',
    nameEn: 'Catnip Bundle',
    nameEt: 'Kassimündi kimp',
    descEn: 'Instant +40 happiness! One-time use.',
    descEt: 'Kohe +40 õnne! Ühekordseks kasutamiseks.',
    price: 100,
    happinessRestore: 40,
    type: 'powerup',
  },
];

// ─── Item Card ────────────────────────────────────────────────────────────────
function ShopItemCard({ item, coins, inventory, upgrades, onBuy, getText, darkMode }) {
  const canAfford = coins >= item.price;
  const owned = inventory[item.id] ?? 0;
  const isUpgradeOwned = upgrades?.includes(item.id);
  const name = getText(item.nameEn, item.nameEt);
  const desc = getText(item.descEn, item.descEt);

  return (
    <View style={[styles.card, darkMode && styles.cardDark]}>
      <View style={[styles.iconCircle, { backgroundColor: `${item.iconColor}20` }]}>
        <Ionicons name={item.icon} size={36} color={item.iconColor} />
      </View>

      {item.type === 'consumable' && owned > 0 && (
        <View style={styles.ownedBadge}>
          <Text style={styles.ownedBadgeText}>x{owned}</Text>
        </View>
      )}

      {item.type === 'upgrade' && isUpgradeOwned && (
        <View style={[styles.ownedBadge, { backgroundColor: '#4CAF50' }]}>
          <Text style={styles.ownedBadgeText}>✓</Text>
        </View>
      )}

      <Text style={[styles.cardName, darkMode && styles.textDark]} numberOfLines={2}>
        {name}
      </Text>
      <Text style={[styles.cardDesc, darkMode && styles.descDark]} numberOfLines={3}>
        {desc}
      </Text>

      <View style={styles.cardBottom}>
        <View style={styles.priceTag}>
          <Text style={styles.coinIcon}>🪙</Text>
          <Text style={styles.priceText}>{item.price}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.buyButton,
            (!canAfford || isUpgradeOwned) && styles.buyButtonDisabled
          ]}
          onPress={() => onBuy(item)}
          disabled={!canAfford || isUpgradeOwned}
        >
          <Text style={styles.buyButtonText}>
            {isUpgradeOwned ? getText('Owned', 'Omatud') : getText('Buy', 'Osta')}
          </Text>
        </TouchableOpacity>
      </View>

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
          <View style={[styles.confirmIconCircle, { backgroundColor: `${item.iconColor}20` }]}>
            <Ionicons name={item.icon} size={48} color={item.iconColor} />
          </View>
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
    inventory, addToInventory,
    upgrades, addUpgrade,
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
      if (selectedItem.type === 'consumable' || selectedItem.type === 'powerup') {
        addToInventory(selectedItem.id, 1);
      } else if (selectedItem.type === 'upgrade') {
        addUpgrade(selectedItem.id);
      }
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Food Section ── */}
        <Text style={[styles.sectionLabel, darkMode && styles.textDark]}>
          {getText('🍽️ Food & Water', '🍽️ Toit ja vesi')}
        </Text>
        <View style={styles.grid}>
          {FOOD_ITEMS.map((item) => (
            <ShopItemCard
              key={item.id}
              item={item}
              coins={coins}
              inventory={inventory}
              upgrades={upgrades}
              onBuy={handleBuyPress}
              getText={getText}
              darkMode={darkMode}
            />
          ))}
        </View>

        {/* ── Upgrades Section ── */}
        <Text style={[styles.sectionLabel, darkMode && styles.textDark]}>
          {getText('⚡ Permanent Upgrades', '⚡ Püsivad täiendused')}
        </Text>
        <View style={styles.grid}>
          {UPGRADE_ITEMS.map((item) => (
            <ShopItemCard
              key={item.id}
              item={item}
              coins={coins}
              inventory={inventory}
              upgrades={upgrades}
              onBuy={handleBuyPress}
              getText={getText}
              darkMode={darkMode}
            />
          ))}
        </View>

        {/* ── Power-ups Section ── */}
        <Text style={[styles.sectionLabel, darkMode && styles.textDark]}>
          {getText('💥 Power-ups', '💥 Võimendajad')}
        </Text>
        <View style={styles.grid}>
          {POWERUP_ITEMS.map((item) => (
            <ShopItemCard
              key={item.id}
              item={item}
              coins={coins}
              inventory={inventory}
              upgrades={upgrades}
              onBuy={handleBuyPress}
              getText={getText}
              darkMode={darkMode}
            />
          ))}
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
  scrollContent: {
    paddingBottom: 100,
  },
  sectionLabel: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#555', 
    paddingHorizontal: 20, 
    marginBottom: 10,
    marginTop: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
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
    minHeight: 180,
  },
  cardDark: { backgroundColor: CARD_DARK },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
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
  cardDesc: { 
    fontSize: 11, 
    color: '#888', 
    textAlign: 'center', 
    marginBottom: 10, 
    lineHeight: 15,
    flex: 1,
  },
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBox: { backgroundColor: '#fff', borderRadius: 24, padding: 28, width: '80%', alignItems: 'center' },
  confirmBoxDark: { backgroundColor: '#3A3530' },
  confirmIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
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