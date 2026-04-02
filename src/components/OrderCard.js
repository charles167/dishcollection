import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../config/theme";

const STATUS_CONFIG = {
  Pending: { color: COLORS.warning, icon: "time-outline" },
  Processing: { color: COLORS.info, icon: "restaurant-outline" },
  "Picked Up": { color: COLORS.primary, icon: "bicycle-outline" },
  "On the Way": { color: COLORS.primary, icon: "navigate-outline" },
  Delivered: { color: COLORS.success, icon: "checkmark-circle-outline" },
  Rejected: { color: COLORS.danger, icon: "close-circle-outline" },
};

export default function OrderCard({ order, onPress }) {
  const config = STATUS_CONFIG[order.currentStatus] || STATUS_CONFIG.Pending;
  const totalItems = order.packs?.reduce(
    (sum, pack) => sum + (pack.items?.length || 0),
    0
  ) || 0;
  const total = (order.subtotal || 0) + (order.serviceFee || 0) + (order.deliveryFee || 0);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={[styles.statusBadge, { backgroundColor: config.color + "20" }]}>
          <Ionicons name={config.icon} size={14} color={config.color} />
          <Text style={[styles.statusText, { color: config.color }]}>
            {order.currentStatus}
          </Text>
        </View>
        <Text style={styles.date}>
          {new Date(order.createdAt).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.items}>
          {totalItems} item{totalItems !== 1 ? "s" : ""} •{" "}
          {order.packs?.length || 0} pack{(order.packs?.length || 0) !== 1 ? "s" : ""}
        </Text>
        <Text style={styles.address} numberOfLines={1}>
          {order.Address}
        </Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.total}>₦{total.toLocaleString()}</Text>
        <Ionicons name="chevron-forward" size={18} color={COLORS.gray} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: { fontSize: 12, fontWeight: "600" },
  date: { fontSize: 12, color: COLORS.textSecondary },
  body: { marginBottom: SIZES.sm },
  items: { fontSize: 14, fontWeight: "500", color: COLORS.textPrimary },
  address: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    paddingTop: SIZES.sm,
  },
  total: { fontSize: 16, fontWeight: "700", color: COLORS.primary },
});
