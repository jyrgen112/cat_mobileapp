import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import screens (we'll create these next)
import LoadingScreen from './src/screens/LoadingScreen';
import MainScreen from './src/screens/MainScreen';
import ShopScreen from './src/screens/ShopScreen';
import AdoptionScreen from './src/screens/AdoptionScreen';
import GamesScreen from './src/screens/GamesScreen';
import DonationScreen from './src/screens/DonationScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time
    setTimeout(() => {
      setIsLoading(false);
    }, 3000);
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Shop') {
              iconName = focused ? 'cart' : 'cart-outline';
            } else if (route.name === 'Adopt') {
              iconName = focused ? 'heart' : 'heart-outline';
            } else if (route.name === 'Games') {
              iconName = focused ? 'game-controller' : 'game-controller-outline';
            } else if (route.name === 'Donate') {
              iconName = focused ? 'gift' : 'gift-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#FF6B9D',
          tabBarInactiveTintColor: 'gray',
          headerShown: false,
        })}
      >
        <Tab.Screen name="Home" component={MainScreen} />
        <Tab.Screen name="Shop" component={ShopScreen} />
        <Tab.Screen name="Adopt" component={AdoptionScreen} />
        <Tab.Screen name="Games" component={GamesScreen} />
        <Tab.Screen name="Donate" component={DonationScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}