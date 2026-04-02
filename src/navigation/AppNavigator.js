import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../config/theme";

// Auth Screens
import RoleSelectScreen from "../screens/auth/RoleSelectScreen";
import WelcomeScreen from "../screens/auth/WelcomeScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import SignupScreen from "../screens/auth/SignupScreen";
import ForgotPasswordScreen from "../screens/auth/ForgotPasswordScreen";

// Customer Screens
import CustomerHomeScreen from "../screens/customer/CustomerHomeScreen";
import VendorMenuScreen from "../screens/customer/VendorMenuScreen";
import CartScreen from "../screens/customer/CartScreen";
import CheckoutScreen from "../screens/customer/CheckoutScreen";
import CustomerOrdersScreen from "../screens/customer/CustomerOrdersScreen";
import OrderDetailScreen from "../screens/customer/OrderDetailScreen";
import WalletScreen from "../screens/customer/WalletScreen";
import CustomerProfileScreen from "../screens/customer/CustomerProfileScreen";

// Vendor Screens
import VendorHomeScreen from "../screens/vendor/VendorHomeScreen";
import VendorOrderDetailScreen from "../screens/vendor/VendorOrderDetailScreen";
import VendorProductsScreen from "../screens/vendor/VendorProductsScreen";
import AddProductScreen from "../screens/vendor/AddProductScreen";
import VendorEarningsScreen from "../screens/vendor/VendorEarningsScreen";
import VendorProfileScreen from "../screens/vendor/VendorProfileScreen";

// Rider Screens
import RiderHomeScreen from "../screens/rider/RiderHomeScreen";
import RiderOrderDetailScreen from "../screens/rider/RiderOrderDetailScreen";
import RiderDeliveryHistoryScreen from "../screens/rider/RiderDeliveryHistoryScreen";
import RiderEarningsScreen from "../screens/rider/RiderEarningsScreen";
import RiderProfileScreen from "../screens/rider/RiderProfileScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ─── Customer Tabs ─────────────────────────────────────────
function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray,
        tabBarStyle: { paddingBottom: 6, height: 60 },
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Home: "home-outline",
            Orders: "receipt-outline",
            Wallet: "wallet-outline",
            Profile: "person-outline",
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={CustomerHomeScreen} />
      <Tab.Screen name="Orders" component={CustomerOrdersScreen} />
      <Tab.Screen name="Wallet" component={WalletScreen} />
      <Tab.Screen name="Profile" component={CustomerProfileScreen} />
    </Tab.Navigator>
  );
}

// ─── Vendor Tabs ───────────────────────────────────────────
function VendorTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.secondary,
        tabBarInactiveTintColor: COLORS.gray,
        tabBarStyle: { paddingBottom: 6, height: 60 },
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Dashboard: "grid-outline",
            Products: "fast-food-outline",
            Earnings: "cash-outline",
            Profile: "person-outline",
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={VendorHomeScreen} />
      <Tab.Screen name="Products" component={VendorProductsScreen} />
      <Tab.Screen name="Earnings" component={VendorEarningsScreen} />
      <Tab.Screen name="Profile" component={VendorProfileScreen} />
    </Tab.Navigator>
  );
}

// ─── Rider Tabs ────────────────────────────────────────────
function RiderTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.success,
        tabBarInactiveTintColor: COLORS.gray,
        tabBarStyle: { paddingBottom: 6, height: 60 },
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Deliveries: "bicycle-outline",
            History: "time-outline",
            Earnings: "cash-outline",
            Profile: "person-outline",
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Deliveries" component={RiderHomeScreen} />
      <Tab.Screen name="History" component={RiderDeliveryHistoryScreen} />
      <Tab.Screen name="Earnings" component={RiderEarningsScreen} />
      <Tab.Screen name="Profile" component={RiderProfileScreen} />
    </Tab.Navigator>
  );
}

// ─── Auth Stack ────────────────────────────────────────────
export function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

// ─── Customer Stack ────────────────────────────────────────
export function CustomerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
      <Stack.Screen name="VendorMenu" component={VendorMenuScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
    </Stack.Navigator>
  );
}

// ─── Vendor Stack ──────────────────────────────────────────
export function VendorNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="VendorTabs" component={VendorTabs} />
      <Stack.Screen name="VendorOrderDetail" component={VendorOrderDetailScreen} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} />
      <Stack.Screen
        name="EditProduct"
        component={AddProductScreen}
        initialParams={{ product: null }}
      />
      <Stack.Screen name="VendorEarnings" component={VendorEarningsScreen} />
    </Stack.Navigator>
  );
}

// ─── Rider Stack ───────────────────────────────────────────
export function RiderNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="RiderTabs" component={RiderTabs} />
      <Stack.Screen name="RiderOrderDetail" component={RiderOrderDetailScreen} />
      <Stack.Screen name="RiderEarnings" component={RiderEarningsScreen} />
    </Stack.Navigator>
  );
}
