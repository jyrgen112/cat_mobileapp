import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SettingsModal from './SettingsModal';
import { useSettings } from '../context/SettingsContext';

export default function ScreenHeader({ backgroundColor = 'transparent' }) {
  const [settingsVisible, setSettingsVisible] = useState(false);
  const { darkMode } = useSettings();

  return (
    <>
      <View style={[styles.headerContainer, { backgroundColor }]}>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => setSettingsVisible(true)}
        >
          <Ionicons 
            name="settings-outline" 
            size={28} 
            color={darkMode ? "#FFF" : "#111"} 
          />
        </TouchableOpacity>
      </View>

      <SettingsModal 
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 100,
  },
  settingsButton: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 10,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#111',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});