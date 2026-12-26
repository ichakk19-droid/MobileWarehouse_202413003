import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Share,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const PRODUCT_KEY = '@mobile_warehouse_products';
const TRANSACTION_KEY = '@mobile_warehouse_transactions';
const PO_KEY = '@mobile_warehouse_purchase_orders';
const OPNAME_KEY = '@mobile_warehouse_opname';

export default function HomeScreen() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [opnames, setOpnames] = useState([]);

  const loadDashboard = async () => {
    try {
      const [
        productData,
        transactionData,
        poData,
        opnameData,
      ] = await Promise.all([
        AsyncStorage.getItem(PRODUCT_KEY),
        AsyncStorage.getItem(TRANSACTION_KEY),
        AsyncStorage.getItem(PO_KEY),
        AsyncStorage.getItem(OPNAME_KEY),
      ]);

      setProducts(productData ? JSON.parse(productData) : []);
      setTransactions(transactionData ? JSON.parse(transactionData) : []);
      setPurchaseOrders(poData ? JSON.parse(poData) : []);
      setOpnames(opnameData ? JSON.parse(opnameData) : []);
    } catch (error) {
      console.log('Gagal memuat dashboard:', error);
      Alert.alert('Error', 'Gagal mengambil data dashboard.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [])
  );

  const totalBarang = products.length;

  const totalStok = products.reduce(
    (total, item) => total + Number(item.stock || 0),
    0
  );

  const totalMasuk = transactions
    .filter(item => item.type === 'Masuk')
    .reduce((total, item) => total + Number(item.quantity || 0), 0);

  const totalKeluar = transactions
    .filter(item => item.type === 'Keluar')
    .reduce((total, item) => total + Number(item.quantity || 0), 0);

  const stokMenipis = products.filter(item => {
    const minimum = Number(item.minimumStock || 0);
    return Number(item.stock || 0) <= minimum;
  }).length;

  const totalPO = purchaseOrders.length;

  const totalOpname = opnames.length;

  const handleNotification = () => {
    Alert.alert('Notifikasi', 'Belum ada notifikasi baru.');
  };

  const handleExport = async () => {
    try {
      const csvEscape = value => {
        const text = String(value ?? '');
        return `"${text.replace(/"/g, '""')}"`;
      };

      let csv = 'LAPORAN DATA BARANG\n';
      csv += 'Kode Barang,Nama Barang,Kategori,Supplier,Lokasi,Stok,Stok Minimum\n';

      products.forEach(item => {
        csv += [
          item.code,
          item.name,
          item.category,
          item.supplier,
          item.location,
          item.stock,
          item.minimumStock,
        ].map(csvEscape).join(',') + '\n';
      });

      csv += '\nRIWAYAT TRANSAKSI\n';
      csv += 'Tanggal,Jenis,Kode Barang,Nama Barang,Jumlah\n';

      transactions.forEach(item => {
        csv += [
          item.date,
          item.type,
          item.productCode,
          item.productName,
          item.quantity,
        ].map(csvEscape).join(',') + '\n';
      });

      csv += '\nLAPORAN PURCHASE ORDER\n';
      csv += 'Tanggal,Kode Barang,Nama Barang,Supplier,Jumlah,Status\n';

      purchaseOrders.forEach(item => {
        csv += [
          item.date,
          item.productCode,
          item.productName,
          item.supplier,
          item.quantity,
          item.status,
        ].map(csvEscape).join(',') + '\n';
      });

      csv += '\nLAPORAN STOCK OPNAME\n';
      csv += 'Tanggal,Kode Barang,Nama Barang,Stok Sistem,Stok Fisik,Selisih\n';

      opnames.forEach(item => {
        csv += [
          item.date,
          item.productCode,
          item.productName,
          item.systemStock,
          item.physicalStock,
          item.difference,
        ].map(csvEscape).join(',') + '\n';
      });

      await Share.share({
        title: 'Export Data Gudang',
        message: csv,
      });
    } catch (error) {
      console.log('Gagal export:', error);
      Alert.alert('Error', 'Gagal melakukan export data.');
    }
  };

  const handleReport = () => {
    Alert.alert(
      'Laporan Gudang',
      `Total Jenis Barang: ${totalBarang}\n` +
      `Total Stok: ${totalStok}\n` +
      `Total Barang Masuk: ${totalMasuk}\n` +
      `Total Barang Keluar: ${totalKeluar}\n` +
      `Stok Menipis: ${stokMenipis}\n` +
      `Purchase Order: ${totalPO}\n` +
      `Stock Opname: ${totalOpname}`
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.smallText}>PT. 202413003</Text>
          <Text style={styles.title}>Dashboard</Text>
        </View>

        <Pressable
          style={styles.notification}
          onPress={handleNotification}
        >
          <Text style={styles.notificationIcon}>🔔</Text>
        </Pressable>
      </View>

      <View style={styles.welcomeCard}>
        <Text style={styles.welcome}>Halo, Siti Aisyah!</Text>

        <Text style={styles.welcomeDescription}>
          Selamat datang di Mobile Warehouse
          Management System PT. 202413003.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Ringkasan Gudang</Text>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📦</Text>
          <Text style={styles.statNumber}>{totalBarang}</Text>
          <Text style={styles.statLabel}>Total Barang</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📊</Text>
          <Text style={styles.statNumber}>{totalStok}</Text>
          <Text style={styles.statLabel}>Total Stok</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📥</Text>
          <Text style={styles.statNumber}>{totalMasuk}</Text>
          <Text style={styles.statLabel}>Total Masuk</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📤</Text>
          <Text style={styles.statNumber}>{totalKeluar}</Text>
          <Text style={styles.statLabel}>Total Keluar</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Menu Utama</Text>

      <View style={styles.menuContainer}>
        <View style={styles.menuCard}>
          <Text style={styles.menuIcon}>📦</Text>
          <View>
            <Text style={styles.menuTitle}>Data Barang</Text>
            <Text style={styles.menuDescription}>
              Kelola data barang gudang
            </Text>
          </View>
        </View>

        <View style={styles.menuCard}>
          <Text style={styles.menuIcon}>🔄</Text>
          <View>
            <Text style={styles.menuTitle}>Transaksi</Text>
            <Text style={styles.menuDescription}>
              Kelola barang masuk dan keluar
            </Text>
          </View>
        </View>

        <View style={styles.menuCard}>
          <Text style={styles.menuIcon}>📋</Text>
          <View>
            <Text style={styles.menuTitle}>Riwayat</Text>
            <Text style={styles.menuDescription}>
              Lihat riwayat transaksi
            </Text>
          </View>
        </View>
      </View>

      {/* LAPORAN */}
      <Text style={styles.sectionTitle}>Laporan Gudang</Text>

      <View style={styles.reportCard}>
        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Stok Menipis</Text>
          <Text style={styles.reportValue}>{stokMenipis} barang</Text>
        </View>

        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Purchase Order</Text>
          <Text style={styles.reportValue}>{totalPO} pesanan</Text>
        </View>

        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Stock Opname</Text>
          <Text style={styles.reportValue}>{totalOpname} pemeriksaan</Text>
        </View>

        <Pressable
          style={styles.reportButton}
          onPress={handleReport}
        >
          <Text style={styles.buttonText}>Lihat Laporan Lengkap</Text>
        </Pressable>
      </View>

      {/* EXPORT DATA */}
      <Text style={styles.sectionTitle}>Export Data</Text>

      <View style={styles.exportCard}>
        <Text style={styles.exportDescription}>
          Ekspor data barang, transaksi, Purchase Order,
          dan Stock Opname dalam format CSV.
        </Text>

        <Pressable
          style={styles.exportButton}
          onPress={handleExport}
        >
          <Text style={styles.buttonText}>📥 Export Data CSV</Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Informasi</Text>

        <Text style={styles.infoText}>
          PT. 202413003 menggunakan aplikasi
          Mobile Warehouse Management System
          untuk mengelola data barang dan
          aktivitas gudang secara terstruktur.
        </Text>
      </View>

      <Text style={styles.footer}>PT. 202413003</Text>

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
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 28,
  },

  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3B9CC',
    borderRadius: 15,
    paddingVertical: 17,
    alignItems: 'center',
    marginBottom: 12,
  },

  statIcon: {
    fontSize: 24,
    marginBottom: 6,
  },

  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#739BC5',
  },

  statLabel: {
    fontSize: 12,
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

  reportCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3B9CC',
    borderRadius: 15,
    padding: 18,
    marginBottom: 25,
  },

  reportRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 13,
  },

  reportLabel: {
    fontSize: 13,
    color: '#7B8494',
  },

  reportValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#34445C',
  },

  reportButton: {
    backgroundColor: '#A9C9E8',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 5,
  },

  exportCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6C5D2',
    borderRadius: 15,
    padding: 18,
    marginBottom: 25,
  },

  exportDescription: {
    fontSize: 13,
    color: '#7B8494',
    lineHeight: 20,
    marginBottom: 15,
  },

  exportButton: {
    backgroundColor: '#739BC5',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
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