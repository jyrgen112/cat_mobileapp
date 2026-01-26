import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function ShopScreen() { // or AdoptionScreen, etc.
    return (
      <ScrollView style={styles.container}>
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
      </ScrollView>
    );
  }