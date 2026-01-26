import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SettingsModal from '../components/SettingsModal';
import StatusCircle from '../components/StatusCircle';

export default function MainScreen() {
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [catStats, setCatStats] = useState({
    hunger: 75,
    cleanliness: 60,
    happiness: 85,
  });

  const feedCat = () => {
    setCatStats(prev => ({
      ...prev,
      hunger: Math.min(100, prev.hunger + 15),
      happiness: Math.min(100, prev.happiness + 5),
    }));
  };

  const cleanCat = () => {
    setCatStats(prev => ({
      ...prev,
      cleanliness: Math.min(100, prev.cleanliness + 20),
      happiness: Math.min(100, prev.happiness + 10),
    }));
  };

  const playCat = () => {
    setCatStats(prev => ({
      ...prev,
      happiness: Math.min(100, prev.happiness + 15),
      hunger: Math.max(0, prev.hunger - 5),
    }));
  };

  return (
    <View style={styles.container}>
      {/* Settings button */}
      <TouchableOpacity 
        style={styles.settingsButton}
        onPress={() => setSettingsVisible(true)}
      >
        <Ionicons name="settings-outline" size={28} color="#333" />
      </TouchableOpacity>

      {/* Status circles */}
      <View style={styles.statusContainer}>
        <StatusCircle 
          icon="fast-food" 
          value={catStats.hunger} 
          color="#FF6B9D"
          label="Hunger"
        />
        <StatusCircle 
          icon="water" 
          value={catStats.cleanliness} 
          color="#4ECDC4"
          label="Clean"
        />
        <StatusCircle 
          icon="happy" 
          value={catStats.happiness} 
          color="#FFD93D"
          label="Happy"
        />
      </View>

      {/* Cat display area */}
      <View style={styles.catContainer}>
        <Text style={styles.catEmoji}>🐱</Text>
        <Text style={styles.catName}>Whiskers</Text>
      </View>

      {/* Action buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={feedCat}>
          <Ionicons name="restaurant" size={30} color="#FFF" />
          <Text style={styles.actionText}>Feed</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={cleanCat}>
          <Ionicons name="sparkles" size={30} color="#FFF" />
          <Text style={styles.actionText}>Clean</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={playCat}>
          <Ionicons name="football" size={30} color="#FFF" />
          <Text style={styles.actionText}>Play</Text>
        </TouchableOpacity>
      </View>

      {/* Settings Modal */}
      <SettingsModal 
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F7',
  },
  settingsButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginTop: 100,
  },
  catContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catEmoji: {
    fontSize: 120,
  },
  catName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 30,
    paddingBottom: 100,
  },
  actionButton: {
    backgroundColor: '#FF6B9D',
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  actionText: {
    color: '#FFF',
    fontSize: 12,
    marginTop: 5,
    fontWeight: '600',
  },
});