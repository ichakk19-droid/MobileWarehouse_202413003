import React from 'react';
import { Text } from 'react-native';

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

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>

      <Tab.Navigator
        screenOptions={{
          headerShown: false,

          tabBarStyle: {
            height: 75,
            paddingTop: 5,
            paddingBottom: 10,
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
          component={ProfileScreen}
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
        />

      </Tab.Navigator>

    </NavigationContainer>
  );
}