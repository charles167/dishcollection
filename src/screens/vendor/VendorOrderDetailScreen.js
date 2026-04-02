import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../config/api";
import Button from "../../components/Button";
import { COLORS, SIZES } from "../../config/theme";

export default function VendorOrderDetailScreen({ navigation, route }) {
  const { order } = route.params;

  const handleAcceptPack = async (packIndex) => {
    try {
      // This would call your backend to accept the specific pack
      Alert.alert("Success", "Pack accepted!");
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", "Failed to accept pack");
    }
  };

  const handleRejectPack = async (packIndex) => {
    Alert.alert("Reject Pack", "Are you sure you want to reject this pack?", [
      { text: "Cancel" },
      {
        text: "Reject",
        style: "destructive",
        onPress: async () => {
          try {
            Alert.alert("Rejected", "Pack has been rejected.");
            navigation.goBack();
          } catch {
            Alert.alert("Error", "Failed to reject pack");
          }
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
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Info</Text>
          <Text style={styles.info}>📍 {order.Address}</Text>
          <Text style={styles.info}>📞 {order.PhoneNumber}</Text>
          {order.vendorNote && <Text style={styles.info}>📝 {order.vendorNote}</Text>}
          <Text style={styles.info}>
            🕐 {new Date(order.createdAt).toLocaleString()}
          </Text>
        </View>

        {order.packs?.map((pack, i) => (
          <View key={i} style={styles.section}>
            <Text style={styles.packTitle}>{pack.vendorName}'s Pack</Text>
            {pack.packType && (
              <Text style={styles.packType}>Pack: {pack.packType}</Text>
            )}

            {pack.items?.map((item, j) => (
              <View key={j} style={styles.itemRow}>
                {item.image && (
                  <Image source={{ uri: item.image }} style={styles.itemImg} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
                </View>
                <Text style={styles.itemPrice}>
                  ₦{((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                </Text>
              </View>
            ))}

            {pack.accepted === null && (
              <View style={styles.actionRow}>
                <Button
                  title="Accept"
                  onPress={() => handleAcceptPack(i)}
                  style={{ flex: 1, marginRight: SIZES.sm }}
                />
                <Button
                  title="Reject"
                  variant="danger"
                  onPress={() => handleRejectPack(i)}
                  style={{ flex: 1 }}
                />
              </View>
            )}
            {pack.accepted === true && (
              <Text style={styles.acceptedText}>✅ Accepted</Text>
            )}
            {pack.accepted === false && (
              <Text style={styles.rejectedText}>❌ Rejected</Text>
            )}
          </View>
        ))}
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
  info: { fontSize: 14, color: COLORS.textPrimary, marginBottom: SIZES.xs },
  packTitle: { fontSize: 15, fontWeight: "700", color: COLORS.primary, marginBottom: SIZES.xs },
  packType: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SIZES.sm },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  itemImg: { width: 40, height: 40, borderRadius: 8, marginRight: SIZES.sm, backgroundColor: COLORS.lightGray },
  itemName: { fontSize: 14, fontWeight: "500", color: COLORS.textPrimary },
  itemQty: { fontSize: 12, color: COLORS.textSecondary },
  itemPrice: { fontSize: 14, fontWeight: "600", color: COLORS.textPrimary },
  actionRow: { flexDirection: "row", marginTop: SIZES.md },
  acceptedText: { fontSize: 14, color: COLORS.success, fontWeight: "600", marginTop: SIZES.sm },
  rejectedText: { fontSize: 14, color: COLORS.danger, fontWeight: "600", marginTop: SIZES.sm },
});
