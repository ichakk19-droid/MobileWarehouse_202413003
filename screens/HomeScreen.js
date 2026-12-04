
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';

export default function HomeScreen() {

  const handleNotification = () => {
    Alert.alert(
      'Notifikasi',
      'Belum ada notifikasi baru.'
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >

      {/* HEADER */}

      <View style={styles.header}>
        <View>
          <Text style={styles.smallText}>
            PT. 202413003
          </Text>

          <Text style={styles.title}>
            Dashboard
          </Text>
        </View>

        <Pressable
          style={styles.notification}
          onPress={handleNotification}
        >
          <Text style={styles.notificationIcon}>
            🔔
          </Text>
        </Pressable>
      </View>

      {/* WELCOME */}

      <View style={styles.welcomeCard}>
        <Text style={styles.welcome}>
          Halo, Siti Aisyah!
        </Text>

        <Text style={styles.welcomeDescription}>
          Selamat datang di Mobile Warehouse
          Management System PT. 202413003.
        </Text>
      </View>

      {/* STATISTIK */}

      <Text style={styles.sectionTitle}>
        Ringkasan Gudang
      </Text>

      <View style={styles.statsContainer}>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📦</Text>
          <Text style={styles.statNumber}>240</Text>
          <Text style={styles.statLabel}>Barang</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📥</Text>
          <Text style={styles.statNumber}>80</Text>
          <Text style={styles.statLabel}>
            Barang Masuk
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📤</Text>
          <Text style={styles.statNumber}>40</Text>
          <Text style={styles.statLabel}>
            Barang Keluar
          </Text>
        </View>

      </View>

      {/* MENU UTAMA */}

      <Text style={styles.sectionTitle}>
        Menu Utama
      </Text>

      <View style={styles.menuContainer}>

        <Pressable style={styles.menuCard}>
          <Text style={styles.menuIcon}>📦</Text>
          <View>
            <Text style={styles.menuTitle}>
              Data Barang
            </Text>
            <Text style={styles.menuDescription}>
              Kelola data barang gudang
            </Text>
          </View>
        </Pressable>

        <Pressable style={styles.menuCard}>
          <Text style={styles.menuIcon}>🔄</Text>
          <View>
            <Text style={styles.menuTitle}>
              Transaksi
            </Text>
            <Text style={styles.menuDescription}>
              Kelola barang masuk dan keluar
            </Text>
          </View>
        </Pressable>

        <Pressable style={styles.menuCard}>
          <Text style={styles.menuIcon}>📋</Text>
          <View>
            <Text style={styles.menuTitle}>
              Riwayat
            </Text>
            <Text style={styles.menuDescription}>
              Lihat riwayat transaksi
            </Text>
          </View>
        </Pressable>

      </View>

      {/* INFORMASI */}

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>
          Informasi
        </Text>

        <Text style={styles.infoText}>
          PT. 202413003 menggunakan aplikasi
          Mobile Warehouse Management System
          untuk mengelola data barang dan
          aktivitas gudang secara terstruktur.
        </Text>
      </View>

      <Text style={styles.footer}>
        PT. 202413003
      </Text>

      <Text style={styles.version}>
        Mobile Warehouse Management System
      </Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 55,
    marginBottom: 20,
  },

  smallText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#739BC5',
    letterSpacing: 1,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#34445C',
    marginTop: 3,
  },

  notification: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#F3B9CC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  notificationIcon: {
    fontSize: 20,
  },

  welcomeCard: {
    backgroundColor: '#A9C9E8',
    borderRadius: 18,
    padding: 22,
    marginBottom: 25,
  },

  welcome: {
    color: '#34445C',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },

  welcomeDescription: {
    color: '#34445C',
    fontSize: 13,
    lineHeight: 20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#34445C',
    marginBottom: 14,
  },

  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },

  statCard: {
    width: '31%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3B9CC',
    borderRadius: 15,
    paddingVertical: 17,
    alignItems: 'center',
  },

  statIcon: {
    fontSize: 24,
    marginBottom: 6,
  },

  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#739BC5',
  },

  statLabel: {
    fontSize: 11,
    color: '#7B8494',
    marginTop: 4,
    textAlign: 'center',
  },

  menuContainer: {
    marginBottom: 20,
  },

  menuCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6C5D2',
    borderRadius: 15,
    padding: 17,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  menuIcon: {
    fontSize: 27,
    marginRight: 15,
  },

  menuTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#34445C',
  },

  menuDescription: {
    fontSize: 12,
    color: '#7B8494',
    marginTop: 3,
  },

  infoCard: {
    backgroundColor: '#F3B9CC',
    borderRadius: 15,
    padding: 18,
    marginBottom: 25,
  },

  infoTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#553849',
    marginBottom: 8,
  },

  infoText: {
    fontSize: 13,
    color: '#553849',
    lineHeight: 20,
  },

  footer: {
    textAlign: 'center',
    color: '#739BC5',
    fontSize: 12,
    fontWeight: '700',
  },

  version: {
    textAlign: 'center',
    color: '#A0A9B2',
    fontSize: 11,
    marginTop: 5,
    marginBottom: 30,
  },

});
