import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Button from "../../components/Button";
import { COLORS, SIZES } from "../../config/theme";

export default function RiderOrderDetailScreen({ navigation, route }) {
  const { order } = route.params;
  const earnings = Math.round((order.deliveryFee || 0) * 0.5);
  const vendorNames = [...new Set(order.packs?.map((p) => p.vendorName) || [])];

  const handleAcceptDelivery = () => {
    Alert.alert(
      "Accept Delivery",
      `You'll earn ₦${earnings.toLocaleString()} for this delivery.`,
      [
        { text: "Cancel" },
        {
          text: "Accept",
          onPress: () => {
            // Call backend to assign rider
            Alert.alert("Accepted!", "Navigate to vendor for pickup.");
          },
        },
      ]
    );
  };

  const handleUpdateStatus = (status) => {
    Alert.alert("Update Status", `Mark order as "${status}"?`, [
      { text: "Cancel" },
      {
        text: "Confirm",
        onPress: () => {
          Alert.alert("Updated", `Order marked as ${status}`);
          if (status === "Delivered") navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.earningsCard}>
          <Text style={styles.earningsLabel}>Your Earnings</Text>
          <Text style={styles.earningsAmount}>₦{earnings.toLocaleString()}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Info</Text>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={COLORS.primary} />
            <Text style={styles.infoText}>{order.Address}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={18} color={COLORS.primary} />
            <Text style={styles.infoText}>{order.PhoneNumber}</Text>
          </View>
          {order.deliveryNote && (
            <View style={styles.infoRow}>
              <Ionicons name="document-text-outline" size={18} color={COLORS.primary} />
              <Text style={styles.infoText}>{order.deliveryNote}</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pickup From</Text>
          {vendorNames.map((name, i) => (
            <View key={i} style={styles.vendorRow}>
              <Ionicons name="storefront-outline" size={18} color={COLORS.secondary} />
              <Text style={styles.vendorName}>{name}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          {order.packs?.map((pack, i) =>
            pack.items?.map((item, j) => (
              <View key={`${i}-${j}`} style={styles.itemRow}>
                <Text style={styles.itemName}>
                  {item.quantity}x {item.name}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* Action buttons based on order status */}
        {order.currentStatus === "Processing" &&
          (!order.rider || order.rider === "Not assigned") && (
            <Button title="Accept Delivery" onPress={handleAcceptDelivery} />
          )}

        {order.rider && order.rider !== "Not assigned" && order.currentStatus === "Processing" && (
          <Button
            title="Mark as Picked Up"
            onPress={() => handleUpdateStatus("Picked Up")}
          />
        )}

        {order.currentStatus === "Picked Up" && (
          <Button
            title="Mark as Delivered"
            onPress={() => handleUpdateStatus("Delivered")}
            style={{ backgroundColor: COLORS.success, borderColor: COLORS.success }}
          />
        )}
      </ScrollView>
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
  headerTitle: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
  scroll: { padding: SIZES.md },
  earningsCard: {
    backgroundColor: COLORS.success,
    borderRadius: SIZES.radius,
    padding: SIZES.lg,
    alignItems: "center",
    marginBottom: SIZES.md,
  },
  earningsLabel: { fontSize: 13, color: COLORS.white, opacity: 0.8 },
  earningsAmount: { fontSize: 32, fontWeight: "800", color: COLORS.white },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.md,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary, marginBottom: SIZES.sm },
  infoRow: { flexDirection: "row", alignItems: "center", gap: SIZES.sm, marginBottom: SIZES.sm },
  infoText: { fontSize: 14, color: COLORS.textPrimary, flex: 1 },
  vendorRow: { flexDirection: "row", alignItems: "center", gap: SIZES.sm, marginBottom: SIZES.xs },
  vendorName: { fontSize: 14, fontWeight: "500", color: COLORS.textPrimary },
  itemRow: { paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  itemName: { fontSize: 14, color: COLORS.textPrimary },
});
