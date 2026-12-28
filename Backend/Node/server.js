import express from "express";
import dns from "node:dns";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import cors from "cors"; // ✅ step 1: import cors
import authRoutes from "./routes/auth.js";
import conversationRoutes from "./routes/conversations.js";

// Resolve .env next to this file so startup works from any current directory.
dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required. Add it to Backend/Node/.env.");
}

// Atlas uses mongodb+srv (SRV lookups). Some Windows/resolver setups return
// querySrv ECONNREFUSED; optional DNS_SERVERS fixes that (e.g. 8.8.8.8,1.1.1.1).
if (process.env.DNS_SERVERS) {
  dns.setServers(
    process.env.DNS_SERVERS.split(",").map((s) => s.trim()).filter(Boolean)
  );
}
const app = express();

// ✅ step 2: enable CORS (important for frontend-backend connection)
app.use(cors());

// ✅ step 3: to parse incoming JSON request bodies
app.use(express.json());
app.use("/images", express.static("images"));
app.use("/uploads", express.static("uploads"));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const MONGO_URI_DIRECT = process.env.MONGO_URI_DIRECT;
const MONGO_URI_FALLBACK =
  process.env.MONGO_URI_FALLBACK || "mongodb://127.0.0.1:27017/student";
const MONGO_TIMEOUT_MS = Number(process.env.MONGO_TIMEOUT_MS || 30000);

const mongoOpts = () => ({
  serverSelectionTimeoutMS: MONGO_TIMEOUT_MS,
  connectTimeoutMS: MONGO_TIMEOUT_MS,
});

const disconnectMongo = async () => {
  if (mongoose.connection.readyState === 0) return;
  await mongoose.disconnect();
};

const connectMongo = async () => {
  if (!MONGO_URI && !MONGO_URI_DIRECT) {
    console.warn("⚠️ MONGO_URI is missing. Running without database.");
    return false;
  }

  const tryUri = async (uri, label) => {
    await mongoose.connect(uri, mongoOpts());
    console.log(`✅ MongoDB Connected (${label})`);
    return true;
  };

  if (MONGO_URI) {
    try {
      return await tryUri(MONGO_URI, "primary");
    } catch (primaryErr) {
      console.error("❌ Primary MongoDB connection failed:", primaryErr.message);
      await disconnectMongo().catch(() => {});
    }
  }

  if (MONGO_URI_DIRECT) {
    try {
      return await tryUri(MONGO_URI_DIRECT, "direct");
    } catch (directErr) {
      console.error("❌ Direct MongoDB connection failed:", directErr.message);
      await disconnectMongo().catch(() => {});
    }
  }

  try {
    await mongoose.connect(MONGO_URI_FALLBACK, mongoOpts());
    console.log("✅ MongoDB Connected (fallback)");
    return true;
  } catch (fallbackErr) {
    console.error(
      "❌ Fallback MongoDB connection failed:",
      fallbackErr.message
    );
    return false;
  }
};

// ✅ connect MongoDB and start server
const start = () => {
  // ✅ mount routes
  app.use("/api/auth", authRoutes);
  app.use("/api/conversations", conversationRoutes);
  app.get("/health", (req, res) => {
    res.status(200).json({
      status: "ok",
      dbState: mongoose.connection.readyState,
    });
  });

  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

  // Keep backend available even when DB is down.
  connectMongo().then((isDbConnected) => {
    if (!isDbConnected) {
      console.warn(
        "⚠️ Running without DB. Configure MONGO_URI or MONGO_URI_FALLBACK."
      );
    }
  });
};

start();
