import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function StatusCircle({ icon, value, color, label }) {
  const getStatusColor = () => {
    if (value >= 70) return color;
    if (value >= 40) return '#FFA500';
    return '#FF4444';
  };

  return (
    <View style={styles.container}>
      <View style={[styles.circle, { borderColor: getStatusColor() }]}>
        <Ionicons name={icon} size={24} color={getStatusColor()} />
        <Text style={[styles.value, { color: getStatusColor() }]}>
          {value}%
        </Text>
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  circle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  value: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    fontWeight: '600',
  },
});