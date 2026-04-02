import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from "react-native";
import { COLORS, SIZES } from "../config/theme";

export default function Button({
  title,
  onPress,
  loading = false,
  variant = "primary",
  style,
  textStyle,
  disabled = false,
}) {
  const bgColor =
    variant === "outline"
      ? "transparent"
      : variant === "secondary"
      ? COLORS.secondary
      : variant === "danger"
      ? COLORS.danger
      : COLORS.primary;

  const txtColor =
    variant === "outline" ? COLORS.primary : COLORS.white;

  const borderColor = variant === "outline" ? COLORS.primary : "transparent";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btn,
        { backgroundColor: bgColor, borderColor, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={txtColor} />
      ) : (
        <Text style={[styles.text, { color: txtColor }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 14,
    paddingHorizontal: SIZES.lg,
    borderRadius: SIZES.radius,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
  },
});
