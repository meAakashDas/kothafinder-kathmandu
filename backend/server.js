import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { initDb } from "./src/config/initDb.js";
import logger from "./src/middleware/logger.js";
import notFound from "./src/middleware/notFound.js";
import errorHandler from "./src/middleware/errorHandler.js";
import authRoutes from "./src/routes/authRoutes.js";
import roomRoutes from "./src/routes/roomRoute.js";
import savedRoomRoutes from "./src/routes/savedRoomRoutes.js";
import inquiryRoutes from "./src/routes/inquiryRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 8000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.status(200).json({
    name: "KothaFinder API",
    version: "1.0.0",
    status: "running",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth",
      rooms: "/api/rooms",
      saved: "/api/saved",
      inquiries: "/api/inquiries",
      admin: "/api/admin",
    },
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is healthy",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/saved", savedRoomRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error("Missing required environment variable: JWT_SECRET");
    process.exit(1);
  }

  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`KothaFinder API listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

start();
