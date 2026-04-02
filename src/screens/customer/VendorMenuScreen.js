import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../config/api";
import { useCart } from "../../context/CartContext";
import ProductCard from "../../components/ProductCard";
import { COLORS, SIZES } from "../../config/theme";

const CATEGORIES = ["All", "Carbohydrate", "Protein", "Drinks", "Pastries", "Packs"];

export default function VendorMenuScreen({ navigation, route }) {
  const { vendor } = route.params;
  const { addItem, itemCount } = useCart();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get(`/api/vendors/allProduct?vendorId=${vendor._id}`);
      setProducts(res.data.products || res.data || []);
    } catch { /* ignore */ }
    setLoading(false);
  };

  const filtered =
    category === "All"
      ? products
      : products.filter((p) => p.category === category);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.vendorHeader}>
          <Image source={{ uri: vendor.image }} style={styles.vendorImg} />
          <Text style={styles.vendorName}>{vendor.storeName}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate("Cart")}>
          <Ionicons name="cart-outline" size={24} color={COLORS.textPrimary} />
          {itemCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{itemCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        style={styles.categories}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catChip, category === item && styles.catChipActive]}
            onPress={() => setCategory(item)}
          >
            <Text style={[styles.catText, category === item && styles.catTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtered}
        numColumns={2}
        keyExtractor={(item) => item._id}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onAddToCart={() =>
              addItem({
                productId: item._id,
                name: item.title,
                price: item.price,
                image: item.image,
                vendorId: vendor._id,
                vendorName: vendor.storeName,
                category: item.category,
              })
            }
          />
        )}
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
  vendorHeader: { flexDirection: "row", alignItems: "center", gap: SIZES.sm },
  vendorImg: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.lightGray },
  vendorName: { fontSize: 16, fontWeight: "600", color: COLORS.textPrimary },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: COLORS.danger,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: COLORS.white, fontSize: 9, fontWeight: "700" },
  categories: { paddingHorizontal: SIZES.md, paddingVertical: SIZES.sm },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.lightGray,
    marginRight: SIZES.sm,
  },
  catChipActive: { backgroundColor: COLORS.primary },
  catText: { fontSize: 13, color: COLORS.textSecondary },
  catTextActive: { color: COLORS.white, fontWeight: "600" },
  list: { padding: SIZES.md },
  row: { justifyContent: "space-between" },
});
