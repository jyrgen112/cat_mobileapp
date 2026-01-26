import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function ShopScreen() { // or AdoptionScreen, etc.
return (
      <View style={styles.container}>
        <Text style={styles.title}>💝 Donate</Text>
        <Text style={styles.subtitle}>Support our shelter</Text>
        <View style={styles.donationGrid}>
          {[1, 3, 5, 10, 20, 50].map(amount => (
            <View key={amount} style={styles.donationCard}>
              <Text style={styles.donationAmount}>€{amount}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#FFF5F7',
      padding: 20,
      paddingTop: 60,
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
    comingSoon: {
      fontSize: 18,
      color: '#999',
      textAlign: 'center',
      marginTop: 50,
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
    donationGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginTop: 20,
    },
    donationCard: {
      width: '48%',
      backgroundColor: '#FF6B9D',
      padding: 30,
      borderRadius: 15,
      alignItems: 'center',
      marginBottom: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 5,
    },
    donationAmount: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#FFF',
    },
  });