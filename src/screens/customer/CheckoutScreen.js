import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from "react-native";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import api from "../../config/api";
import { COLORS, SIZES } from "../../config/theme";

export default function CheckoutScreen({ navigation }) {
  const { user, updateUser } = useAuth();
  const { items, subtotal, itemsByVendor, packType, clearCart, requiresPackType } = useCart();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [vendorNote, setVendorNote] = useState("");
  const [deliveryFees, setDeliveryFees] = useState({});
  const [packPrices, setPackPrices] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    const vendorIds = Object.keys(itemsByVendor);
    const fees = {};
    const prices = {};
    await Promise.all(
      vendorIds.map(async (vid) => {
        try {
          const [feeRes, priceRes] = await Promise.all([
            api.get(`/api/delivery/${vid}`),
            api.get(`/api/pack-prices/${vid}`),
          ]);
          fees[vid] = feeRes.data;
          prices[vid] = priceRes.data;
        } catch { /* ignore */ }
      })
    );
    setDeliveryFees(fees);
    setPackPrices(prices);
  };

  const totalDeliveryFee = Object.values(deliveryFees).reduce(
    (sum, f) => sum + (f?.minimumDeliveryFee || 0),
    0
  );

  const packSurcharge = requiresPackType
    ? Object.values(packPrices).reduce((sum, p) => {
        if (!p) return sum;
        return sum + (packType === "big" ? p.bigPackPrice || 0 : p.smallPackPrice || 0);
      }, 0)
    : 0;

  const serviceFee = 100; // Fixed service fee
  const total = subtotal + totalDeliveryFee + serviceFee + packSurcharge;

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      Alert.alert("Error", "Please enter a delivery address");
      return;
    }
    if (!phone.trim()) {
      Alert.alert("Error", "Please enter your phone number");
      return;
    }
    if ((user.availableBal || 0) < total) {
      Alert.alert(
        "Insufficient Balance",
        `You need ₦${total.toLocaleString()} but only have ₦${(user.availableBal || 0).toLocaleString()}. Please top up your wallet.`,
        [
          { text: "Cancel" },
          { text: "Top Up", onPress: () => navigation.navigate("Wallet") },
        ]
      );
      return;
    }

    // Build packs from items grouped by vendor
    const packs = Object.values(itemsByVendor).map((group) => ({
      name: `Pack from ${group.vendorName}`,
      vendorName: group.vendorName,
      vendorId: group.vendorId,
      packType: requiresPackType ? packType : null,
      items: group.items.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        vendorName: item.vendorName,
        vendorId: item.vendorId,
      })),
    }));

    setLoading(true);
    try {
      const res = await api.post("/api/users/add-order", {
        subtotal,
        serviceFee,
        deliveryFee: totalDeliveryFee,
        university: user.university,
        Address: address,
        PhoneNumber: phone,
        deliveryNote,
        vendorNote,
        packs,
      });

      updateUser({ availableBal: (user.availableBal || 0) - total });
      clearCart();

      Alert.alert("Order Placed!", "Your order has been submitted successfully.", [
        { text: "OK", onPress: () => navigation.navigate("CustomerTabs", { screen: "Orders" }) },
      ]);
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Checkout</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Details</Text>
          <Input
            label="Delivery Address"
            value={address}
            onChangeText={setAddress}
            placeholder="Enter your delivery address"
          />
          <Input
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            placeholder="08012345678"
            keyboardType="phone-pad"
          />
          <Input
            label="Delivery Note (optional)"
            value={deliveryNote}
            onChangeText={setDeliveryNote}
            placeholder="Instructions for rider"
            multiline
          />
          <Input
            label="Vendor Note (optional)"
            value={vendorNote}
            onChangeText={setVendorNote}
            placeholder="Special requests for vendor"
            multiline
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {Object.values(itemsByVendor).map((group) => (
            <View key={group.vendorId} style={styles.vendorGroup}>
              <Text style={styles.vendorGroupName}>{group.vendorName}</Text>
              {group.items.map((item) => (
                <View key={item.productId} style={styles.summaryItem}>
                  <Text style={styles.summaryItemName}>
                    {item.quantity}x {item.name}
                  </Text>
                  <Text style={styles.summaryItemPrice}>
                    ₦{(item.price * item.quantity).toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        <View style={styles.totalSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>₦{subtotal.toLocaleString()}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Delivery Fee</Text>
            <Text style={styles.totalValue}>₦{totalDeliveryFee.toLocaleString()}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Service Fee</Text>
            <Text style={styles.totalValue}>₦{serviceFee.toLocaleString()}</Text>
          </View>
          {packSurcharge > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Pack ({packType})</Text>
              <Text style={styles.totalValue}>₦{packSurcharge.toLocaleString()}</Text>
            </View>
          )}
          <View style={[styles.totalRow, styles.grandTotal]}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>₦{total.toLocaleString()}</Text>
          </View>
          <Text style={styles.walletInfo}>
            Wallet Balance: ₦{(user?.availableBal || 0).toLocaleString()}
          </Text>
        </View>

        <Button
          title="Place Order"
          onPress={handlePlaceOrder}
          loading={loading}
          style={{ marginTop: SIZES.md }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.md },
  title: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary, marginBottom: SIZES.lg },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.md,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: SIZES.md, color: COLORS.textPrimary },
  vendorGroup: { marginBottom: SIZES.sm },
  vendorGroupName: { fontSize: 14, fontWeight: "600", color: COLORS.primary, marginBottom: SIZES.xs },
  summaryItem: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  summaryItemName: { fontSize: 14, color: COLORS.textPrimary },
  summaryItemPrice: { fontSize: 14, color: COLORS.textPrimary },
  totalSection: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
  },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: SIZES.sm },
  totalLabel: { fontSize: 14, color: COLORS.textSecondary },
  totalValue: { fontSize: 14, fontWeight: "500", color: COLORS.textPrimary },
  grandTotal: {
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    paddingTop: SIZES.sm,
    marginTop: SIZES.xs,
  },
  grandTotalLabel: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
  grandTotalValue: { fontSize: 18, fontWeight: "700", color: COLORS.primary },
  walletInfo: { fontSize: 13, color: COLORS.textSecondary, textAlign: "right", marginTop: SIZES.xs },
});
