import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = '@student_app_user';
const LOGIN_KEY = '@student_app_logged_in';

export default function LoginScreen({ onLogin, onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Validasi', 'Email dan password wajib diisi.');
      return;
    }

    try {
      setLoading(true);

      const storedUser = await AsyncStorage.getItem(USER_KEY);

      if (!storedUser) {
        Alert.alert('Login Gagal', 'Silakan register terlebih dahulu.');
        return;
      }

      const user = JSON.parse(storedUser);

      if (user.email.toLowerCase() !== email.trim().toLowerCase()) {
        Alert.alert('Login Gagal', 'Email tidak ditemukan.');
        return;
      }

      if (user.password !== password) {
        Alert.alert('Login Gagal', 'Password salah.');
        return;
      }

      await AsyncStorage.setItem(LOGIN_KEY, 'true');
      onLogin(user);

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Terjadi kesalahan saat login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>📦</Text>
          <Text style={styles.title}>Mobile Warehouse</Text>
          <Text style={styles.subtitle}>Management System</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Login</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan email"
            placeholderTextColor="#A0A9B2"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password</Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Masukkan password"
              placeholderTextColor="#A0A9B2"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />

            <Pressable onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showText}>
                {showPassword ? 'Sembunyikan' : 'Lihat'}
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.loginText}>
              {loading ? 'Memproses...' : 'Login'}
            </Text>
          </Pressable>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Belum punya akun?
            </Text>

            <Pressable onPress={onRegister}>
              <Text style={styles.registerLink}>Register</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>Mobile Warehouse v1.0</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logo: {
    fontSize: 60,
    marginBottom: 10,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#34445C',
  },

  subtitle: {
    fontSize: 14,
    color: '#7B8494',
    marginTop: 5,
  },

  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 22,
    borderWidth: 1.5,
    borderColor: '#F3B9CC',
  },

  formTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: '#34445C',
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#34445C',
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E6C5D2',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    color: '#34445C',
    backgroundColor: '#FFFFFF',
  },

  passwordContainer: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6C5D2',
    borderRadius: 12,
    paddingHorizontal: 15,
    backgroundColor: '#FFFFFF',
  },

  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: '#34445C',
  },

  showText: {
    color: '#739BC5',
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 8,
  },

  loginButton: {
    height: 54,
    backgroundColor: '#739BC5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
  },

  loginText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },

  registerText: {
    color: '#7B8494',
    fontSize: 13,
  },

  registerLink: {
    color: '#739BC5',
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 6,
  },

  footer: {
    textAlign: 'center',
    color: '#A0A9B2',
    fontSize: 12,
    marginTop: 25,
  },
});