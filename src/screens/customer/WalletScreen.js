import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Alert,
  ScrollView,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/Input";
import Button from "../../components/Button";
import api from "../../config/api";
import { COLORS, SIZES } from "../../config/theme";

export default function WalletScreen() {
  const { user, updateUser } = useAuth();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddFunds = async () => {
    const num = parseFloat(amount);
    if (!num || num <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    // In production, this would open Paystack checkout
    // For now, we call the verify endpoint after Paystack returns a reference
    Alert.alert(
      "Paystack Payment",
      `You'll be redirected to pay ₦${num.toLocaleString()} via Paystack.\n\nIntegrate react-native-paystack-webview here.`,
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Wallet</Text>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>
            ₦{(user?.availableBal || 0).toLocaleString()}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add Funds</Text>
          <Input
            label="Amount (₦)"
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter amount"
            keyboardType="numeric"
          />
          <Button title="Top Up via Paystack" onPress={handleAddFunds} loading={loading} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment History</Text>
          {(user?.paymentHistory || []).length === 0 ? (
            <Text style={styles.emptyText}>No transactions yet</Text>
          ) : (
            user.paymentHistory.slice(0, 20).map((tx, i) => (
              <View key={i} style={styles.txRow}>
                <View>
                  <Text style={styles.txDesc}>{tx.description || tx.type}</Text>
                  <Text style={styles.txDate}>
                    {new Date(tx.date).toLocaleDateString()}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.txAmount,
                    { color: tx.type === "credit" ? COLORS.success : COLORS.danger },
                  ]}
                >
                  {tx.type === "credit" ? "+" : "-"}₦{Math.abs(tx.price || tx.amount || 0).toLocaleString()}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.md },
  title: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary, marginBottom: SIZES.lg },
  balanceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.xl,
    alignItems: "center",
    marginBottom: SIZES.lg,
  },
  balanceLabel: { fontSize: 14, color: COLORS.white, opacity: 0.8 },
  balanceAmount: { fontSize: 36, fontWeight: "800", color: COLORS.white, marginTop: SIZES.xs },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.md,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary, marginBottom: SIZES.md },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: "center", paddingVertical: SIZES.lg },
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  txDesc: { fontSize: 14, color: COLORS.textPrimary },
  txDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: "700" },
});
