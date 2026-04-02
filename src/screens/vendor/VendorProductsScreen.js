import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import { getSocket } from "../../config/socket";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import { COLORS, SIZES } from "../../config/theme";

export default function VendorProductsScreen({ navigation }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await api.get(`/api/vendors/allProduct?vendorId=${user._id}`);
      setProducts(res.data.products || res.data || []);
    } catch { /* ignore */ }
  }, [user._id]);

  useEffect(() => {
    fetchProducts();
    const socket = getSocket();
    if (socket) {
      socket.on("products:new", fetchProducts);
      socket.on("products:updated", fetchProducts);
      socket.on("products:deleted", fetchProducts);
      socket.on("products:toggled", fetchProducts);
      return () => {
        socket.off("products:new", fetchProducts);
        socket.off("products:updated", fetchProducts);
        socket.off("products:deleted", fetchProducts);
        socket.off("products:toggled", fetchProducts);
      };
    }
  }, [fetchProducts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const toggleAvailability = async (product) => {
    try {
      await api.put(`/api/vendors/toggle/${product._id}`);
    } catch {
      Alert.alert("Error", "Failed to toggle availability");
    }
  };

  const deleteProduct = (product) => {
    Alert.alert("Delete Product", `Remove "${product.title}"?`, [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/api/vendors/delete/${product._id}`);
          } catch {
            Alert.alert("Error", "Failed to delete product");
          }
        },
      },
    ]);
  };

  const renderProduct = ({ item }) => (
    <View style={styles.productCard}>
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={styles.productTitle}>{item.title}</Text>
        <Text style={styles.productCategory}>{item.category}</Text>
        <Text style={styles.productPrice}>₦{item.price?.toLocaleString()}</Text>
      </View>
      <View style={styles.productActions}>
        <TouchableOpacity
          style={[styles.toggleBtn, item.available && styles.toggleBtnActive]}
          onPress={() => toggleAvailability(item)}
        >
          <Text style={[styles.toggleText, item.available && styles.toggleTextActive]}>
            {item.available ? "ON" : "OFF"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate("EditProduct", { product: item })}
        >
          <Ionicons name="create-outline" size={20} color={COLORS.info} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteProduct(item)}>
          <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Products ({products.length})</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate("AddProduct")}
        >
          <Ionicons name="add" size={22} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item._id}
        renderItem={renderProduct}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="fast-food-outline"
            title="No products yet"
            message="Add your first menu item to get started."
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: SIZES.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  title: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary },
  addBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { padding: SIZES.md },
  productCard: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.sm,
    marginBottom: SIZES.sm,
    alignItems: "center",
  },
  productImage: {
    width: 56,
    height: 56,
    borderRadius: SIZES.radiusSm,
    backgroundColor: COLORS.lightGray,
  },
  productInfo: { flex: 1, marginLeft: SIZES.sm },
  productTitle: { fontSize: 14, fontWeight: "600", color: COLORS.textPrimary },
  productCategory: { fontSize: 12, color: COLORS.textSecondary },
  productPrice: { fontSize: 14, fontWeight: "700", color: COLORS.primary, marginTop: 2 },
  productActions: { flexDirection: "row", alignItems: "center", gap: SIZES.sm },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: COLORS.lightGray,
  },
  toggleBtnActive: { backgroundColor: COLORS.success + "20" },
  toggleText: { fontSize: 11, fontWeight: "700", color: COLORS.gray },
  toggleTextActive: { color: COLORS.success },
});
