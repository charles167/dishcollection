import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../../config/theme";

const STATUS_STEPS = ["Pending", "Processing", "Picked Up", "Delivered"];

export default function OrderDetailScreen({ navigation, route }) {
  const { order } = route.params;
  const currentStep = STATUS_STEPS.indexOf(order.currentStatus);
  const total = (order.subtotal || 0) + (order.serviceFee || 0) + (order.deliveryFee || 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Status Tracker */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Status</Text>
          <View style={styles.tracker}>
            {STATUS_STEPS.map((step, i) => (
              <View key={step} style={styles.step}>
                <View
                  style={[
                    styles.stepDot,
                    i <= currentStep && styles.stepDotActive,
                    order.currentStatus === "Rejected" && styles.stepDotRejected,
                  ]}
                >
                  {i <= currentStep && (
                    <Ionicons name="checkmark" size={12} color={COLORS.white} />
                  )}
                </View>
                <Text
                  style={[styles.stepLabel, i <= currentStep && styles.stepLabelActive]}
                >
                  {step}
                </Text>
                {i < STATUS_STEPS.length - 1 && (
                  <View style={[styles.stepLine, i < currentStep && styles.stepLineActive]} />
                )}
              </View>
            ))}
          </View>
          {order.rider && order.rider !== "Not assigned" && (
            <Text style={styles.riderInfo}>Rider: {order.rider}</Text>
          )}
        </View>

        {/* Delivery Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Info</Text>
          <Text style={styles.infoText}>📍 {order.Address}</Text>
          <Text style={styles.infoText}>📞 {order.PhoneNumber}</Text>
          {order.deliveryNote && (
            <Text style={styles.infoText}>📝 {order.deliveryNote}</Text>
          )}
        </View>

        {/* Packs / Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          {order.packs?.map((pack, i) => (
            <View key={i} style={styles.pack}>
              <View style={styles.packHeader}>
                <Text style={styles.packVendor}>{pack.vendorName}</Text>
                <View
                  style={[
                    styles.packStatus,
                    {
                      backgroundColor:
                        pack.accepted === true
                          ? COLORS.success + "20"
                          : pack.accepted === false
                          ? COLORS.danger + "20"
                          : COLORS.warning + "20",
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "600",
                      color:
                        pack.accepted === true
                          ? COLORS.success
                          : pack.accepted === false
                          ? COLORS.danger
                          : COLORS.warning,
                    }}
                  >
                    {pack.accepted === true
                      ? "Accepted"
                      : pack.accepted === false
                      ? "Rejected"
                      : "Pending"}
                  </Text>
                </View>
              </View>
              {pack.items?.map((item, j) => (
                <View key={j} style={styles.packItem}>
                  {item.image && (
                    <Image source={{ uri: item.image }} style={styles.packItemImage} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.packItemName}>
                      {item.quantity}x {item.name}
                    </Text>
                  </View>
                  <Text style={styles.packItemPrice}>
                    ₦{((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* Pricing */}
        <View style={styles.section}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>₦{(order.subtotal || 0).toLocaleString()}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Delivery Fee</Text>
            <Text style={styles.priceValue}>₦{(order.deliveryFee || 0).toLocaleString()}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Service Fee</Text>
            <Text style={styles.priceValue}>₦{(order.serviceFee || 0).toLocaleString()}</Text>
          </View>
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₦{total.toLocaleString()}</Text>
          </View>
        </View>

        <Text style={styles.dateText}>
          Ordered: {new Date(order.createdAt).toLocaleString()}
        </Text>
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
  section: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.md,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary, marginBottom: SIZES.sm },
  tracker: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  step: { alignItems: "center", flex: 1 },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotActive: { backgroundColor: COLORS.success },
  stepDotRejected: { backgroundColor: COLORS.danger },
  stepLabel: { fontSize: 10, color: COLORS.textSecondary, marginTop: 4, textAlign: "center" },
  stepLabelActive: { color: COLORS.success, fontWeight: "600" },
  stepLine: {
    position: "absolute",
    top: 12,
    left: "60%",
    right: "-40%",
    height: 2,
    backgroundColor: COLORS.lightGray,
  },
  stepLineActive: { backgroundColor: COLORS.success },
  riderInfo: { fontSize: 14, color: COLORS.primary, fontWeight: "500", marginTop: SIZES.sm },
  infoText: { fontSize: 14, color: COLORS.textPrimary, marginBottom: SIZES.xs },
  pack: { marginBottom: SIZES.sm, paddingBottom: SIZES.sm, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  packHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: SIZES.xs },
  packVendor: { fontSize: 14, fontWeight: "600", color: COLORS.primary },
  packStatus: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  packItem: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  packItemImage: { width: 32, height: 32, borderRadius: 6, marginRight: SIZES.sm, backgroundColor: COLORS.lightGray },
  packItemName: { fontSize: 13, color: COLORS.textPrimary },
  packItemPrice: { fontSize: 13, fontWeight: "500", color: COLORS.textPrimary },
  priceRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: SIZES.xs },
  priceLabel: { fontSize: 14, color: COLORS.textSecondary },
  priceValue: { fontSize: 14, color: COLORS.textPrimary },
  totalRow: { borderTopWidth: 1, borderTopColor: COLORS.lightGray, paddingTop: SIZES.sm, marginTop: SIZES.xs },
  totalLabel: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
  totalValue: { fontSize: 16, fontWeight: "700", color: COLORS.primary },
  dateText: { fontSize: 12, color: COLORS.textSecondary, textAlign: "center", marginBottom: SIZES.lg },
});
