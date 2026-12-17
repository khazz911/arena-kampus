import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './context/AuthContext';
import { MatchProvider } from './context/MatchContext';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import BerandaScreen from './screens/BerandaScreen';
import JadwalScreen from './screens/JadwalScreen';
import BracketScreen from './screens/BracketScreen';
import PanitiaScreen from './screens/PanitiaScreen';

const Tab = createBottomTabNavigator();

const ArenaDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0B0F17',
    card: '#111622',
    text: '#FFFFFF',
    border: '#232B3A',
    primary: '#D4FF00',
  },
};

function ProtectedNavigator() {
  const { session, loading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (session) {
      setAuthMode('login');
    } else if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'Arena Kampus';
    }
  }, [session]);

  if (loading) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#D4FF00" />
        <Text style={styles.splashText}>Memeriksa sesi autentikasi...</Text>
      </View>
    );
  }

  // Middleware Auth Guard: Dashboard & CRUD hanya dapat diakses jika sudah login
  if (!session) {
    return authMode === 'login' ? (
      <LoginScreen onGoRegister={() => setAuthMode('register')} />
    ) : (
      <RegisterScreen onGoLogin={() => setAuthMode('login')} />
    );
  }

  return (
    <MatchProvider>
      <NavigationContainer theme={ArenaDarkTheme}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: {
              backgroundColor: '#0B0F17',
              borderBottomColor: '#232B3A',
              borderBottomWidth: 1,
            },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: { fontWeight: '800' },
            tabBarStyle: {
              backgroundColor: '#111622',
              borderTopColor: '#232B3A',
              height: 62,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarActiveTintColor: '#D4FF00',
            tabBarInactiveTintColor: '#64748B',
            tabBarIcon: ({ focused, color, size }) => {
              let icon: React.ComponentProps<typeof Ionicons>['name'] = 'home-outline';
              if (route.name === 'Beranda') {
                icon = focused ? 'home' : 'home-outline';
              } else if (route.name === 'Jadwal') {
                icon = focused ? 'calendar' : 'calendar-outline';
              } else if (route.name === 'Bracket') {
                icon = focused ? 'git-network' : 'git-network-outline';
              } else if (route.name === 'Panitia') {
                icon = focused ? 'options' : 'options-outline';
              }
              return <Ionicons name={icon} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen
            name="Beranda"
            component={BerandaScreen}
            options={{ headerShown: false }}
          />
          <Tab.Screen
            name="Jadwal"
            component={JadwalScreen}
            options={{ title: 'Jadwal' }}
          />
          <Tab.Screen
            name="Bracket"
            component={BracketScreen}
            options={{ title: 'Bracket' }}
          />
          <Tab.Screen
            name="Panitia"
            component={PanitiaScreen}
            options={{ title: 'Panitia' }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </MatchProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <ProtectedNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#0B0F17',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  splashText: {
    color: '#94A3B8',
    fontSize: 13.5,
    fontWeight: '600',
  },
});
