import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, Alert } from "react-native";
import Input from "../../components/Input";
import Button from "../../components/Button";
import api from "../../config/api";
import { COLORS, SIZES } from "../../config/theme";

export default function ForgotPasswordScreen({ navigation, route }) {
  const { role } = route.params;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email");
      return;
    }
    setLoading(true);
    try {
      let endpoint;
      if (role === "vendor") endpoint = "/api/vendors/forgot-password";
      else if (role === "rider") endpoint = "/api/riders/forgot-password";
      else endpoint = "/api/users/forgot-password";

      await api.post(endpoint, { email: email.trim().toLowerCase() });
      Alert.alert("Success", "Password reset link sent to your email.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>
          Enter your email and we'll send you a reset link.
        </Text>
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="your@email.com"
          keyboardType="email-address"
        />
        <Button title="Send Reset Link" onPress={handleReset} loading={loading} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.xl, paddingTop: SIZES.xxl },
  title: { fontSize: 28, fontWeight: "700", color: COLORS.textPrimary },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginTop: SIZES.xs, marginBottom: SIZES.xl },
});
