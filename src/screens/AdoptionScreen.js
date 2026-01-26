import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function ShopScreen() { // or AdoptionScreen, etc.
    return (
      <View style={styles.container}>
        <Text style={styles.title}>❤️ Adopt</Text>
        <Text style={styles.subtitle}>Find your perfect companion</Text>
        <Text style={styles.comingSoon}>Coming soon!</Text>
      </View>
    );
  }