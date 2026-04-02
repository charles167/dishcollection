import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  View,
  Text,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import Button from "../../components/Button";
import { COLORS, SIZES } from "../../config/theme";

export default function RoleSelectScreen({ navigation }) {
  const fade = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(lift, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, lift]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.bgCircleOne} />
      <View style={styles.bgCircleTwo} />
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fade,
            transform: [{ translateY: lift }],
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>🍽 DishCollection</Text>
          <Text style={styles.subtitle}>
            Order food, manage your restaurant, or deliver meals
          </Text>
        </View>

        <View style={styles.buttons}>
          <Button
            title="I'm a Customer"
            onPress={() => navigation.navigate("Login", { role: "customer" })}
            style={styles.btn}
          />
          <Button
            title="I'm a Vendor"
            onPress={() => navigation.navigate("Login", { role: "vendor" })}
            variant="secondary"
            style={styles.btn}
          />
          <Button
            title="I'm a Rider"
            onPress={() => navigation.navigate("Login", { role: "rider" })}
            variant="outline"
            style={styles.btn}
          />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF3E6",
    justifyContent: "center",
  },
  bgCircleOne: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(255, 107, 0, 0.22)",
    top: -50,
    right: -60,
  },
  bgCircleTwo: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "rgba(23, 162, 184, 0.22)",
    bottom: -50,
    left: -50,
  },
  content: { padding: SIZES.xl },
  header: { alignItems: "center", marginBottom: SIZES.xxl },
  logo: { fontSize: 38, fontWeight: "800", color: COLORS.primaryDark },
  subtitle: {
    fontSize: 16,
    color: "#394867",
    textAlign: "center",
    marginTop: SIZES.sm,
    lineHeight: 22,
  },
  buttons: { gap: SIZES.md },
  btn: { marginBottom: SIZES.sm },
});
