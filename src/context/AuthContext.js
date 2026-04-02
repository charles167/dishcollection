import React, { createContext, useContext, useReducer, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import api from "../config/api";
import { connectSocket, disconnectSocket } from "../config/socket";

const AuthContext = createContext();

const initialState = {
  user: null,
  token: null,
  role: null, // "customer" | "vendor" | "rider"
  loading: true,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        role: action.payload.role,
        loading: false,
        error: null,
      };
    case "UPDATE_USER":
      return { ...state, user: { ...state.user, ...action.payload } };
    case "LOGOUT":
      return { ...initialState, loading: false };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const token = await SecureStore.getItemAsync("token");
      const userData = await SecureStore.getItemAsync("user");
      if (token && userData) {
        const user = JSON.parse(userData);
        dispatch({
          type: "LOGIN_SUCCESS",
          payload: { user, token, role: user.role },
        });
        connectSocket();
      } else {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    } catch {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const login = async (email, password, role) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({ type: "CLEAR_ERROR" });

      let endpoint;
      if (role === "customer") endpoint = "/api/users/login";
      else if (role === "vendor") endpoint = "/api/vendors/login";
      else if (role === "rider") endpoint = "/api/riders/login";

      const res = await api.post(endpoint, { email, password });
      const { token } = res.data;
      const user = res.data.user || res.data.vendor || res.data.rider;
      user.role = role;

      await SecureStore.setItemAsync("token", token);
      await SecureStore.setItemAsync("user", JSON.stringify(user));

      dispatch({ type: "LOGIN_SUCCESS", payload: { user, token, role } });
      connectSocket();

      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed";
      dispatch({ type: "SET_ERROR", payload: msg });
      return { success: false, error: msg };
    }
  };

  const signup = async (data, role) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({ type: "CLEAR_ERROR" });

      let endpoint;
      if (role === "customer") endpoint = "/api/users/signup";
      else if (role === "vendor") endpoint = "/api/vendors/signup";
      else if (role === "rider") endpoint = "/api/riders/signup";

      const res = await api.post(endpoint, data);
      const { token } = res.data;

      if (role === "customer" && token) {
        const user = res.data.user;
        user.role = role;
        await SecureStore.setItemAsync("token", token);
        await SecureStore.setItemAsync("user", JSON.stringify(user));
        dispatch({ type: "LOGIN_SUCCESS", payload: { user, token, role } });
        connectSocket();
      }

      return { success: true, message: res.data.message };
    } catch (err) {
      const msg = err.response?.data?.message || "Signup failed";
      dispatch({ type: "SET_ERROR", payload: msg });
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("user");
    disconnectSocket();
    dispatch({ type: "LOGOUT" });
  };

  const updateUser = (data) => {
    dispatch({ type: "UPDATE_USER", payload: data });
    // Sync to storage
    SecureStore.getItemAsync("user").then((stored) => {
      if (stored) {
        const updated = { ...JSON.parse(stored), ...data };
        SecureStore.setItemAsync("user", JSON.stringify(updated));
      }
    });
  };

  const clearError = () => dispatch({ type: "CLEAR_ERROR" });

  return (
    <AuthContext.Provider
      value={{ ...state, login, signup, logout, updateUser, clearError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
