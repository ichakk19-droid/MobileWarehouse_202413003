
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

export default function ProfileScreen({ onLogout }) {

  return (
    <ScrollView style={styles.container}>

      <View style={styles.profileHeader}>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>S</Text>
        </View>

        <Text style={styles.name}>
          Siti Aisyah
        </Text>

        <Text style={styles.nim}>
          202413003
        </Text>

        <Text style={styles.prodi}>
          Sistem Informasi
        </Text>

      </View>

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Informasi Akun
        </Text>

        <View style={styles.row}>
          <Text style={styles.label}>Nama</Text>
          <Text style={styles.value}>SitiAisyah</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>NIM</Text>
          <Text style={styles.value}>202413003</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Program Studi</Text>
          <Text style={styles.value}>Sistem Informasi</Text>
        </View>

      </View>

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Tentang Aplikasi
        </Text>

        <Text style={styles.description}>
          Mobile Warehouse Management System
          merupakan aplikasi pembelajaran
          React Native yang dikembangkan
          secara bertahap.
        </Text>

      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={onLogout}
      >
        <Text style={styles.logoutText}>
          Logout
        </Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
    paddingHorizontal: 20,
    paddingTop: 55,
  },

  profileHeader: {
    alignItems: 'center',
    marginBottom: 25,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#7899C2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
  },

  name: {
    fontSize: 22,
    fontWeight: '800',
    color: '#35445E',
  },

  nim: {
    fontSize: 13,
    color: '#7899C2',
    marginTop: 4,
  },

  prodi: {
    fontSize: 13,
    color: '#8791A3',
    marginTop: 3,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#EBC5D3',
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#35445E',
    marginBottom: 15,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0DFE6',
  },

  label: {
    fontSize: 12,
    color: '#8791A3',
  },

  value: {
    fontSize: 12,
    fontWeight: '700',
    color: '#35445E',
  },

  description: {
    fontSize: 13,
    lineHeight: 21,
    color: '#8791A3',
  },

  logoutButton: {
    backgroundColor: '#7899C2',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 30,
  },

  logoutText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

});
