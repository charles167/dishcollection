import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../config/theme";

export default function ProductCard({ product, onPress, onAddToCart }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: product.image }} style={styles.image} />
      {!product.available && (
        <View style={styles.unavailableBadge}>
          <Text style={styles.unavailableText}>Unavailable</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {product.title}
        </Text>
        <Text style={styles.category}>{product.category}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>₦{product.price?.toLocaleString()}</Text>
          {onAddToCart && product.available && (
            <TouchableOpacity style={styles.addBtn} onPress={onAddToCart}>
              <Ionicons name="add" size={20} color={COLORS.white} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    overflow: "hidden",
    marginBottom: SIZES.md,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: "48%",
  },
  image: { width: "100%", height: 120, backgroundColor: COLORS.lightGray },
  unavailableBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: COLORS.danger,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  unavailableText: { color: COLORS.white, fontSize: 10, fontWeight: "600" },
  info: { padding: SIZES.sm },
  title: { fontSize: 14, fontWeight: "600", color: COLORS.textPrimary },
  category: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SIZES.xs,
  },
  price: { fontSize: 16, fontWeight: "700", color: COLORS.primary },
  addBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
});
