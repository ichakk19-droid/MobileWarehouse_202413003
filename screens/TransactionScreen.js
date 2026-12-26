import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PRODUCT_KEY = '@mobile_warehouse_products';
const TRANSACTION_KEY = '@mobile_warehouse_transactions';
const PO_KEY = '@mobile_warehouse_purchase_orders';
const OPNAME_KEY = '@mobile_warehouse_opname';

export default function TransactionScreen() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [opnames, setOpnames] = useState([]);

  const [modalVisible, setModalVisible] = useState(false);
  const [poModalVisible, setPoModalVisible] = useState(false);
  const [opnameModalVisible, setOpnameModalVisible] = useState(false);

  const [transactionType, setTransactionType] = useState('Masuk');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [supplier, setSupplier] = useState('');
  const [physicalStock, setPhysicalStock] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Semua');
  const [activeSection, setActiveSection] = useState('Transaksi');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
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
      console.log(error);
      Alert.alert('Error', 'Gagal membaca data.');
    }
  };

  const saveProducts = async data => {
    await AsyncStorage.setItem(PRODUCT_KEY, JSON.stringify(data));
  };

  const saveTransactions = async data => {
    await AsyncStorage.setItem(TRANSACTION_KEY, JSON.stringify(data));
  };

  const savePO = async data => {
    await AsyncStorage.setItem(PO_KEY, JSON.stringify(data));
  };

  const saveOpname = async data => {
    await AsyncStorage.setItem(OPNAME_KEY, JSON.stringify(data));
  };

  const handleOpenTransaction = type => {
    setTransactionType(type);
    setSelectedProduct(null);
    setQuantity('');
    setModalVisible(true);
  };

  const handleTransaction = async () => {
    if (!selectedProduct) {
      Alert.alert('Validasi', 'Pilih barang terlebih dahulu.');
      return;
    }

    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty <= 0) {
      Alert.alert('Validasi', 'Jumlah harus bilangan bulat lebih dari 0.');
      return;
    }

    const currentProduct = products.find(
      item => item.id === selectedProduct.id
    );

    if (!currentProduct) {
      Alert.alert('Error', 'Barang tidak ditemukan.');
      return;
    }

    if (
      transactionType === 'Keluar' &&
      qty > Number(currentProduct.stock)
    ) {
      Alert.alert(
        'Stok Tidak Cukup',
        `Stok tersedia hanya ${currentProduct.stock}.`
      );
      return;
    }

    const updatedProducts = products.map(product =>
      product.id === selectedProduct.id
        ? {
            ...product,
            stock:
              transactionType === 'Masuk'
                ? Number(product.stock) + qty
                : Number(product.stock) - qty,
          }
        : product
    );

    const newTransaction = {
      id: Date.now().toString(),
      type: transactionType,
      productId: selectedProduct.id,
      productCode: selectedProduct.code,
      productName: selectedProduct.name,
      quantity: qty,
      date: new Date().toLocaleString('id-ID'),
    };

    const updatedTransactions = [newTransaction, ...transactions];

    try {
      await saveProducts(updatedProducts);
      await saveTransactions(updatedTransactions);

      setProducts(updatedProducts);
      setTransactions(updatedTransactions);
      setModalVisible(false);

      Alert.alert('Berhasil', 'Transaksi berhasil disimpan.');
    } catch (error) {
      Alert.alert('Error', 'Transaksi gagal disimpan.');
    }
  };

  // PURCHASE ORDER
  const handleOpenPO = () => {
    setSelectedProduct(null);
    setQuantity('');
    setSupplier('');
    setPoModalVisible(true);
  };

  const handleCreatePO = async () => {
    if (!selectedProduct) {
      Alert.alert('Validasi', 'Pilih barang terlebih dahulu.');
      return;
    }

    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty <= 0) {
      Alert.alert('Validasi', 'Jumlah harus lebih dari 0.');
      return;
    }

    if (!supplier.trim()) {
      Alert.alert('Validasi', 'Nama supplier wajib diisi.');
      return;
    }

    const newPO = {
      id: Date.now().toString(),
      productId: selectedProduct.id,
      productCode: selectedProduct.code,
      productName: selectedProduct.name,
      supplier: supplier.trim(),
      quantity: qty,
      date: new Date().toLocaleString('id-ID'),
      status: 'Dipesan',
    };

    const updatedPO = [newPO, ...purchaseOrders];

    try {
      await savePO(updatedPO);
      setPurchaseOrders(updatedPO);
      setPoModalVisible(false);

      Alert.alert('Berhasil', 'Purchase Order berhasil dibuat.');
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan Purchase Order.');
    }
  };

  const handleReceivePO = item => {
    Alert.alert(
      'Terima Pesanan',
      `Terima ${item.quantity} unit ${item.productName} dari ${item.supplier}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Terima',
          onPress: async () => {
            try {
              const currentProduct = products.find(
                product => product.id === item.productId
              );

              if (!currentProduct) {
                Alert.alert('Error', 'Barang tidak ditemukan.');
                return;
              }

              const updatedProducts = products.map(product =>
                product.id === item.productId
                  ? {
                      ...product,
                      stock: Number(product.stock || 0) + Number(item.quantity),
                    }
                  : product
              );

              const newTransaction = {
                id: Date.now().toString(),
                type: 'Masuk',
                productId: item.productId,
                productCode: item.productCode,
                productName: item.productName,
                quantity: Number(item.quantity),
                date: new Date().toLocaleString('id-ID'),
              };

              const updatedTransactions = [
                newTransaction,
                ...transactions,
              ];

              const updatedPO = purchaseOrders.map(po =>
                po.id === item.id
                  ? { ...po, status: 'Diterima' }
                  : po
              );

              await saveProducts(updatedProducts);
              await saveTransactions(updatedTransactions);
              await savePO(updatedPO);

              setProducts(updatedProducts);
              setTransactions(updatedTransactions);
              setPurchaseOrders(updatedPO);

              Alert.alert('Berhasil', 'Pesanan diterima dan stok bertambah.');
            } catch (error) {
              Alert.alert('Error', 'Gagal menerima pesanan.');
            }
          },
        },
      ]
    );
  };

  // STOCK OPNAME
  const handleOpenOpname = () => {
    setSelectedProduct(null);
    setPhysicalStock('');
    setOpnameModalVisible(true);
  };

  const handleSaveOpname = async () => {
    if (!selectedProduct) {
      Alert.alert('Validasi', 'Pilih barang terlebih dahulu.');
      return;
    }

    if (physicalStock.trim() === '') {
      Alert.alert('Validasi', 'Stok fisik wajib diisi.');
      return;
    }

    const physical = Number(physicalStock);

    if (!Number.isInteger(physical) || physical < 0) {
      Alert.alert('Validasi', 'Stok fisik harus bilangan bulat minimal 0.');
      return;
    }

    const currentProduct = products.find(
      item => item.id === selectedProduct.id
    );

    if (!currentProduct) {
      Alert.alert('Error', 'Barang tidak ditemukan.');
      return;
    }

    const systemStock = Number(currentProduct.stock || 0);
    const difference = physical - systemStock;

    const newOpname = {
      id: Date.now().toString(),
      productId: currentProduct.id,
      productCode: currentProduct.code,
      productName: currentProduct.name,
      systemStock,
      physicalStock: physical,
      difference,
      date: new Date().toLocaleString('id-ID'),
    };

    const updatedProducts = products.map(product =>
      product.id === currentProduct.id
        ? { ...product, stock: physical }
        : product
    );

    const updatedOpnames = [newOpname, ...opnames];

    try {
      await saveProducts(updatedProducts);
      await saveOpname(updatedOpnames);

      setProducts(updatedProducts);
      setOpnames(updatedOpnames);
      setOpnameModalVisible(false);

      Alert.alert(
        'Stock Opname Berhasil',
        `Stok sistem: ${systemStock}\n` +
        `Stok fisik: ${physical}\n` +
        `Selisih: ${difference > 0 ? '+' : ''}${difference}\n\n` +
        'Stok barang telah disesuaikan.'
      );
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan Stock Opname.');
    }
  };

  const filteredTransactions = transactions.filter(item => {
    const matchesType = filter === 'Semua' || item.type === filter;
    const keyword = search.toLowerCase();

    const matchesSearch =
      (item.productName || '').toLowerCase().includes(keyword) ||
      (item.productCode || '').toLowerCase().includes(keyword);

    return matchesType && matchesSearch;
  });

  const renderTransaction = ({ item }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionHeader}>
        <View>
          <Text style={styles.transactionCode}>{item.productCode}</Text>
          <Text style={styles.transactionName}>{item.productName}</Text>
        </View>

        <View
          style={[
            styles.typeBadge,
            item.type === 'Masuk' ? styles.inBadge : styles.outBadge,
          ]}
        >
          <Text
            style={[
              styles.typeText,
              item.type === 'Masuk' ? styles.inText : styles.outText,
            ]}
          >
            {item.type}
          </Text>
        </View>
      </View>

      <View style={styles.transactionInfo}>
        <Text style={styles.dateText}>{item.date}</Text>
        <Text style={styles.quantityText}>
          {item.type === 'Masuk' ? '+' : '-'}{item.quantity}
        </Text>
      </View>
    </View>
  );

  const renderPO = ({ item }) => (
    <View style={styles.transactionCard}>
      <Text style={styles.transactionCode}>{item.productCode}</Text>
      <Text style={styles.transactionName}>{item.productName}</Text>
      <Text style={styles.detailText}>Supplier: {item.supplier}</Text>
      <Text style={styles.detailText}>Jumlah: {item.quantity}</Text>
      <Text style={styles.detailText}>Tanggal: {item.date}</Text>

      <Text
        style={[
          styles.poStatus,
          item.status === 'Diterima' && styles.poReceived,
        ]}
      >
        Status: {item.status}
      </Text>

      {item.status !== 'Diterima' && (
        <Pressable
          style={styles.receiveButton}
          onPress={() => handleReceivePO(item)}
        >
          <Text style={styles.saveText}>Terima Pesanan</Text>
        </Pressable>
      )}
    </View>
  );

  const renderOpname = ({ item }) => (
    <View style={styles.transactionCard}>
      <Text style={styles.transactionCode}>{item.productCode}</Text>
      <Text style={styles.transactionName}>{item.productName}</Text>
      <Text style={styles.detailText}>Tanggal: {item.date}</Text>
      <Text style={styles.detailText}>Stok sistem: {item.systemStock}</Text>
      <Text style={styles.detailText}>Stok fisik: {item.physicalStock}</Text>
      <Text style={styles.detailText}>
        Selisih: {item.difference > 0 ? '+' : ''}{item.difference}
      </Text>
    </View>
  );

  const renderProductOptions = () =>
    products.map(product => (
      <Pressable
        key={product.id}
        onPress={() => setSelectedProduct(product)}
        style={[
          styles.productOption,
          selectedProduct?.id === product.id &&
            styles.productOptionActive,
        ]}
      >
        <View>
          <Text style={styles.optionCode}>{product.code}</Text>
          <Text style={styles.optionName}>{product.name}</Text>
        </View>
        <Text style={styles.optionStock}>Stok: {product.stock}</Text>
      </Pressable>
    ));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transaksi</Text>
      <Text style={styles.subtitle}>
        Kelola transaksi dan aktivitas gudang
      </Text>

      <View style={styles.sectionTabs}>
        {['Transaksi', 'Purchase Order', 'Stock Opname'].map(section => (
          <Pressable
            key={section}
            onPress={() => setActiveSection(section)}
            style={[
              styles.sectionTab,
              activeSection === section && styles.sectionTabActive,
            ]}
          >
            <Text
              style={[
                styles.sectionTabText,
                activeSection === section && styles.sectionTabTextActive,
              ]}
            >
              {section}
            </Text>
          </Pressable>
        ))}
      </View>

      {activeSection === 'Transaksi' && (
        <>
          <View style={styles.actionRow}>
            <Pressable
              style={styles.inButton}
              onPress={() => handleOpenTransaction('Masuk')}
            >
              <Text style={styles.actionIcon}>↓</Text>
              <Text style={styles.actionTitle}>Barang Masuk</Text>
              <Text style={styles.actionSubtitle}>Tambah stok</Text>
            </Pressable>

            <Pressable
              style={styles.outButton}
              onPress={() => handleOpenTransaction('Keluar')}
            >
              <Text style={styles.actionIcon}>↑</Text>
              <Text style={styles.actionTitle}>Barang Keluar</Text>
              <Text style={styles.actionSubtitle}>Kurangi stok</Text>
            </Pressable>
          </View>

          <Text style={styles.historyTitle}>Riwayat Transaksi</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Cari kode atau nama barang..."
            placeholderTextColor="#A0A7B3"
            value={search}
            onChangeText={setSearch}
          />

          <View style={styles.filterRow}>
            {['Semua', 'Masuk', 'Keluar'].map(type => (
              <Pressable
                key={type}
                onPress={() => setFilter(type)}
                style={[
                  styles.filterButton,
                  filter === type && styles.filterActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === type && styles.filterTextActive,
                  ]}
                >
                  {type}
                </Text>
              </Pressable>
            ))}
          </View>

          <FlatList
            data={filteredTransactions}
            keyExtractor={item => item.id}
            renderItem={renderTransaction}
            contentContainerStyle={{ paddingBottom: 30 }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>📦</Text>
                <Text style={styles.emptyTitle}>Belum Ada Transaksi</Text>
                <Text style={styles.emptyText}>
                  Riwayat transaksi akan muncul di sini.
                </Text>
              </View>
            }
          />
        </>
      )}

      {activeSection === 'Purchase Order' && (
        <>
          <Pressable style={styles.mainButton} onPress={handleOpenPO}>
            <Text style={styles.saveText}>+ Buat Purchase Order</Text>
          </Pressable>

          <Text style={styles.historyTitle}>Daftar Purchase Order</Text>

          <FlatList
            data={purchaseOrders}
            keyExtractor={item => item.id}
            renderItem={renderPO}
            contentContainerStyle={{ paddingBottom: 30 }}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                Belum ada Purchase Order.
              </Text>
            }
          />
        </>
      )}

      {activeSection === 'Stock Opname' && (
        <>
          <Pressable style={styles.mainButton} onPress={handleOpenOpname}>
            <Text style={styles.saveText}>+ Catat Stock Opname</Text>
          </Pressable>

          <Text style={styles.historyTitle}>Riwayat Stock Opname</Text>

          <FlatList
            data={opnames}
            keyExtractor={item => item.id}
            renderItem={renderOpname}
            contentContainerStyle={{ paddingBottom: 30 }}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                Belum ada riwayat Stock Opname.
              </Text>
            }
          />
        </>
      )}

      {/* MODAL TRANSAKSI */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <ScrollView>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  Barang {transactionType}
                </Text>
                <Pressable onPress={() => setModalVisible(false)}>
                  <Text style={styles.close}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Pilih Barang</Text>
              {renderProductOptions()}

              <Text style={styles.label}>Jumlah</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan jumlah"
                placeholderTextColor="#A0A7B3"
                keyboardType="numeric"
                value={quantity}
                onChangeText={setQuantity}
              />

              <Pressable style={styles.saveButton} onPress={handleTransaction}>
                <Text style={styles.saveText}>Simpan Transaksi</Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL PURCHASE ORDER */}
      <Modal
        visible={poModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPoModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <ScrollView>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Buat Purchase Order</Text>
                <Pressable onPress={() => setPoModalVisible(false)}>
                  <Text style={styles.close}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Pilih Barang</Text>
              {renderProductOptions()}

              <Text style={styles.label}>Nama Supplier</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama supplier"
                placeholderTextColor="#A0A7B3"
                value={supplier}
                onChangeText={setSupplier}
              />

              <Text style={styles.label}>Jumlah Pesanan</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan jumlah"
                placeholderTextColor="#A0A7B3"
                keyboardType="numeric"
                value={quantity}
                onChangeText={setQuantity}
              />

              <Pressable style={styles.saveButton} onPress={handleCreatePO}>
                <Text style={styles.saveText}>Simpan Purchase Order</Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => setPoModalVisible(false)}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL STOCK OPNAME */}
      <Modal
        visible={opnameModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setOpnameModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <ScrollView>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Stock Opname</Text>
                <Pressable onPress={() => setOpnameModalVisible(false)}>
                  <Text style={styles.close}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Pilih Barang</Text>
              {renderProductOptions()}

              {selectedProduct && (
                <Text style={styles.currentStock}>
                  Stok sistem saat ini: {selectedProduct.stock}
                </Text>
              )}

              <Text style={styles.label}>Jumlah Stok Fisik</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan hasil hitung fisik"
                placeholderTextColor="#A0A7B3"
                keyboardType="numeric"
                value={physicalStock}
                onChangeText={setPhysicalStock}
              />

              <Pressable style={styles.saveButton} onPress={handleSaveOpname}>
                <Text style={styles.saveText}>Simpan Stock Opname</Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => setOpnameModalVisible(false)}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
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

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#35445E',
  },

  subtitle: {
    color: '#8791A3',
    fontSize: 13,
    marginTop: 4,
    marginBottom: 18,
  },

  sectionTabs: {
    flexDirection: 'row',
    marginBottom: 18,
    gap: 6,
  },

  sectionTab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 3,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBC5D3',
    alignItems: 'center',
  },

  sectionTabActive: {
    backgroundColor: '#7899C2',
    borderColor: '#7899C2',
  },

  sectionTabText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8791A3',
    textAlign: 'center',
  },

  sectionTabTextActive: {
    color: '#FFFFFF',
  },

  actionRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },

  inButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#EBC5D3',
  },

  outButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginLeft: 6,
    borderWidth: 1,
    borderColor: '#EBC5D3',
  },

  actionIcon: {
    fontSize: 28,
    fontWeight: '800',
    color: '#7899C2',
    marginBottom: 5,
  },

  actionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#35445E',
  },

  actionSubtitle: {
    fontSize: 11,
    color: '#8791A3',
    marginTop: 3,
  },

  historyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#35445E',
    marginBottom: 12,
    marginTop: 12,
  },

  searchInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#EBC5D3',
    borderRadius: 15,
    paddingHorizontal: 14,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    color: '#35445E',
  },

  filterRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },

  filterButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBC5D3',
  },

  filterActive: {
    backgroundColor: '#7899C2',
    borderColor: '#7899C2',
  },

  filterText: {
    color: '#8791A3',
    fontWeight: '700',
    fontSize: 12,
  },

  filterTextActive: {
    color: '#FFFFFF',
  },

  transactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EBC5D3',
  },

  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  transactionCode: {
    fontSize: 11,
    color: '#7899C2',
    fontWeight: '800',
  },

  transactionName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#35445E',
    marginTop: 4,
  },

  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },

  inBadge: {
    backgroundColor: '#E6F0FA',
  },

  outBadge: {
    backgroundColor: '#FCE8EF',
  },

  typeText: {
    fontSize: 11,
    fontWeight: '800',
  },

  inText: {
    color: '#567CA8',
  },

  outText: {
    color: '#C16D8B',
  },

  transactionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0DFE6',
  },

  dateText: {
    color: '#8791A3',
    fontSize: 11,
  },

  quantityText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#35445E',
  },

  detailText: {
    fontSize: 12,
    color: '#8791A3',
    marginTop: 7,
  },

  poStatus: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B98550',
    marginTop: 12,
  },

  poReceived: {
    color: '#567CA8',
  },

  receiveButton: {
    backgroundColor: '#7899C2',
    padding: 13,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 12,
  },

  mainButton: {
    backgroundColor: '#7899C2',
    padding: 16,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
  },

  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#EBC5D3',
  },

  emptyIcon: {
    fontSize: 45,
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#35445E',
  },

  emptyText: {
    color: '#8791A3',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(53,68,94,0.45)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: '#FFF5F8',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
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
    color: '#35445E',
  },

  close: {
    fontSize: 22,
    color: '#8791A3',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#35445E',
    marginBottom: 8,
    marginTop: 10,
  },

  productOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBC5D3',
    borderRadius: 15,
    marginBottom: 8,
  },

  productOptionActive: {
    borderColor: '#7899C2',
    backgroundColor: '#EAF1F9',
  },

  optionCode: {
    fontSize: 11,
    color: '#7899C2',
    fontWeight: '800',
  },

  optionName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#35445E',
    marginTop: 3,
  },

  optionStock: {
    fontSize: 11,
    color: '#8791A3',
  },

  currentStock: {
    color: '#7899C2',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 10,
  },

  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#EBC5D3',
    borderRadius: 15,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    color: '#35445E',
  },

  saveButton: {
    height: 50,
    backgroundColor: '#7899C2',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },

  saveText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  cancelButton: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBC5D3',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 10,
  },

  cancelText: {
    color: '#35445E',
    fontWeight: '700',
  },
});