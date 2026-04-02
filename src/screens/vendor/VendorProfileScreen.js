import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { COLORS, SIZES } from "../../config/theme";

export default function VendorProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure?", [
      { text: "Cancel" },
      { text: "Logout", style: "destructive", onPress: logout },
    ]);
  };

  const menuItems = [
    { icon: "cash-outline", label: "Earnings & Withdrawals", onPress: () => navigation.navigate("VendorEarnings") },
    { icon: "card-outline", label: "Bank Details", onPress: () => navigation.navigate("VendorEarnings") },
    { icon: "pricetag-outline", label: "Promotions", onPress: () => {} },
    { icon: "notifications-outline", label: "Notifications", onPress: () => {} },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {user?.image ? (
          <Image source={{ uri: user.image }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Ionicons name="storefront-outline" size={32} color={COLORS.white} />
          </View>
        )}
        <Text style={styles.name}>{user?.storeName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.uni}>{user?.university}</Text>
        <Text style={styles.balance}>
          ₦{(user?.availableBal || 0).toLocaleString()}
        </Text>
      </View>

      <View style={styles.menu}>
        {menuItems.map((item, i) => (
          <TouchableOpacity key={i} style={styles.menuItem} onPress={item.onPress}>
            <Ionicons name={item.icon} size={22} color={COLORS.textPrimary} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.gray} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color={COLORS.danger} />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { alignItems: "center", paddingVertical: SIZES.xl, backgroundColor: COLORS.white },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.lightGray },
  avatarPlaceholder: { backgroundColor: COLORS.secondary, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary, marginTop: SIZES.sm },
  email: { fontSize: 14, color: COLORS.textSecondary },
  uni: { fontSize: 13, color: COLORS.primary, fontWeight: "500", marginTop: 2 },
  balance: { fontSize: 18, fontWeight: "700", color: COLORS.primary, marginTop: SIZES.xs },
  menu: { backgroundColor: COLORS.white, marginTop: SIZES.md, paddingHorizontal: SIZES.md },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  menuLabel: { flex: 1, fontSize: 15, color: COLORS.textPrimary, marginLeft: SIZES.md },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: SIZES.xl,
    paddingVertical: 16,
    gap: SIZES.sm,
  },
  logoutText: { fontSize: 16, fontWeight: "600", color: COLORS.danger },
});
