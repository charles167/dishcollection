import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { CartProvider } from "./src/context/CartContext";
import {
  AuthNavigator,
  CustomerNavigator,
  VendorNavigator,
  RiderNavigator,
} from "./src/navigation/AppNavigator";
import LoadingScreen from "./src/components/LoadingScreen";

function RootNavigator() {
  const { user, role, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (!user) return <AuthNavigator />;

  if (role === "vendor") return <VendorNavigator />;
  if (role === "rider") return <RiderNavigator />;

  // Default: customer
  return (
    <CartProvider>
      <CustomerNavigator />
    </CartProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
