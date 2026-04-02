import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../config/theme";

export default function EmptyState({ icon = "folder-open-outline", title, message }) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={64} color={COLORS.lightGray} />
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: SIZES.xl },
  title: { fontSize: 18, fontWeight: "600", color: COLORS.gray, marginTop: SIZES.md },
  message: { fontSize: 14, color: COLORS.textSecondary, textAlign: "center", marginTop: SIZES.sm },
});
