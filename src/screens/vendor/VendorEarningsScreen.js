import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { COLORS, SIZES } from "../../config/theme";

export default function VendorEarningsScreen({ navigation }) {
  const { user } = useAuth();
  const [bankInfo, setBankInfo] = useState({
    bankAccountNumber: user?.bankAccountNumber || "",
    bankAccountName: user?.bankAccountName || "",
    bankName: user?.bankName || "",
  });
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingBank, setSavingBank] = useState(false);

  const saveBankInfo = async () => {
    if (!bankInfo.bankAccountNumber || !bankInfo.bankAccountName || !bankInfo.bankName) {
      Alert.alert("Error", "All bank fields are required");
      return;
    }
    setSavingBank(true);
    try {
      await api.post(`/api/vendors/${user._id}/bank-info`, bankInfo);
      Alert.alert("Success", "Bank info saved");
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Failed to save");
    } finally {
      setSavingBank(false);
    }
  };

  const requestWithdrawal = async () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      Alert.alert("Error", "Enter a valid amount");
      return;
    }
    if (amount > (user?.availableBal || 0)) {
      Alert.alert("Error", "Insufficient balance");
      return;
    }
    setLoading(true);
    try {
      await api.post("/api/vendors/withdrawals", {
        vendorId: user._id,
        amount,
        storeName: user.storeName,
      });
      Alert.alert("Success", "Withdrawal request submitted");
      setWithdrawAmount("");
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Failed to request withdrawal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Earnings</Text>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>
            ₦{(user?.availableBal || 0).toLocaleString()}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bank Details</Text>
          <Input
            label="Bank Name"
            value={bankInfo.bankName}
            onChangeText={(t) => setBankInfo((b) => ({ ...b, bankName: t }))}
            placeholder="GTBank"
          />
          <Input
            label="Account Number"
            value={bankInfo.bankAccountNumber}
            onChangeText={(t) => setBankInfo((b) => ({ ...b, bankAccountNumber: t }))}
            placeholder="0123456789"
            keyboardType="numeric"
          />
          <Input
            label="Account Name"
            value={bankInfo.bankAccountName}
            onChangeText={(t) => setBankInfo((b) => ({ ...b, bankAccountName: t }))}
            placeholder="John Doe"
          />
          <Button title="Save Bank Info" onPress={saveBankInfo} loading={savingBank} variant="outline" />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Request Withdrawal</Text>
          <Input
            label="Amount (₦)"
            value={withdrawAmount}
            onChangeText={setWithdrawAmount}
            placeholder="Enter amount"
            keyboardType="numeric"
          />
          <Button title="Request Withdrawal" onPress={requestWithdrawal} loading={loading} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment History</Text>
          {(user?.paymentHistory || []).length === 0 ? (
            <Text style={styles.emptyText}>No transactions yet</Text>
          ) : (
            user.paymentHistory.slice(0, 20).map((tx, i) => (
              <View key={i} style={styles.txRow}>
                <View>
                  <Text style={styles.txType}>{tx.type}</Text>
                  <Text style={styles.txDate}>{new Date(tx.date).toLocaleDateString()}</Text>
                </View>
                <Text
                  style={[
                    styles.txAmount,
                    { color: tx.type === "credit" ? COLORS.success : COLORS.danger },
                  ]}
                >
                  {tx.type === "credit" ? "+" : "-"}₦{(tx.amount || 0).toLocaleString()}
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
    backgroundColor: COLORS.secondary,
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
  txType: { fontSize: 14, color: COLORS.textPrimary, textTransform: "capitalize" },
  txDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: "700" },
});
