import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SettingsProvider, useSettings } from './src/context/SettingsContext';
import LoadingScreen from './src/screens/LoadingScreen';
import MainScreen from './src/screens/MainScreen';
import ShopScreen from './src/screens/ShopScreen';
import CatsScreen from './src/screens/CatsScreen';   // ← CHANGED
import GamesScreen from './src/screens/GamesScreen';
import DonationScreen from './src/screens/DonationScreen';

const Tab = createBottomTabNavigator();

function AppNavigator() {
  const { darkMode, getText, gameActive } = useSettings();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Shop') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'Cats') {                    // ← CHANGED
            iconName = focused ? 'paw' : 'paw-outline';          // ← CHANGED
          } else if (route.name === 'Games') {
            iconName = focused ? 'game-controller' : 'game-controller-outline';
          } else if (route.name === 'Donate') {
            iconName = focused ? 'gift' : 'gift-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FF6B9D',
        tabBarInactiveTintColor: darkMode ? '#AAAAAA' : 'gray',
        headerShown: false,
        tabBarStyle: gameActive ? { display: 'none' } : {
          paddingBottom: 10,
          height: 70,
          backgroundColor: darkMode ? '#2C2C2C' : '#FFFFFF',
          borderTopColor: darkMode ? '#444444' : '#E0E0E0',
          marginBottom: 20,
          marginHorizontal: 20,
          borderRadius: 20,
          position: 'absolute',
          bottom: 15,
          left: 0,
          right: 0,
          elevation: 5,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={MainScreen}
        options={{ tabBarLabel: getText('Home', 'Kodu') }}
      />
      <Tab.Screen
        name="Shop"
        component={ShopScreen}
        options={{ tabBarLabel: getText('Shop', 'Pood') }}
      />
      <Tab.Screen
        name="Cats"                                              
        component={CatsScreen}                                   // ← CHANGED
        options={{ tabBarLabel: getText('Cats', 'Kassid') }}     // ← CHANGED
      />
      <Tab.Screen
        name="Games"
        component={GamesScreen}
        options={{ tabBarLabel: getText('Games', 'Mängud') }}
      />
      <Tab.Screen
        name="Donate"
        component={DonationScreen}
        options={{ tabBarLabel: getText('Donate', 'Anneta') }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 3000);
  }, []);

  if (isLoading) {
    return (
      <SettingsProvider>
        <LoadingScreen />
      </SettingsProvider>
    );
  }

  return (
    <SettingsProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </SettingsProvider>
  );
}