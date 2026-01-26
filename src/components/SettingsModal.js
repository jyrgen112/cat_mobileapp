import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  Switch,
  ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';

export default function SettingsModal({ visible, onClose }) {
  const [volume, setVolume] = useState(0.7);
  const [music, setMusic] = useState(0.5);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('english');
  const [notifications, setNotifications] = useState(true);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color="#333" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Volume Control */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Volume</Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                value={volume}
                onValueChange={setVolume}
                minimumTrackTintColor="#FF6B9D"
                maximumTrackTintColor="#E0E0E0"
              />
              <Text style={styles.sliderValue}>{Math.round(volume * 100)}%</Text>
            </View>

            {/* Music Control */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Music</Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                value={music}
                onValueChange={setMusic}
                minimumTrackTintColor="#FF6B9D"
                maximumTrackTintColor="#E0E0E0"
              />
              <Text style={styles.sliderValue}>{Math.round(music * 100)}%</Text>
            </View>

            {/* Dark/Light Mode */}
            <View style={styles.section}>
              <View style={styles.row}>
                <Text style={styles.sectionTitle}>Dark Mode</Text>
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{ false: '#E0E0E0', true: '#FF6B9D' }}
                  thumbColor="#FFF"
                />
              </View>
            </View>

            {/* Language Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Language</Text>
              <View style={styles.languageButtons}>
                <TouchableOpacity 
                  style={[
                    styles.languageButton,
                    language === 'english' && styles.languageButtonActive
                  ]}
                  onPress={() => setLanguage('english')}
                >
                  <Text style={[
                    styles.languageText,
                    language === 'english' && styles.languageTextActive
                  ]}>English</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[
                    styles.languageButton,
                    language === 'estonian' && styles.languageButtonActive
                  ]}
                  onPress={() => setLanguage('estonian')}
                >
                  <Text style={[
                    styles.languageText,
                    language === 'estonian' && styles.languageTextActive
                  ]}>Eesti</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Notifications */}
            <View style={styles.section}>
              <View style={styles.row}>
                <Text style={styles.sectionTitle}>Notifications</Text>
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{ false: '#E0E0E0', true: '#FF6B9D' }}
                  thumbColor="#FFF"
                />
              </View>
            </View>

            {/* Bottom Buttons */}
            <View style={styles.bottomButtons}>
              <TouchableOpacity style={styles.infoButton}>
                <Ionicons name="information-circle-outline" size={24} color="#FF6B9D" />
                <Text style={styles.infoButtonText}>About</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.infoButton}>
                <Ionicons name="paw-outline" size={24} color="#FF6B9D" />
                <Text style={styles.infoButtonText}>Cat Care Guide</Text>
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxHeight: '80%',
    backgroundColor: '#FFF',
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
    color: '#333',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderValue: {
    textAlign: 'right',
    color: '#666',
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  languageButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  languageButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  languageButtonActive: {
    borderColor: '#FF6B9D',
    backgroundColor: '#FFF5F7',
  },
  languageText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  languageTextActive: {
    color: '#FF6B9D',
  },
  bottomButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  infoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FF6B9D',
    gap: 8,
  },
  infoButtonText: {
    color: '#FF6B9D',
    fontWeight: '600',
    fontSize: 14,
  },
});