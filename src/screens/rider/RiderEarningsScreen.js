import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  FlatList,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { COLORS, SIZES } from "../../config/theme";

export default function RiderEarningsScreen() {
  const { user } = useAuth();
  const [bankInfo, setBankInfo] = useState({
    accountNumber: user?.accountNumber || "",
    accountName: user?.accountName || "",
    bank: user?.bank || "",
  });
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingBank, setSavingBank] = useState(false);

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    try {
      const res = await api.get("/api/riders/withdraw");
      const mine = (res.data || []).filter((w) => w.riderId === user._id);
      setWithdrawals(mine);
    } catch { /* ignore */ }
  };

  const saveBankInfo = async () => {
    if (!bankInfo.accountNumber || !bankInfo.accountName || !bankInfo.bank) {
      Alert.alert("Error", "All bank fields are required");
      return;
    }
    setSavingBank(true);
    try {
      await api.patch(`/api/riders/${user._id}/account`, bankInfo);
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
      await api.post("/api/riders/withdraw", {
        riderId: user._id,
        riderName: user.userName,
        amount,
      });
      Alert.alert("Success", "Withdrawal request submitted");
      setWithdrawAmount("");
      fetchWithdrawals();
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Failed to request");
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
            value={bankInfo.bank}
            onChangeText={(t) => setBankInfo((b) => ({ ...b, bank: t }))}
            placeholder="GTBank"
          />
          <Input
            label="Account Number"
            value={bankInfo.accountNumber}
            onChangeText={(t) => setBankInfo((b) => ({ ...b, accountNumber: t }))}
            placeholder="0123456789"
            keyboardType="numeric"
          />
          <Input
            label="Account Name"
            value={bankInfo.accountName}
            onChangeText={(t) => setBankInfo((b) => ({ ...b, accountName: t }))}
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
          <Text style={styles.sectionTitle}>Withdrawal History</Text>
          {withdrawals.length === 0 ? (
            <Text style={styles.emptyText}>No withdrawals yet</Text>
          ) : (
            withdrawals.map((w, i) => (
              <View key={i} style={styles.wRow}>
                <View>
                  <Text style={styles.wAmount}>₦{(w.amount || 0).toLocaleString()}</Text>
                  <Text style={styles.wDate}>{new Date(w.date || w.createdAt).toLocaleDateString()}</Text>
                </View>
                <View
                  style={[
                    styles.wStatus,
                    {
                      backgroundColor:
                        w.status === true
                          ? COLORS.success + "20"
                          : w.status === false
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
                        w.status === true
                          ? COLORS.success
                          : w.status === false
                          ? COLORS.danger
                          : COLORS.warning,
                    }}
                  >
                    {w.status === true ? "Approved" : w.status === false ? "Rejected" : "Pending"}
                  </Text>
                </View>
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
    backgroundColor: COLORS.success,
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
  wRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  wAmount: { fontSize: 15, fontWeight: "600", color: COLORS.textPrimary },
  wDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  wStatus: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
});
