import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  Switch,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import { getSocket } from "../../config/socket";
import { COLORS, SIZES } from "../../config/theme";

export default function VendorHomeScreen({ navigation }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ pending: 0, processing: 0, delivered: 0, total: 0 });

  const fetchOrders = useCallback(async () => {
    try {
      // Get all users to find orders for this vendor
      const res = await api.get("/api/users/allUser");
      const users = res.data.message || [];
      const allOrders = users.flatMap((u) => u.orders || []);
      // Filter orders that have packs from this vendor
      const myOrders = allOrders.filter((o) =>
        o.packs?.some((p) => p.vendorId === user._id)
      );
      myOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(myOrders);

      setStats({
        pending: myOrders.filter((o) => o.currentStatus === "Pending").length,
        processing: myOrders.filter((o) => o.currentStatus === "Processing").length,
        delivered: myOrders.filter((o) => o.currentStatus === "Delivered").length,
        total: myOrders.length,
      });
    } catch { /* ignore */ }
  }, [user._id]);

  useEffect(() => {
    fetchOrders();
    const socket = getSocket();
    if (socket) {
      socket.on("orders:new", fetchOrders);
      return () => socket.off("orders:new", fetchOrders);
    }
  }, [fetchOrders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const pendingOrders = orders.filter((o) => o.currentStatus === "Pending");

  const StatCard = ({ label, value, color, icon }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.storeName}>{user?.storeName}</Text>
          <Text style={styles.balance}>
            Balance: ₦{(user?.availableBal || 0).toLocaleString()}
          </Text>
        </View>
      </View>

      <FlatList
        data={pendingOrders}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <View style={styles.statsRow}>
              <StatCard label="Pending" value={stats.pending} color={COLORS.warning} icon="time-outline" />
              <StatCard label="Active" value={stats.processing} color={COLORS.info} icon="restaurant-outline" />
              <StatCard label="Done" value={stats.delivered} color={COLORS.success} icon="checkmark-circle-outline" />
            </View>
            <Text style={styles.sectionTitle}>
              Pending Orders ({pendingOrders.length})
            </Text>
          </>
        }
        renderItem={({ item }) => (
          <VendorOrderItem
            order={item}
            vendorId={user._id}
            onPress={() => navigation.navigate("VendorOrderDetail", { order: item })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="restaurant-outline" size={48} color={COLORS.lightGray} />
            <Text style={styles.emptyText}>No pending orders</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function VendorOrderItem({ order, vendorId, onPress }) {
  const myPacks = order.packs?.filter((p) => p.vendorId === vendorId) || [];
  const totalItems = myPacks.reduce((sum, p) => sum + (p.items?.length || 0), 0);

  return (
    <View style={viStyles.card}>
      <View style={viStyles.row}>
        <Text style={viStyles.time}>
          {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
        <Text style={viStyles.items}>{totalItems} item{totalItems !== 1 ? "s" : ""}</Text>
      </View>
      <Text style={viStyles.address} numberOfLines={1}>📍 {order.Address}</Text>
      {order.vendorNote && (
        <Text style={viStyles.note} numberOfLines={1}>📝 {order.vendorNote}</Text>
      )}
      <View style={viStyles.actions}>
        <View style={viStyles.packBtn}>
          <Text style={viStyles.packBtnText} onPress={onPress}>View Details</Text>
        </View>
      </View>
    </View>
  );
}

const viStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: SIZES.xs },
  time: { fontSize: 13, color: COLORS.textSecondary },
  items: { fontSize: 13, fontWeight: "600", color: COLORS.primary },
  address: { fontSize: 13, color: COLORS.textPrimary, marginBottom: 2 },
  note: { fontSize: 12, color: COLORS.textSecondary, fontStyle: "italic" },
  actions: { flexDirection: "row", justifyContent: "flex-end", marginTop: SIZES.sm },
  packBtn: {
    backgroundColor: COLORS.primary + "15",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  packBtnText: { fontSize: 13, fontWeight: "600", color: COLORS.primary },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    padding: SIZES.md,
    paddingTop: SIZES.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  storeName: { fontSize: 22, fontWeight: "700", color: COLORS.textPrimary },
  balance: { fontSize: 14, color: COLORS.primary, fontWeight: "600", marginTop: 2 },
  list: { padding: SIZES.md },
  statsRow: { flexDirection: "row", gap: SIZES.sm, marginBottom: SIZES.lg },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.sm,
    alignItems: "center",
    borderLeftWidth: 3,
  },
  statValue: { fontSize: 22, fontWeight: "800", marginTop: 4 },
  statLabel: { fontSize: 11, color: COLORS.textSecondary },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: COLORS.textPrimary, marginBottom: SIZES.sm },
  empty: { alignItems: "center", paddingVertical: SIZES.xxl },
  emptyText: { fontSize: 15, color: COLORS.gray, marginTop: SIZES.sm },
});
