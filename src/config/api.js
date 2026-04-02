// ──────────────────────────────────────────────────────────
// Toggle USE_MOCK to switch between mock data and real backend
// ──────────────────────────────────────────────────────────
const USE_MOCK = true;

import mockApi from "../services/mockApi";

// ---------- real axios client (unused while USE_MOCK=true) ----------
import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = "http://192.168.1.100:5000";

const realApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

realApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

realApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync("token");
      await SecureStore.deleteItemAsync("user");
    }
    return Promise.reject(error);
  }
);

// ---------- export the active client ----------------------------
const api = USE_MOCK ? mockApi : realApi;

export { API_BASE_URL };
export default api;
