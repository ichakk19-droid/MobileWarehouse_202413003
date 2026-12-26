
import React, { useState, useEffect } from 'react';
import { Text, View, ActivityIndicator } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import HomeScreen from './screens/HomeScreen';
import ProductScreen from './screens/ProductScreen';
import TransactionScreen from './screens/TransactionScreen';
import ProfileScreen from './screens/ProfileScreen';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';

const Tab = createBottomTabNavigator();

const LOGIN_KEY = '@student_app_logged_in';

export default function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  // Memeriksa status login ketika aplikasi dibuka
  useEffect(() => {
    checkLogin();
  }, []);

  const checkLogin = async () => {
    try {
      const status = await AsyncStorage.getItem(LOGIN_KEY);

      if (status === 'true') {
        setIsLoggedIn(true);
      }
    } catch (error) {
      console.log('Gagal memeriksa login:', error);
    } finally {
      setIsChecking(false);
    }
  };

  // Logout tanpa menghapus data barang dan transaksi
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem(LOGIN_KEY);
      setIsLoggedIn(false);
    } catch (error) {
      console.log('Gagal logout:', error);
    }
  };

  // Tampilan saat memeriksa status login
  if (isChecking) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFF5F8',
      }}>
        <ActivityIndicator size="large" color="#739BC5" />
      </View>
    );
  }

  // Halaman Register
  if (showRegister) {
    return (
      <RegisterScreen
        onRegisterSuccess={() => setShowRegister(false)}
        onBackToLogin={() => setShowRegister(false)}
      />
    );
  }

  // Halaman Login
  if (!isLoggedIn) {
    return (
      <LoginScreen
        onLogin={() => setIsLoggedIn(true)}
        onRegister={() => setShowRegister(true)}
      />
    );
  }

  // Halaman utama dengan Bottom Tab Navigator
  return (
    <NavigationContainer>

      <Tab.Navigator
        screenOptions={{
          headerShown: false,

          tabBarStyle: {
            paddingTop: 5,
            backgroundColor: '#FFFFFF',
            borderTopColor: '#F3B9CC',
          },

          tabBarActiveTintColor: '#739BC5',
          tabBarInactiveTintColor: '#D6A9BB',

          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '700',
          },
        }}
      >

        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ focused }) => (
              <Text style={{
                fontSize: 23,
                opacity: focused ? 1 : 0.7,
              }}>
                🏠
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="Barang"
          component={ProductScreen}
          options={{
            tabBarLabel: 'Barang',
            tabBarIcon: ({ focused }) => (
              <Text style={{
                fontSize: 23,
                opacity: focused ? 1 : 0.7,
              }}>
                📦
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="Transaksi"
          component={TransactionScreen}
          options={{
            tabBarLabel: 'Transaksi',
            tabBarIcon: ({ focused }) => (
              <Text style={{
                fontSize: 23,
                opacity: focused ? 1 : 0.7,
              }}>
                🔄
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="Profil"
          options={{
            tabBarLabel: 'Profil',
            tabBarIcon: ({ focused }) => (
              <Text style={{
                fontSize: 23,
                opacity: focused ? 1 : 0.7,
              }}>
                👤
              </Text>
            ),
          }}
        >
          {() => (
            <ProfileScreen onLogout={handleLogout} />
          )}
        </Tab.Screen>

      </Tab.Navigator>

    </NavigationContainer>
  );
}
