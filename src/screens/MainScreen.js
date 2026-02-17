import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SettingsModal from '../components/SettingsModal';

export default function MainScreen() {
  const insets = useSafeAreaInsets();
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
    console.log('Fed the cat!');
  };

  const giveWater = () => {
    setCatStats(prev => ({
      ...prev,
      cleanliness: Math.min(100, prev.cleanliness + 10),
      happiness: Math.min(100, prev.happiness + 5),
    }));
    console.log('Gave water!');
  };

  const useBed = () => {
    setCatStats(prev => ({
      ...prev,
      happiness: Math.min(100, prev.happiness + 15),
    }));
    console.log('Cat is resting!');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top bar */}
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <View style={styles.leftTop}>
            <View style={styles.weatherCard}>
              <Ionicons name="partly-sunny-outline" size={42} color="#111" />
            </View>
          </View>

          <View style={styles.rightTop}>
            <TouchableOpacity onPress={() => setSettingsVisible(true)}>
              <Ionicons name="settings-outline" size={30} color="#111" />
            </TouchableOpacity>
            
            {/* Clock - Image placeholder */}
            <TouchableOpacity style={styles.clockContainer}>
              {/* Uncomment when you have the clock image:
              <Image
                source={require('../../assets/clock.png')}
                style={styles.clockImage}
                resizeMode="contain"
              />
              */}
              {/* Temporary placeholder - DELETE THIS when you add your image */}
              <View style={styles.imagePlaceholder}>
                <Ionicons name="time" size={32} color="#666" />
                <Text style={styles.placeholderText}>Clock</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Status icon circles (needs) */}
        <View style={styles.statusRow}>
          <View style={styles.statusBubble}>
            <Ionicons name="paw-outline" size={26} color="#111" />
          </View>
          <View style={styles.statusBubble}>
            <Ionicons name="restaurant-outline" size={26} color="#111" />
          </View>
          <View style={styles.statusBubble}>
            <Ionicons name="water-outline" size={26} color="#111" />
          </View>
        </View>

        {/* Interactive Objects */}
        
        {/* Fridge - Top Left */}
        <TouchableOpacity style={styles.fridgeContainer} onPress={feedCat}>
          {/* Uncomment when you have the fridge image:
          <Image
            source={require('../../assets/fridge.png')}
            style={styles.fridgeImage}
            resizeMode="contain"
          />
          */}
          {/* Temporary placeholder - DELETE THIS when you add your image */}
          <View style={[styles.imagePlaceholder, styles.fridgePlaceholder]}>
            <Ionicons name="fast-food" size={40} color="#666" />
            <Text style={styles.placeholderText}>Fridge</Text>
          </View>
        </TouchableOpacity>

        {/* Water Bowl - Bottom Left */}
        <TouchableOpacity style={styles.waterBowlContainer} onPress={giveWater}>
          {/* Uncomment when you have the water bowl image:
          <Image
            source={require('../../assets/water_bowl.png')}
            style={styles.waterBowlImage}
            resizeMode="contain"
          />
          */}
          {/* Temporary placeholder - DELETE THIS when you add your image */}
          <View style={[styles.imagePlaceholder, styles.waterBowlPlaceholder]}>
            <Ionicons name="water" size={36} color="#666" />
            <Text style={styles.placeholderText}>Water</Text>
          </View>
        </TouchableOpacity>

        {/* Cat Bed - Bottom Right */}
        <TouchableOpacity style={styles.catBedContainer} onPress={useBed}>
          {/* Uncomment when you have the cat bed image:
          <Image
            source={require('../../assets/cat_bed.png')}
            style={styles.catBedImage}
            resizeMode="contain"
          />
          */}
          {/* Temporary placeholder - DELETE THIS when you add your image */}
          <View style={[styles.imagePlaceholder, styles.catBedPlaceholder]}>
            <Ionicons name="bed" size={36} color="#666" />
            <Text style={styles.placeholderText}>Bed</Text>
          </View>
        </TouchableOpacity>

        {/* Main cat */}
        <View style={styles.catArea}>
          <Image
            source={require('../../assets/cat.png')}
            style={styles.catImage}
            resizeMode="contain"
          />
        </View>

        {/* Floor bar */}
        <View style={styles.floor} />

        {/* Settings Modal */}
        <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#B8A06F', // Changed to a lighter, warmer brown
  },
  container: {
    flex: 1,
    backgroundColor: '#B8A06F', // Changed to a lighter, warmer brown
    position: 'relative',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  leftTop: {
    justifyContent: 'flex-start',
  },
  rightTop: {
    alignItems: 'flex-end',
    gap: 12,
  },
  weatherCard: {
    alignSelf: 'flex-start',
    marginLeft: 24,
    width: 90,
    height: 120,
    borderWidth: 2,
    borderColor: '#111',
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clockContainer: {
    marginTop: 8,
  },
  clockImage: {
    width: 70,
    height: 70,
  },
  
  // Interactive Objects
  fridgeContainer: {
    position: 'absolute',
    top: 200,
    left: 20,
    zIndex: 5,
  },
  fridgeImage: {
    width: 100,
    height: 120,
  },
  fridgePlaceholder: {
    width: 100,
    height: 120,
  },
  
  waterBowlContainer: {
    position: 'absolute',
    bottom: 140,
    left: 30,
    zIndex: 5,
  },
  waterBowlImage: {
    width: 70,
    height: 50,
  },
  waterBowlPlaceholder: {
    width: 70,
    height: 50,
  },
  
  catBedContainer: {
    position: 'absolute',
    bottom: 140,
    right: 30,
    zIndex: 5,
  },
  catBedImage: {
    width: 90,
    height: 70,
  },
  catBedPlaceholder: {
    width: 90,
    height: 70,
  },

  // Placeholder styling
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
  placeholderText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  
  statusRow: {
    marginTop: 24,
    flexDirection: 'row',
    gap: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    borderColor: '#33CC33',
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  catArea: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 120,
    zIndex: 1,
  },
  catImage: {
    width: 260,
    height: 260,
  },
  floor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
    backgroundColor: 'rgba(5,5,5,0.58)',
    zIndex: 0,
  },
});