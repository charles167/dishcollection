import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import api from "../../config/api";
import { getSocket } from "../../config/socket";
import { COLORS, SIZES } from "../../config/theme";
import EmptyState from "../../components/EmptyState";

export default function CustomerHomeScreen({ navigation }) {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const [vendors, setVendors] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [vendorRes, promoRes] = await Promise.all([
        api.get("/api/vendors/all"),
        api.get(`/api/promotions?university=${user.university}&status=active`),
      ]);
      const activeVendors = (vendorRes.data.vendors || vendorRes.data || []).filter(
        (v) => v.valid === true && v.Active
      );
      setVendors(activeVendors);
      setPromotions((promoRes.data || []).filter((p) => p.featured));
    } catch { /* ignore */ }
  }, [user.university]);

  useEffect(() => {
    fetchData();
    const socket = getSocket();
    if (socket) {
      socket.on("products:new", fetchData);
      socket.on("products:updated", fetchData);
      socket.on("promotions:new", fetchData);
      socket.on("promotions:updated", fetchData);
      return () => {
        socket.off("products:new", fetchData);
        socket.off("products:updated", fetchData);
        socket.off("promotions:new", fetchData);
        socket.off("promotions:updated", fetchData);
      };
    }
  }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const renderPromo = ({ item }) => (
    <TouchableOpacity style={styles.promoCard}>
      <Text style={styles.promoHeader}>{item.header}</Text>
      <Text style={styles.promoText} numberOfLines={2}>{item.text}</Text>
      <Text style={styles.promoDiscount}>{item.discount}% OFF</Text>
    </TouchableOpacity>
  );

  const renderVendor = ({ item }) => (
    <TouchableOpacity
      style={styles.vendorCard}
      onPress={() => navigation.navigate("VendorMenu", { vendor: item })}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.image }} style={styles.vendorImage} />
      <View style={styles.vendorInfo}>
        <Text style={styles.vendorName}>{item.storeName}</Text>
        <Text style={styles.vendorUni}>{item.university}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi, {user?.fullName?.split(" ")[0]} 👋</Text>
          <Text style={styles.balance}>
            Wallet: ₦{(user?.availableBal || 0).toLocaleString()}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.cartBtn}
          onPress={() => navigation.navigate("Cart")}
        >
          <Ionicons name="cart-outline" size={24} color={COLORS.textPrimary} />
          {itemCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{itemCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={vendors}
        keyExtractor={(item) => item._id}
        renderItem={renderVendor}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            {promotions.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>Featured Promotions</Text>
                <FlatList
                  data={promotions}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item._id}
                  renderItem={renderPromo}
                  style={{ marginBottom: SIZES.lg }}
                />
              </View>
            )}
            <Text style={styles.sectionTitle}>Restaurants</Text>
          </>
        }
        ListEmptyComponent={
          <EmptyState
            icon="restaurant-outline"
            title="No restaurants yet"
            message="No vendors available in your university right now."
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
    justifyContent: "space-between",
    alignItems: "center",
    padding: SIZES.md,
    paddingTop: SIZES.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  greeting: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary },
  balance: { fontSize: 14, color: COLORS.primary, fontWeight: "600", marginTop: 2 },
  cartBtn: { position: "relative", padding: SIZES.sm },
  badge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: COLORS.danger,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: COLORS.white, fontSize: 10, fontWeight: "700" },
  list: { padding: SIZES.md },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: SIZES.sm,
  },
  promoCard: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginRight: SIZES.sm,
    width: 220,
  },
  promoHeader: { fontSize: 16, fontWeight: "700", color: COLORS.white },
  promoText: { fontSize: 12, color: COLORS.white, opacity: 0.9, marginTop: 4 },
  promoDiscount: { fontSize: 20, fontWeight: "800", color: COLORS.white, marginTop: SIZES.sm },
  vendorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  vendorImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.lightGray,
  },
  vendorInfo: { flex: 1, marginLeft: SIZES.md },
  vendorName: { fontSize: 16, fontWeight: "600", color: COLORS.textPrimary },
  vendorUni: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
});
