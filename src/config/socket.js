import { io } from "socket.io-client";
import { API_BASE_URL } from "./api";

let socket = null;

export const connectSocket = () => {
  if (socket?.connected) return socket;

  socket = io(API_BASE_URL, {
    transports: ["websocket", "polling"],
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  socket.on("disconnect", (reason) => {
    console.log("Socket disconnected:", reason);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinRoom = (room) => {
  if (socket?.connected) {
    socket.emit("join", room);
  }
};

export const leaveRoom = (room) => {
  if (socket?.connected) {
    socket.emit("leave", room);
  }
};
