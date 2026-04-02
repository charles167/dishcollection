import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { COLORS, SIZES } from "../../config/theme";

const CATEGORIES = ["Carbohydrate", "Protein", "Drinks", "Pastries", "Packs"];

export default function AddProductScreen({ navigation, route }) {
  const { user } = useAuth();
  const editProduct = route.params?.product;
  const isEdit = !!editProduct;

  const [form, setForm] = useState({
    title: editProduct?.title || "",
    price: editProduct?.price?.toString() || "",
    category: editProduct?.category || CATEGORIES[0],
    image: editProduct?.image || null,
  });
  const [loading, setLoading] = useState(false);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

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

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.price.trim()) {
      Alert.alert("Error", "Title and price are required");
      return;
    }

    setLoading(true);
    try {
      const data = {
        title: form.title,
        price: parseFloat(form.price),
        category: form.category,
        vendorId: user._id,
      };
      if (form.image && form.image.startsWith("data:")) {
        data.image = form.image;
      }

      if (isEdit) {
        await api.put(`/api/vendors/edit/${editProduct._id}`, data);
        Alert.alert("Success", "Product updated!");
      } else {
        await api.post("/api/vendors/add", data);
        Alert.alert("Success", "Product added!");
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEdit ? "Edit Product" : "Add Product"}
          </Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.label}>Product Image</Text>
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {form.image ? (
              <Image source={{ uri: form.image }} style={styles.previewImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={36} color={COLORS.gray} />
                <Text style={styles.imageText}>Tap to upload</Text>
              </View>
            )}
          </TouchableOpacity>

          <Input
            label="Product Title"
            value={form.title}
            onChangeText={(t) => update("title", t)}
            placeholder="Jollof Rice"
            autoCapitalize="words"
          />

          <Input
            label="Price (₦)"
            value={form.price}
            onChangeText={(t) => update("price", t)}
            placeholder="1500"
            keyboardType="numeric"
          />

          <Text style={styles.label}>Category</Text>
          <View style={styles.catRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, form.category === cat && styles.catChipActive]}
                onPress={() => update("category", cat)}
              >
                <Text
                  style={[styles.catText, form.category === cat && styles.catTextActive]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            title={isEdit ? "Update Product" : "Add Product"}
            onPress={handleSubmit}
            loading={loading}
            style={{ marginTop: SIZES.lg }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
  label: { fontSize: 14, fontWeight: "500", color: COLORS.textPrimary, marginBottom: SIZES.xs },
  imagePicker: { marginBottom: SIZES.md },
  previewImage: { width: 120, height: 120, borderRadius: SIZES.radius },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: SIZES.radius,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  imageText: { fontSize: 12, color: COLORS.gray, marginTop: 4 },
  catRow: { flexDirection: "row", flexWrap: "wrap", gap: SIZES.sm, marginBottom: SIZES.md },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.lightGray,
  },
  catChipActive: { backgroundColor: COLORS.primary },
  catText: { fontSize: 13, color: COLORS.textSecondary },
  catTextActive: { color: COLORS.white, fontWeight: "600" },
});
