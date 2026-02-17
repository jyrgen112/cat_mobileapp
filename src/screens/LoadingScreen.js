import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const catFacts = [
  "Cats spend 70% of their lives sleeping!",
  "A group of cats is called a 'clowder'",
  "Cats have over 20 vocalizations, including the purr",
];

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [currentFact, setCurrentFact] = useState(catFacts[0]);

  useEffect(() => {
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

  return (
    <View style={styles.container}>
      <Text style={styles.logoText}>🐱</Text>
      <Text style={styles.appName}>Cat Shelter Care</Text>
      <View style={styles.progressSection}>
        <Text style={styles.percentageText}>{progress}%</Text>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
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