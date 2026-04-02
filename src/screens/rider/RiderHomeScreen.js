import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import { getSocket, joinRoom } from "../../config/socket";
import { COLORS, SIZES } from "../../config/theme";

export default function RiderHomeScreen({ navigation }) {
  const { user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState([]);
  const [activeDelivery, setActiveDelivery] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get("/api/users/allUser");
      const users = res.data.message || [];
      const allOrders = users.flatMap((u) => u.orders || []);

      // Available = Processing status, from rider's university, no rider assigned
      const available = allOrders.filter(
        (o) =>
          o.university === user.university &&
          o.currentStatus === "Processing" &&
          (o.rider === "Not assigned" || !o.rider)
      );

      // Active = Assigned to this rider and not delivered
      const active = allOrders.find(
        (o) => o.rider === user.userName && o.currentStatus !== "Delivered"
      );

      setAvailableOrders(available);
      setActiveDelivery(active || null);
    } catch { /* ignore */ }
  }, [user.university, user.userName]);

  useEffect(() => {
    fetchOrders();
    joinRoom(`rider:${user.university}`);

    const socket = getSocket();
    if (socket) {
      socket.on("orders:new", fetchOrders);
      return () => socket.off("orders:new", fetchOrders);
    }
  }, [fetchOrders, user.university]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const renderOrder = ({ item }) => {
    const total = (item.subtotal || 0) + (item.serviceFee || 0) + (item.deliveryFee || 0);
    const vendorNames = [...new Set(item.packs?.map((p) => p.vendorName) || [])];

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => navigation.navigate("RiderOrderDetail", { order: item })}
        activeOpacity={0.7}
      >
        <View style={styles.orderHeader}>
          <View style={styles.feeBadge}>
            <Text style={styles.feeText}>
              ₦{Math.round((item.deliveryFee || 0) * 0.5).toLocaleString()} earn
            </Text>
          </View>
          <Text style={styles.orderTime}>
            {new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>
        <Text style={styles.orderAddress} numberOfLines={1}>📍 {item.Address}</Text>
        <Text style={styles.orderVendors}>
          🏪 {vendorNames.join(", ")}
        </Text>
        {item.deliveryNote && (
          <Text style={styles.orderNote} numberOfLines={1}>📝 {item.deliveryNote}</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi, {user?.userName} 🛵</Text>
          <Text style={styles.balance}>
            Earnings: ₦{(user?.availableBal || 0).toLocaleString()}
          </Text>
        </View>
      </View>

      {activeDelivery && (
        <TouchableOpacity
          style={styles.activeCard}
          onPress={() => navigation.navigate("RiderOrderDetail", { order: activeDelivery })}
        >
          <Ionicons name="bicycle" size={24} color={COLORS.white} />
          <View style={{ flex: 1, marginLeft: SIZES.sm }}>
            <Text style={styles.activeLabel}>Active Delivery</Text>
            <Text style={styles.activeAddress} numberOfLines={1}>
              {activeDelivery.Address}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>
      )}

      <FlatList
        data={availableOrders}
        keyExtractor={(item) => item._id}
        renderItem={renderOrder}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>
            Available Deliveries ({availableOrders.length})
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bicycle-outline" size={48} color={COLORS.lightGray} />
            <Text style={styles.emptyText}>No deliveries available</Text>
            <Text style={styles.emptySubtext}>Pull down to refresh</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    padding: SIZES.md,
    paddingTop: SIZES.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  greeting: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary },
  balance: { fontSize: 14, color: COLORS.success, fontWeight: "600", marginTop: 2 },
  activeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    margin: SIZES.md,
    padding: SIZES.md,
    borderRadius: SIZES.radius,
  },
  activeLabel: { fontSize: 12, color: COLORS.white, opacity: 0.8 },
  activeAddress: { fontSize: 14, fontWeight: "600", color: COLORS.white },
  list: { padding: SIZES.md },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: COLORS.textPrimary, marginBottom: SIZES.sm },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.success,
  },
  orderHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: SIZES.xs },
  feeBadge: {
    backgroundColor: COLORS.success + "20",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  feeText: { fontSize: 12, fontWeight: "700", color: COLORS.success },
  orderTime: { fontSize: 12, color: COLORS.textSecondary },
  orderAddress: { fontSize: 14, color: COLORS.textPrimary, marginBottom: 2 },
  orderVendors: { fontSize: 13, color: COLORS.textSecondary },
  orderNote: { fontSize: 12, color: COLORS.textSecondary, fontStyle: "italic", marginTop: 2 },
  empty: { alignItems: "center", paddingVertical: SIZES.xxl },
  emptyText: { fontSize: 16, fontWeight: "600", color: COLORS.gray, marginTop: SIZES.sm },
  emptySubtext: { fontSize: 13, color: COLORS.textSecondary, marginTop: SIZES.xs },
});
