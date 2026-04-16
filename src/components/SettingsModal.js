import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Switch,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useSettings } from '../context/SettingsContext';

export default function SettingsModal({ visible, onClose }) {
  const {
    volume, setVolume,
    music, setMusic,
    darkMode, setDarkMode,
    language, setLanguage,
    notifications, setNotifications,
  } = useSettings();

  const [currentPage, setCurrentPage] = useState('main'); // 'main', 'about', 'catcare'

  const handleClose = () => {
    setCurrentPage('main');
    onClose();
  };

  useEffect(() => {
    if (!visible) {
      setCurrentPage('main');
    }
  }, [visible]);

  const getText = (english, estonian) => {
    return language === 'estonian' ? estonian : english;
  };

  const bg = darkMode ? '#2C2C2C' : '#FFFFFF';
  const textColor = darkMode ? '#FFFFFF' : '#333333';
  const subTextColor = darkMode ? '#AAAAAA' : '#666666';
  const borderColor = darkMode ? '#555555' : '#E0E0E0';

  if (!visible) return null;

  // ─── ABOUT PAGE ───────────────────────────────────────────
  if (currentPage === 'about') {
    return (
      <Modal visible transparent animationType="fade" onRequestClose={handleClose}>
        <View style={styles.overlay}>
          <View style={[styles.modalContent, { backgroundColor: bg }]}>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => setCurrentPage('main')}>
                <Ionicons name="arrow-back" size={28} color={textColor} />
              </TouchableOpacity>
              <Text style={[styles.title, { color: textColor }]}>
                {getText('About', 'Info')}
              </Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={28} color={textColor} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <Text style={[styles.aboutText, { color: textColor }]}>
                {getText(
                  '🐱 Cat Shelter Care\n\nVersion 0.1\n\nThis app helps shelter cats find loving homes while teaching responsible pet care.\n\nDeveloped by: [Your Name]\n\nIn partnership with: [Shelter Name]\n\n© 2025 All rights reserved.',
                  '🐱 Varjupaiga Kasside Hooldus\n\nVersioon 1.0\n\nSee rakendus aitab varjupaiga kassidel leida armastavaid kodusid.\n\nArendaja: [Sinu Nimi]\n\nKoostöös: [Varjupaiga Nimi]\n\n© 2025 Kõik õigused kaitstud.'
                )}
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }

  // ─── CAT CARE PAGE ────────────────────────────────────────
  if (currentPage === 'catcare') {
    return (
      <Modal visible transparent animationType="fade" onRequestClose={handleClose}>
        <View style={styles.overlay}>
          <View style={[styles.modalContent, { backgroundColor: bg }]}>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => setCurrentPage('main')}>
                <Ionicons name="arrow-back" size={28} color={textColor} />
              </TouchableOpacity>
              <Text style={[styles.title, { color: textColor }]}>
                {getText('Cat Care', 'Kassi Hooldus')}
              </Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={28} color={textColor} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <Text style={[styles.guideTitle, { color: textColor }]}>
                {getText('🍽️ Feeding', '🍽️ Toitmine')}
              </Text>
              <Text style={[styles.guideText, { color: subTextColor }]}>
                {getText(
                  'Feed your cat 2-3 times daily. Always provide fresh water. Avoid chocolate, onions, and garlic.',
                  'Toida oma kassi 2-3 korda päevas. Anna alati värsket vett. Väldi šokolaadi, sibulat ja küüslauku.'
                )}
              </Text>

              <Text style={[styles.guideTitle, { color: textColor }]}>
                {getText('🧼 Grooming', '🧼 Hooldus')}
              </Text>
              <Text style={[styles.guideText, { color: subTextColor }]}>
                {getText(
                  'Brush your cat regularly. Trim nails every 2-3 weeks. Clean litter box daily.',
                  'Harja oma kassi regulaarselt. Lõika küüned iga 2-3 nädala järel. Puhasta liivakast iga päev.'
                )}
              </Text>

              <Text style={[styles.guideTitle, { color: textColor }]}>
                {getText('🏥 Health', '🏥 Tervis')}
              </Text>
              <Text style={[styles.guideText, { color: subTextColor }]}>
                {getText(
                  'Schedule annual vet checkups. Keep vaccinations up to date. Watch for signs of illness.',
                  'Broneeri iga-aastased veterinaarikontrollid. Hoia vaktsiinid ajakohasena.'
                )}
              </Text>

              <Text style={[styles.guideTitle, { color: textColor }]}>
                {getText('🎾 Play', '🎾 Mäng')}
              </Text>
              <Text style={[styles.guideText, { color: subTextColor }]}>
                {getText(
                  'Play with your cat at least 15 minutes daily. Provide toys and scratching posts.',
                  'Mängi oma kassiga vähemalt 15 minutit päevas. Anna mänguasju ja kriimustusposti.'
                )}
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }

  // ─── MAIN SETTINGS PAGE ───────────────────────────────────
  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContent, { backgroundColor: bg }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: textColor }]}>
              {getText('Settings', 'Seaded')}
            </Text>
            <TouchableOpacity onPress={handleClose}>
              <Ionicons name="close" size={28} color={textColor} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Volume */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>
                {getText('Volume', 'Helitugevus')}: {Math.round(volume * 100)}%
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                value={volume}
                onValueChange={val => setVolume(val)}
                minimumTrackTintColor="#FF6B9D"
                maximumTrackTintColor={borderColor}
              />
            </View>

            {/* Music */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>
                {getText('Music', 'Muusika')}: {Math.round(music * 100)}%
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                value={music}
                onValueChange={val => setMusic(val)}
                minimumTrackTintColor="#FF6B9D"
                maximumTrackTintColor={borderColor}
              />
            </View>

            {/* Dark Mode */}
            <View style={[styles.section, styles.row]}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>
                {getText('Dark Mode', 'Tume Režiim')}
              </Text>
              <Switch
                value={darkMode}
                onValueChange={val => setDarkMode(val)}
                trackColor={{ false: '#E0E0E0', true: '#FF6B9D' }}
                thumbColor="#FFF"
              />
            </View>

            {/* Language */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>
                {getText('Language', 'Keel')}
              </Text>
              <View style={styles.langRow}>
                <TouchableOpacity
                  style={[
                    styles.langBtn,
                    { borderColor: language === 'english' ? '#FF6B9D' : borderColor },
                    language === 'english' && styles.langBtnActive,
                  ]}
                  onPress={() => setLanguage('english')}
                >
                  <Text style={[
                    styles.langText,
                    { color: language === 'english' ? '#FF6B9D' : subTextColor }
                  ]}>
                    🇬🇧 English
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.langBtn,
                    { borderColor: language === 'estonian' ? '#FF6B9D' : borderColor },
                    language === 'estonian' && styles.langBtnActive,
                  ]}
                  onPress={() => setLanguage('estonian')}
                >
                  <Text style={[
                    styles.langText,
                    { color: language === 'estonian' ? '#FF6B9D' : subTextColor }
                  ]}>
                    🇪🇪 Eesti
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Notifications */}
            <View style={[styles.section, styles.row]}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>
                {getText('Notifications', 'Teavitused')}
              </Text>
              <Switch
                value={notifications}
                onValueChange={val => setNotifications(val)}
                trackColor={{ false: '#E0E0E0', true: '#FF6B9D' }}
                thumbColor="#FFF"
              />
            </View>

            {/* Bottom Buttons */}
            <View style={styles.bottomButtons}>
              <TouchableOpacity
                style={[styles.infoBtn, { borderColor: '#FF6B9D' }]}
                onPress={() => setCurrentPage('about')}
              >
                <Ionicons name="information-circle-outline" size={22} color="#FF6B9D" />
                <Text style={styles.infoBtnText}>
                  {getText('About', 'Info')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.infoBtn, { borderColor: '#FF6B9D' }]}
                onPress={() => setCurrentPage('catcare')}
              >
                <Ionicons name="paw-outline" size={22} color="#FF6B9D" />
                <Text style={styles.infoBtnText}>
                  {getText('Cat Care', 'Kassi Hooldus')}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxHeight: '80%',
    borderRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  langRow: {
    flexDirection: 'row',
    gap: 10,
  },
  langBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  langBtnActive: {
    backgroundColor: '#FFF5F7',
  },
  langText: {
    fontSize: 14,
    fontWeight: '600',
  },
  bottomButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
    marginBottom: 10,
  },
  infoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    gap: 6,
  },
  infoBtnText: {
    color: '#FF6B9D',
    fontWeight: '600',
    fontSize: 14,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 24,
    marginBottom: 20,
  },
  guideTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 8,
  },
  guideText: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 10,
  },
});