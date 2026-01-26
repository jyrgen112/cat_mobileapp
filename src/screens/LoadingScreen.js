import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const catFacts = [
  "Cats spend 70% of their lives sleeping!",
  "A group of cats is called a 'clowder'",
  "Cats have over 20 vocalizations, including the purr",
  "A cat's purr vibrates at a frequency that promotes healing",
  "Cats can rotate their ears 180 degrees",
  "A cat's nose print is as unique as a human fingerprint",
  "Cats can jump up to 6 times their length!",
  "Adult cats only meow to communicate with humans",
  "Cats have a third eyelid called a 'haw'",
  "A cat's heart beats almost twice as fast as a human's"
];

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [currentFact, setCurrentFact] = useState('');
  const progressAnim = new Animated.Value(0);

  useEffect(() => {
    // Pick a random cat fact
    const randomFact = catFacts[Math.floor(Math.random() * catFacts.length)];
    setCurrentFact(randomFact);

    // Animate progress bar
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + 2;
      });
    }, 60);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 60,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  return (
    <View style={styles.container}>
      {/* Logo placeholder - you can replace this with an image */}
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>🐱</Text>
      </View>

      {/* App name */}
      <Text style={styles.appName}>Cat Shelter Care</Text>

      {/* Progress bar section */}
      <View style={styles.progressSection}>
        {/* Percentage text above bar */}
        <Text style={styles.percentageText}>{progress}%</Text>

        {/* Progress bar */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>

        {/* Cat fact below bar */}
        <Text style={styles.catFact}>{currentFact}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoText: {
    fontSize: 100,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6B9D',
    marginBottom: 100,
  },
  progressSection: {
    position: 'absolute',
    bottom: 100,
    width: '80%',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  progressBarContainer: {
    width: '100%',
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FF6B9D',
    borderRadius: 5,
  },
  catFact: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 15,
    fontStyle: 'italic',
  },
});