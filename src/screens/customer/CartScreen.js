import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import { COLORS, SIZES } from "../../config/theme";

export default function CartScreen({ navigation }) {
  const {
    items,
    subtotal,
    itemCount,
    updateQuantity,
    removeItem,
    clearCart,
    itemsByVendor,
    requiresPackType,
    packType,
    setPackType,
  } = useCart();

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState
          icon="cart-outline"
          title="Your cart is empty"
          message="Browse restaurants and add items to your cart."
        />
      </SafeAreaView>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.itemCard}>
      <Image source={{ uri: item.image }} style={styles.itemImage} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemVendor}>{item.vendorName}</Text>
        <Text style={styles.itemPrice}>₦{(item.price * item.quantity).toLocaleString()}</Text>
      </View>
      <View style={styles.qtyControls}>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => updateQuantity(item.productId, item.quantity - 1)}
        >
          <Ionicons name="remove" size={16} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => updateQuantity(item.productId, item.quantity + 1)}
        >
          <Ionicons name="add" size={16} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Cart ({itemCount})</Text>
        <TouchableOpacity onPress={() => {
          Alert.alert("Clear Cart", "Remove all items?", [
            { text: "Cancel" },
            { text: "Clear", style: "destructive", onPress: clearCart },
          ]);
        }}>
          <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.productId}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />

      {requiresPackType && (
        <View style={styles.packSection}>
          <Text style={styles.packLabel}>Select Pack Size:</Text>
          <View style={styles.packOptions}>
            {["small", "big"].map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.packChip, packType === type && styles.packChipActive]}
                onPress={() => setPackType(type)}
              >
                <Text style={[styles.packChipText, packType === type && styles.packChipTextActive]}>
                  {type.charAt(0).toUpperCase() + type.slice(1)} Pack
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>₦{subtotal.toLocaleString()}</Text>
        </View>
        <Button
          title="Proceed to Checkout"
          onPress={() => navigation.navigate("Checkout")}
          disabled={requiresPackType && !packType}
        />
      </View>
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
  title: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
  list: { padding: SIZES.md },
  itemCard: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.sm,
    marginBottom: SIZES.sm,
    alignItems: "center",
  },
  itemImage: { width: 60, height: 60, borderRadius: SIZES.radiusSm, backgroundColor: COLORS.lightGray },
  itemInfo: { flex: 1, marginLeft: SIZES.sm },
  itemName: { fontSize: 14, fontWeight: "600", color: COLORS.textPrimary },
  itemVendor: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  itemPrice: { fontSize: 14, fontWeight: "700", color: COLORS.primary, marginTop: 2 },
  qtyControls: { flexDirection: "row", alignItems: "center", gap: SIZES.sm },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: { fontSize: 15, fontWeight: "600", minWidth: 20, textAlign: "center" },
  packSection: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.sm },
  packLabel: { fontSize: 14, fontWeight: "600", marginBottom: SIZES.xs },
  packOptions: { flexDirection: "row", gap: SIZES.sm },
  packChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: SIZES.radiusSm,
    backgroundColor: COLORS.lightGray,
    alignItems: "center",
  },
  packChipActive: { backgroundColor: COLORS.primary },
  packChipText: { fontWeight: "500", color: COLORS.textSecondary },
  packChipTextActive: { color: COLORS.white },
  summary: {
    backgroundColor: COLORS.white,
    padding: SIZES.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: SIZES.md,
  },
  summaryLabel: { fontSize: 16, color: COLORS.textSecondary },
  summaryValue: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
});
