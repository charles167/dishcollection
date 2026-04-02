import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS, SIZES } from "../../config/theme";

const AUTO_NAVIGATE_MS = 3000;

export default function WelcomeScreen({ navigation }) {
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(24)).current;
  const chefFloat = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const steamFade = useRef(new Animated.Value(0)).current;
  const steamRise = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const outerRing = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Entrance
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // Chef float
    Animated.loop(
      Animated.sequence([
        Animated.timing(chefFloat, {
          toValue: -10,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(chefFloat, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Chef pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.05,
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Outer ring ripple
    Animated.loop(
      Animated.sequence([
        Animated.timing(outerRing, {
          toValue: 1.25,
          duration: 1400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(outerRing, {
          toValue: 1,
          duration: 1400,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Steam rising from chef
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(steamFade, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(steamFade, {
            toValue: 0,
            duration: 700,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(steamRise, {
          toValue: -22,
          duration: 1300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Progress bar fill over AUTO_NAVIGATE_MS
    Animated.timing(progressWidth, {
      toValue: 1,
      duration: AUTO_NAVIGATE_MS,
      easing: Easing.linear,
      useNativeDriver: false, // width interpolation requires JS driver
    }).start();

    // Auto-navigate after delay
    const timer = setTimeout(() => {
      navigation.replace("RoleSelect");
    }, AUTO_NAVIGATE_MS);

    return () => clearTimeout(timer);
  }, [chefFloat, fadeIn, navigation, outerRing, progressWidth, pulse, steamFade, steamRise, slideUp]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.bgLayerTop} />
      <View style={styles.bgLayerBottom} />
      <View style={styles.bgCircleOne} />
      <View style={styles.bgCircleTwo} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeIn,
            transform: [{ translateY: slideUp }],
          },
        ]}
      >
        {/* Chef illustration with steam + ring effects */}
        <View style={styles.chefContainer}>
          {/* Steam bubble */}
          <Animated.Text
            style={[
              styles.steam,
              {
                opacity: steamFade,
                transform: [{ translateY: steamRise }],
              },
            ]}
          >
            ♨️
          </Animated.Text>

          {/* Outer ripple ring */}
          <Animated.View
            style={[
              styles.chefOuterRing,
              { transform: [{ scale: outerRing }] },
            ]}
          />

          {/* Inner chef circle */}
          <Animated.View
            style={[
              styles.chefWrap,
              {
                transform: [{ translateY: chefFloat }, { scale: pulse }],
              },
            ]}
          >
            <View style={styles.chefInnerRing} />
            <Text style={styles.chefEmoji}>👨‍🍳</Text>
          </Animated.View>
        </View>

        <Text style={styles.title}>Welcome to DishCollection</Text>
        <Text style={styles.subtitle}>
          Your chef is ready. Pick your role and let's start serving delicious
          moments.
        </Text>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.ctaButton}
          onPress={() => navigation.replace("RoleSelect")}
        >
          <Text style={styles.ctaText}>Start Ordering</Text>
        </TouchableOpacity>

        {/* Auto-transition progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressWidth.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          />
        </View>
        <Text style={styles.autoText}>Continuing automatically…</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101B2D",
    justifyContent: "center",
    alignItems: "center",
  },
  bgLayerTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "58%",
    backgroundColor: "#182B45",
  },
  bgLayerBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "46%",
    backgroundColor: "#F7F3EA",
  },
  bgCircleOne: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(255, 122, 0, 0.24)",
    top: 55,
    right: -35,
  },
  bgCircleTwo: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(13, 162, 173, 0.2)",
    bottom: 92,
    left: -28,
  },
  content: {
    width: "90%",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusLg,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.xxl,
    alignItems: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 20,
    elevation: 9,
  },
  chefContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SIZES.lg,
    height: 150,
    width: 150,
  },
  chefOuterRing: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: "rgba(255, 107, 0, 0.35)",
  },
  chefWrap: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: "#FFE8CC",
    alignItems: "center",
    justifyContent: "center",
  },
  chefInnerRing: {
    position: "absolute",
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 3,
    borderColor: "rgba(255, 107, 0, 0.55)",
  },
  steam: {
    position: "absolute",
    top: -4,
    fontSize: 20,
    zIndex: 10,
  },
  chefEmoji: {
    fontSize: 62,
  },
  title: {
    fontSize: 29,
    lineHeight: 34,
    color: "#182B45",
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    marginTop: SIZES.md,
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textSecondary,
    textAlign: "center",
    paddingHorizontal: 4,
  },
  ctaButton: {
    marginTop: SIZES.xl,
    width: "100%",
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: SIZES.radius,
    alignItems: "center",
  },
  ctaText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
  },
  progressTrack: {
    marginTop: SIZES.lg,
    width: "100%",
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.lightGray,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  autoText: {
    marginTop: SIZES.xs,
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});
