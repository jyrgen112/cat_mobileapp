import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SettingsModal from '../components/SettingsModal';

export default function GamesScreen() {
  const [settingsVisible, setSettingsVisible] = useState(false);

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity 
        style={styles.settingsButton}
        onPress={() => setSettingsVisible(true)}
      >
        <Ionicons name="settings-outline" size={28} color="#111" />
      </TouchableOpacity>

      <Text style={styles.title}>🎮 Games</Text>
      <Text style={styles.subtitle}>Play with your cat</Text>
      
      <View style={styles.gameGrid}>
        <View style={styles.gameCard}>
          <Text style={styles.gameEmoji}>🐭</Text>
          <Text style={styles.gameTitle}>Tap the Mice</Text>
        </View>
        <View style={styles.gameCard}>
          <Text style={styles.gameEmoji}>🧶</Text>
          <Text style={styles.gameTitle}>Catch Toys</Text>
        </View>
        <View style={styles.gameCard}>
          <Text style={styles.gameEmoji}>🎴</Text>
          <Text style={styles.gameTitle}>Memory</Text>
        </View>
        <View style={styles.gameCard}>
          <Text style={styles.gameEmoji}>🌀</Text>
          <Text style={styles.gameTitle}>Maze</Text>
        </View>
        <View style={styles.gameCard}>
          <Text style={styles.gameEmoji}>😺</Text>
          <Text style={styles.gameTitle}>Guess Mood</Text>
        </View>
        <View style={styles.gameCard}>
          <Text style={styles.gameEmoji}>🐱</Text>
          <Text style={styles.gameTitle}>Match Cats</Text>
        </View>
      </View>

      <SettingsModal 
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F7',
    padding: 20,
    paddingTop: 60,
  },
  settingsButton: {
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
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  gameCard: {
    width: '48%',
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  gameEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  gameTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
});