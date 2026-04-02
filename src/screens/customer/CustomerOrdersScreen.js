import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import { getSocket } from "../../config/socket";
import OrderCard from "../../components/OrderCard";
import EmptyState from "../../components/EmptyState";
import { COLORS, SIZES } from "../../config/theme";

const TABS = ["All", "Pending", "Processing", "Delivered"];

export default function CustomerOrdersScreen({ navigation }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get("/api/users/allUser");
      const users = res.data.message || [];
      const me = users.find((u) => u._id === user._id);
      if (me?.orders) {
        // Orders are populated from the User model
        setOrders(me.orders.reverse());
      }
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

  const filtered =
    activeTab === "All"
      ? orders
      : orders.filter((o) => o.currentStatus === activeTab);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Orders</Text>

      <FlatList
        horizontal
        data={TABS}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        style={styles.tabs}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.tab, activeTab === item && styles.tabActive]}
            onPress={() => setActiveTab(item)}
          >
            <Text style={[styles.tabText, activeTab === item && styles.tabTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() => navigation.navigate("OrderDetail", { order: item })}
          />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="receipt-outline" title="No orders" message="Your orders will appear here." />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  title: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary, padding: SIZES.md, paddingBottom: 0 },
  tabs: { paddingHorizontal: SIZES.md, paddingVertical: SIZES.sm },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.lightGray,
    marginRight: SIZES.sm,
  },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 13, color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.white, fontWeight: "600" },
  list: { padding: SIZES.md },
});
