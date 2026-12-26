import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@mobile_warehouse_products';

const initialProducts = [
  { id: '1', code: 'BRG001', name: 'Laptop Lenovo', category: 'Elektronik', stock: 15 },
  { id: '2', code: 'BRG002', name: 'Keyboard Mechanical', category: 'Aksesoris', stock: 30 },
  { id: '3', code: 'BRG003', name: 'Mouse Wireless', category: 'Aksesoris', stock: 45 },
  { id: '4', code: 'BRG004', name: 'Monitor 24 Inch', category: 'Elektronik', stock: 12 },
  { id: '5', code: 'BRG005', name: 'Printer Epson', category: 'Elektronik', stock: 10 },
  { id: '6', code: 'BRG006', name: 'Kertas A4', category: 'ATK', stock: 100 },
  { id: '7', code: 'BRG007', name: 'Pulpen', category: 'ATK', stock: 150 },
  { id: '8', code: 'BRG008', name: 'Flashdisk 64GB', category: 'Aksesoris', stock: 25 },
];

const categories = [
  'Semua',
  'Elektronik',
  'Aksesoris',
  'ATK',
  'Furniture',
];

const formCategories = [
  'Elektronik',
  'Aksesoris',
  'ATK',
  'Furniture',
];

export default function ProductScreen() {
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [stockFilter, setStockFilter] = useState('Semua');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [productCategory, setProductCategory] = useState('Elektronik');
  const [stock, setStock] = useState('');

  // Bonus Project
  const [supplier, setSupplier] = useState('');
  const [location, setLocation] = useState('');
  const [minimumStock, setMinimumStock] = useState('5');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEY);

      if (storedData !== null) {
        const parsedData = JSON.parse(storedData);

        // Menjaga kompatibilitas dengan data barang lama
        const migratedData = parsedData.map((item) => ({
          ...item,
          supplier: item.supplier || '',
          location: item.location || '',
          minimumStock: Number(item.minimumStock ?? 5),
        }));

        setProducts(migratedData);
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(migratedData)
        );
      } else {
        const preparedProducts = initialProducts.map((item) => ({
          ...item,
          supplier: '',
          location: '',
          minimumStock: 5,
        }));

        setProducts(preparedProducts);
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(preparedProducts)
        );
      }
    } catch (error) {
      console.log('Gagal mengambil data:', error);
      Alert.alert('Error', 'Gagal mengambil data barang.');
    }
  };

  const saveProducts = async (data) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      );
    } catch (error) {
      console.log('Gagal menyimpan data:', error);
      Alert.alert('Error', 'Gagal menyimpan data barang.');
    }
  };

  const resetForm = () => {
    setCode('');
    setName('');
    setProductCategory('Elektronik');
    setStock('');
    setSupplier('');
    setLocation('');
    setMinimumStock('5');
    setEditingProduct(null);
  };

  const handleAdd = () => {
    resetForm();
    setModalVisible(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);

    setCode(product.code || '');
    setName(product.name || '');
    setProductCategory(product.category || 'Elektronik');
    setStock(String(product.stock ?? 0));
    setSupplier(product.supplier || '');
    setLocation(product.location || '');
    setMinimumStock(String(product.minimumStock ?? 5));

    setModalVisible(true);
  };

  const handleSave = async () => {
    if (
      code.trim() === '' ||
      name.trim() === '' ||
      stock.trim() === ''
    ) {
      Alert.alert('Validasi', 'Kode, nama, dan stok harus diisi.');
      return;
    }

    const stockNumber = Number(stock);
    const minimumStockNumber = Number(minimumStock);

    if (
      !Number.isInteger(stockNumber) ||
      !Number.isFinite(stockNumber) ||
      stockNumber < 0
    ) {
      Alert.alert(
        'Validasi',
        'Stok harus berupa angka bulat dan tidak boleh negatif.'
      );
      return;
    }

    if (
      minimumStock.trim() === '' ||
      !Number.isInteger(minimumStockNumber) ||
      !Number.isFinite(minimumStockNumber) ||
      minimumStockNumber < 0
    ) {
      Alert.alert(
        'Validasi',
        'Stok minimum harus berupa angka bulat dan tidak boleh negatif.'
      );
      return;
    }

    const codeExists = products.some(
      (item) =>
        item.code?.toLowerCase() === code.trim().toLowerCase() &&
        item.id !== editingProduct?.id
    );

    if (codeExists) {
      Alert.alert('Validasi', 'Kode barang sudah digunakan.');
      return;
    }

    if (editingProduct) {
      const updatedProducts = products.map((item) => {
        if (item.id === editingProduct.id) {
          return {
            ...item,
            code: code.trim(),
            name: name.trim(),
            category: productCategory,
            stock: stockNumber,
            supplier: supplier.trim(),
            location: location.trim(),
            minimumStock: minimumStockNumber,
          };
        }

        return item;
      });

      setProducts(updatedProducts);
      await saveProducts(updatedProducts);

      setModalVisible(false);
      resetForm();

      Alert.alert('Berhasil', 'Data barang berhasil diperbarui.');
      return;
    }

    const newProduct = {
      id: Date.now().toString(),
      code: code.trim(),
      name: name.trim(),
      category: productCategory,
      stock: stockNumber,
      supplier: supplier.trim(),
      location: location.trim(),
      minimumStock: minimumStockNumber,
    };

    const updatedProducts = [...products, newProduct];

    setProducts(updatedProducts);
    await saveProducts(updatedProducts);

    setModalVisible(false);
    resetForm();

    Alert.alert('Berhasil', 'Barang berhasil ditambahkan.');
  };

  const handleDelete = (product) => {
    Alert.alert(
      'Hapus Barang',
      `Apakah Anda yakin ingin menghapus ${product.name}?`,
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const updatedProducts = products.filter(
              (item) => item.id !== product.id
            );

            setProducts(updatedProducts);
            await saveProducts(updatedProducts);

            Alert.alert('Berhasil', 'Barang berhasil dihapus.');
          },
        },
      ]
    );
  };

  const handleDetail = (product) => {
    Alert.alert(
      product.name,
      `Kode Barang : ${product.code}\n` +
      `Kategori : ${product.category}\n` +
      `Stok : ${product.stock}\n` +
      `Supplier : ${product.supplier || '-'}\n` +
      `Lokasi Gudang : ${product.location || '-'}\n` +
      `Stok Minimum : ${product.minimumStock ?? 5}`
    );
  };

  const getStockStatus = (product) => {
    const currentStock = Number(product.stock || 0);
    const minimum = Number(product.minimumStock ?? 5);

    if (currentStock <= 0) {
      return 'Stok Habis';
    }

    if (currentStock <= minimum) {
      return 'Stok Menipis';
    }

    return 'Stok Aman';
  };

  const filteredProducts = products.filter((product) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      (product.name || '').toLowerCase().includes(keyword) ||
      (product.code || '').toLowerCase().includes(keyword);

    const matchesCategory =
      category === 'Semua' ||
      product.category === category;

    const status = getStockStatus(product);

    const matchesStock =
      stockFilter === 'Semua' ||
      (stockFilter === 'Stok Aman' && status === 'Stok Aman') ||
      (stockFilter === 'Stok Menipis' && status === 'Stok Menipis') ||
      (stockFilter === 'Stok Habis' && status === 'Stok Habis');

    return matchesSearch && matchesCategory && matchesStock;
  });

  const renderProduct = ({ item }) => {
    const stockStatus = getStockStatus(item);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.code}>{item.code}</Text>
            <Text style={styles.name}>{item.name}</Text>
          </View>

          <View style={styles.stockBox}>
            <Text style={styles.stockLabel}>Stok</Text>
            <Text style={styles.stockValue}>{item.stock}</Text>
          </View>
        </View>

        <Text style={styles.categoryText}>
          Kategori: {item.category}
        </Text>

        <Text style={styles.categoryText}>
          Supplier: {item.supplier || '-'}
        </Text>

        <Text style={styles.categoryText}>
          Lokasi Gudang: {item.location || '-'}
        </Text>

        <Text style={styles.categoryText}>
          Stok Minimum: {item.minimumStock ?? 5}
        </Text>

        <Text
          style={[
            styles.stockStatus,
            stockStatus === 'Stok Habis' && styles.stockEmpty,
            stockStatus === 'Stok Menipis' && styles.stockLow,
            stockStatus === 'Stok Aman' && styles.stockSafe,
          ]}
        >
          {stockStatus}
        </Text>

        <View style={styles.actionRow}>
          <Pressable
            style={styles.detailButton}
            onPress={() => handleDetail(item)}
          >
            <Text style={styles.detailText}>Detail</Text>
          </Pressable>

          <Pressable
            style={styles.editButton}
            onPress={() => handleEdit(item)}
          >
            <Text style={styles.editText}>Edit</Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.deleteText}>Hapus</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📦</Text>

      <Text style={styles.emptyTitle}>
        Data Tidak Ditemukan
      </Text>

      <Text style={styles.emptyText}>
        Belum ada barang yang sesuai dengan pencarian atau filter.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Data Barang</Text>
          <Text style={styles.subtitle}>
            Kelola inventori gudang
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={handleAdd}
        >
          <Text style={styles.addButtonText}>+ Tambah</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Cari kode atau nama barang"
        value={search}
        onChangeText={setSearch}
      />

      {/* FILTER KATEGORI */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
      >
        {categories.map((item) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.categoryButton,
              category === item && styles.categoryButtonActive,
            ]}
          >
            <Text
              style={[
                styles.categoryButtonText,
                category === item && styles.categoryButtonTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* FILTER STOK */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
      >
        {['Semua', 'Stok Aman', 'Stok Menipis', 'Stok Habis'].map((item) => (
          <Pressable
            key={item}
            onPress={() => setStockFilter(item)}
            style={[
              styles.categoryButton,
              stockFilter === item && styles.categoryButtonActive,
            ]}
          >
            <Text
              style={[
                styles.categoryButtonText,
                stockFilter === item && styles.categoryButtonTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.resultText}>
        {filteredProducts.length} barang ditemukan
      </Text>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          filteredProducts.length === 0
            ? styles.emptyList
            : styles.listContent
        }
      />

      {/* FORM TAMBAH DAN EDIT BARANG */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingProduct ? 'Edit Barang' : 'Tambah Barang'}
                </Text>

                <Pressable
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.closeButton}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Kode Barang</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: BRG009"
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
              />

              <Text style={styles.label}>Nama Barang</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Smartphone Samsung"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Kategori</Text>
              <View style={styles.formCategoryRow}>
                {formCategories.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setProductCategory(item)}
                    style={[
                      styles.formCategoryButton,
                      productCategory === item &&
                        styles.formCategoryButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.formCategoryText,
                        productCategory === item &&
                          styles.formCategoryTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Stok</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 25"
                value={stock}
                onChangeText={setStock}
                keyboardType="numeric"
              />

              {/* BONUS: SUPPLIER */}
              <Text style={styles.label}>Supplier</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: PT Sumber Makmur"
                value={supplier}
                onChangeText={setSupplier}
              />

              {/* BONUS: LOKASI GUDANG */}
              <Text style={styles.label}>Lokasi Gudang</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Rak A1"
                value={location}
                onChangeText={setLocation}
              />

              {/* BONUS: STOK MINIMUM */}
              <Text style={styles.label}>Stok Minimum</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 5"
                value={minimumStock}
                onChangeText={setMinimumStock}
                keyboardType="numeric"
              />

              <Pressable
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>
                  {editingProduct ? 'Simpan Perubahan' : 'Tambah Barang'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Batal</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
    paddingHorizontal: 20,
    paddingTop: 55,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#34445C',
  },

  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#8A98AD',
  },

  addButton: {
    backgroundColor: '#739BC5',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },

  searchInput: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3B9CC',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    marginBottom: 12,
    color: '#34445C',
  },

  categoryScroll: {
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: 12,
  },

  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#F3DDE5',
    marginRight: 8,
  },

  categoryButtonActive: {
    backgroundColor: '#739BC5',
  },

  categoryButtonText: {
    color: '#34445C',
    fontSize: 12,
    fontWeight: '700',
  },

  categoryButtonTextActive: {
    color: '#FFFFFF',
  },

  resultText: {
    fontSize: 12,
    color: '#8A98AD',
    marginBottom: 10,
  },

  listContent: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F3B9CC',
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  code: {
    fontSize: 12,
    color: '#739BC5',
    fontWeight: '800',
  },

  name: {
    fontSize: 17,
    color: '#34445C',
    fontWeight: '800',
    marginTop: 4,
  },

  categoryText: {
    color: '#8A98AD',
    fontSize: 12,
    marginTop: 8,
  },

  stockStatus: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },

  stockSafe: {
    color: '#16A36A',
  },

  stockLow: {
    color: '#D97706',
  },

  stockEmpty: {
    color: '#DC2626',
  },

  stockBox: {
    minWidth: 55,
    backgroundColor: '#EEF4FA',
    borderRadius: 12,
    paddingVertical: 7,
    paddingHorizontal: 10,
    alignItems: 'center',
  },

  stockLabel: {
    fontSize: 10,
    color: '#8A98AD',
  },

  stockValue: {
    fontSize: 18,
    color: '#739BC5',
    fontWeight: '800',
    marginTop: 2,
  },

  actionRow: {
    flexDirection: 'row',
    marginTop: 15,
  },

  detailButton: {
    flex: 1,
    backgroundColor: '#EEF4FA',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 6,
  },

  detailText: {
    color: '#739BC5',
    fontWeight: '700',
    fontSize: 12,
  },

  editButton: {
    flex: 1,
    backgroundColor: '#FCEAF0',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 6,
  },

  editText: {
    color: '#A65D7B',
    fontWeight: '700',
    fontSize: 12,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: '#FDECEC',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },

  deleteText: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 12,
  },

  emptyList: {
    flexGrow: 1,
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  emptyIcon: {
    fontSize: 50,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#34445C',
  },

  emptyText: {
    textAlign: 'center',
    color: '#8A98AD',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(52,68,92,0.45)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: '#FFF5F8',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    maxHeight: '90%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#34445C',
  },

  closeButton: {
    fontSize: 22,
    color: '#8A98AD',
    fontWeight: '600',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#34445C',
    marginBottom: 7,
    marginTop: 8,
  },

  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#F3B9CC',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    backgroundColor: '#FFFFFF',
    color: '#34445C',
  },

  formCategoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },

  formCategoryButton: {
    paddingHorizontal: 10,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#F3B9CC',
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 6,
    marginBottom: 6,
    backgroundColor: '#FFFFFF',
  },

  formCategoryButtonActive: {
    backgroundColor: '#739BC5',
    borderColor: '#739BC5',
  },

  formCategoryText: {
    fontSize: 11,
    color: '#34445C',
    fontWeight: '700',
  },

  formCategoryTextActive: {
    color: '#FFFFFF',
  },

  saveButton: {
    height: 50,
    backgroundColor: '#739BC5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  cancelButton: {
    height: 48,
    backgroundColor: '#F3DDE5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  cancelButtonText: {
    color: '#34445C',
    fontSize: 14,
    fontWeight: '700',
  },
});