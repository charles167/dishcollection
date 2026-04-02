import React, { useState, useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import { COLORS, SIZES } from "../../config/theme";

const ROLE_LABELS = { customer: "Customer", vendor: "Vendor", rider: "Rider" };

export default function SignupScreen({ navigation, route }) {
  const { role } = route.params;
  const { signup, loading, clearError } = useAuth();
  const [universities, setUniversities] = useState([]);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(28)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeIn, slideUp]);

  const [form, setForm] = useState({
    fullName: "",
    storeName: "",
    userName: "",
    email: "",
    password: "",
    confirmPassword: "",
    university: "",
    phoneNumber: "",
    image: null,
  });

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    try {
      const res = await api.get("/api/universities");
      setUniversities(res.data || []);
    } catch { /* ignore */ }
  };

  const update = (key, value) => {
    clearError();
    setForm((f) => ({ ...f, [key]: value }));
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });
    if (!result.canceled) {
      update("image", `data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSignup = async () => {
    const { email, password, confirmPassword, fullName, storeName, userName, university, phoneNumber, image } = form;

    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Email and password are required");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }
    if (!university) {
      Alert.alert("Error", "Please select a university");
      return;
    }

    let data = { email: email.trim().toLowerCase(), password, university };

    if (role === "customer") {
      data.fullName = fullName;
    } else if (role === "vendor") {
      if (!storeName.trim()) {
        Alert.alert("Error", "Store name is required");
        return;
      }
      data.storeName = storeName;
      if (image) data.image = image;
    } else if (role === "rider") {
      data.userName = userName;
      data.phoneNumber = phoneNumber;
    }

    const result = await signup(data, role);
    if (result.success) {
      if (role !== "customer") {
        Alert.alert(
          "Account Created",
          "Your account is pending approval. You'll be notified once approved.",
          [{ text: "OK", onPress: () => navigation.goBack() }]
        );
      }
    } else {
      Alert.alert("Signup Failed", result.error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <Animated.ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          style={{ opacity: fadeIn, transform: [{ translateY: slideUp }] }}
        >
          <Text style={styles.title}>{ROLE_LABELS[role]} Sign Up</Text>
          <Text style={styles.subtitle}>Create your account to get started.</Text>

          {role === "customer" && (
            <Input
              label="Full Name"
              value={form.fullName}
              onChangeText={(t) => update("fullName", t)}
              placeholder="John Doe"
              autoCapitalize="words"
            />
          )}

          {role === "vendor" && (
            <>
              <Input
                label="Store Name"
                value={form.storeName}
                onChangeText={(t) => update("storeName", t)}
                placeholder="Your restaurant name"
                autoCapitalize="words"
              />
              <Text style={styles.label}>Store Image</Text>
              <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                {form.image ? (
                  <Image source={{ uri: form.image }} style={styles.previewImage} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Ionicons name="camera-outline" size={32} color={COLORS.gray} />
                    <Text style={styles.imageText}>Tap to upload</Text>
                  </View>
                )}
              </TouchableOpacity>
            </>
          )}

          {role === "rider" && (
            <>
              <Input
                label="Username"
                value={form.userName}
                onChangeText={(t) => update("userName", t)}
                placeholder="Your username"
              />
              <Input
                label="Phone Number"
                value={form.phoneNumber}
                onChangeText={(t) => update("phoneNumber", t)}
                placeholder="08012345678"
                keyboardType="phone-pad"
              />
            </>
          )}

          <Input
            label="Email"
            value={form.email}
            onChangeText={(t) => update("email", t)}
            placeholder="your@email.com"
            keyboardType="email-address"
          />

          <Text style={styles.label}>University</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.uniScroll}>
            {universities.map((u) => (
              <TouchableOpacity
                key={u._id}
                style={[
                  styles.uniChip,
                  form.university === u.name && styles.uniChipActive,
                ]}
                onPress={() => update("university", u.name)}
              >
                <Text
                  style={[
                    styles.uniChipText,
                    form.university === u.name && styles.uniChipTextActive,
                  ]}
                >
                  {u.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Input
            label="Password"
            value={form.password}
            onChangeText={(t) => update("password", t)}
            placeholder="Min 6 characters"
            secureTextEntry
          />
          <Input
            label="Confirm Password"
            value={form.confirmPassword}
            onChangeText={(t) => update("confirmPassword", t)}
            placeholder="Confirm password"
            secureTextEntry
          />

          <Button
            title="Create Account"
            onPress={handleSignup}
            loading={loading}
            style={{ marginTop: SIZES.md }}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.link}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SIZES.xl, paddingTop: SIZES.lg },
  title: { fontSize: 28, fontWeight: "700", color: COLORS.textPrimary },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginTop: SIZES.xs, marginBottom: SIZES.xl },
  label: { fontSize: 14, fontWeight: "500", color: COLORS.textPrimary, marginBottom: SIZES.xs },
  imagePicker: { marginBottom: SIZES.md },
  previewImage: { width: 100, height: 100, borderRadius: SIZES.radius },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: SIZES.radius,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  imageText: { fontSize: 11, color: COLORS.gray, marginTop: 4 },
  uniScroll: { marginBottom: SIZES.md },
  uniChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.lightGray,
    marginRight: SIZES.sm,
  },
  uniChipActive: { backgroundColor: COLORS.primary },
  uniChipText: { fontSize: 13, color: COLORS.textSecondary },
  uniChipTextActive: { color: COLORS.white, fontWeight: "600" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: SIZES.xl },
  footerText: { color: COLORS.textSecondary },
  link: { color: COLORS.primary, fontWeight: "600" },
});
