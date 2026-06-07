import express from "express";
import mongoose from "mongoose";
import http from "http";
import cors from "cors";
import apiGen from "./key_gen.js";
import keyAuth from "./key-auth.js";
import signIn from "./signin.js";
import signUp from "./signup.js";
import { server, io, app } from "./config/socketConnect.js";
import { connectRedis } from "./config/redis.js";
import dataAccess from "./DataAccessFrontend/buildLogAcess.js";
import keyPrefixInfo from "./DataAccessFrontend/key_prefix_access.js"
import dashboard from "./DataAccessFrontend/dashboard.js";
import udKeyPrefix from "./DataAccessFrontend/ud_keyPrefix.js";
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);
await connectRedis();

await mongoose
  .connect(
    "mongodb+srv://yashi:naveen%402003@cluster0.vrbuumh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
  )
  .then(() => {
    console.log("DB is connected successfully");
  })
  .catch((err) => {
    console.log(err);
  });

app.use("/api/keyGen", apiGen);
app.use("/api/keyAuth", keyAuth);
app.use("/api/signUp", signUp);
app.use("/api/signIn", signIn);
app.use("/api/buildSol",dataAccess);
app.use("/api/keyPrefix",keyPrefixInfo);
app.use("/api/dashboard",dashboard);
app.use("/api/settings",udKeyPrefix);

server.listen(3000, "0.0.0.0", () => {
  console.log("Server running");
});