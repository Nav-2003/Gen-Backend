import { createClient } from "redis";
import { createAdapter } from "@socket.io/redis-adapter";
import { io } from "./socketConnect.js";

export const pubClient = createClient({
  url: "redis://127.0.0.1:6379",
});

export const subClient = pubClient.duplicate();

export const connectRedis = async () => {
  try {
    await pubClient.connect();
    await subClient.connect();

    io.adapter(createAdapter(pubClient, subClient));

    console.log("Redis adapter connected");

    io.on("connection", (socket) => {
      console.log("User connected:", socket.id);

      socket.on("join-build-analysis", ({ email, keyPrefix }) => {
        if (!email || !keyPrefix) return;

        const roomName = `build-analysis:${email}:${keyPrefix}`;

        socket.join(roomName);

        console.log(`${socket.id} joined ${roomName}`);
      });

      socket.on("leave-build-analysis", ({ email, keyPrefix }) => {
        if (!email || !keyPrefix) return;

        const roomName = `build-analysis:${email}:${keyPrefix}`;

        socket.leave(roomName);

        console.log(`${socket.id} left ${roomName}`);
      });

      socket.on("disconnect", () => {
        console.log("Disconnected:", socket.id);
      });
    });
  } catch (err) {
    console.log("Redis adapter error:", err);
  }
};