import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ShopScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🛍️ Shop</Text>
      <Text style={styles.subtitle}>Buy items for your cat</Text>
      <Text style={styles.comingSoon}>Coming soon!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 8,
  },
  comingSoon: {
    marginTop: 16,
    fontStyle: 'italic',
  },
});
