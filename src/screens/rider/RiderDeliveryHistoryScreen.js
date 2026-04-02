import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import EmptyState from "../../components/EmptyState";
import { COLORS, SIZES } from "../../config/theme";

export default function RiderDeliveryHistoryScreen() {
  const { user } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDeliveries = async () => {
    try {
      const res = await api.get("/api/users/allUser");
      const users = res.data.message || [];
      const allOrders = users.flatMap((u) => u.orders || []);
      const myDeliveries = allOrders
        .filter((o) => o.rider === user.userName)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setDeliveries(myDeliveries);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDeliveries();
    setRefreshing(false);
  };

  const renderItem = ({ item }) => {
    const earnings = Math.round((item.deliveryFee || 0) * 0.5);
    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  item.currentStatus === "Delivered"
                    ? COLORS.success + "20"
                    : COLORS.warning + "20",
              },
            ]}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "600",
                color: item.currentStatus === "Delivered" ? COLORS.success : COLORS.warning,
              }}
            >
              {item.currentStatus}
            </Text>
          </View>
          <Text style={styles.earnings}>+₦{earnings.toLocaleString()}</Text>
        </View>
        <Text style={styles.address} numberOfLines={1}>📍 {item.Address}</Text>
        <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Delivery History</Text>
      <FlatList
        data={deliveries}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="bicycle-outline" title="No deliveries yet" message="Completed deliveries will show here." />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  title: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary, padding: SIZES.md, paddingBottom: 0 },
  list: { padding: SIZES.md },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: SIZES.xs },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  earnings: { fontSize: 15, fontWeight: "700", color: COLORS.success },
  address: { fontSize: 13, color: COLORS.textPrimary },
  date: { fontSize: 12, color: COLORS.textSecondary, marginTop: SIZES.xs },
});
