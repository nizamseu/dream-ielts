import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";

import { env } from "./config/env";
import { logger } from "./utils/logger";
import { connectMongoDB } from "./lib/mongoose";
import { auth } from "./lib/better-auth";
import { setupSocketIO } from "./socket/index";
import { errorMiddleware } from "./middleware/error.middleware";

// Route imports
import { organizationRoutes } from "./modules/organization/organization.routes";
import { subscriptionRoutes } from "./modules/subscription/subscription.routes";
import { userRoutes } from "./modules/user/user.routes";
import { examRoutes } from "./modules/exam/exam.routes";
import { questionRoutes } from "./modules/exam/question.routes";
import { examSessionRoutes } from "./modules/exam-session/session.routes";
import { roleRoutes } from "./modules/role/role.routes";

const app = express();
const httpServer = createServer(app);

// ══════════════════════════════════════════════
// GLOBAL MIDDLEWARE
// ══════════════════════════════════════════════
app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(
  morgan("short", {
    stream: { write: (message) => logger.info(message.trim()) },
  })
);

// ══════════════════════════════════════════════
// BETTER AUTH HANDLER
// ══════════════════════════════════════════════
app.all("/api/auth/*", async (req, res) => {
  // Better Auth handles its own routes
  const response = await auth.handler(req);
  
  // Forward headers
  response.headers.forEach((value: string, key: string) => {
    res.setHeader(key, value);
  });
  
  res.status(response.status);
  
  if (response.body) {
    const body = await response.json();
    res.json(body);
  } else {
    res.end();
  }
});

// ══════════════════════════════════════════════
// HEALTH CHECK
// ══════════════════════════════════════════════
app.get("/api/v1/health", (_req, res) => {
  res.json({
    success: true,
    message: "Dream IELTS API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// ══════════════════════════════════════════════
// API ROUTES
// ══════════════════════════════════════════════
app.use("/api/v1/organizations", organizationRoutes);
app.use("/api/v1/subscriptions", subscriptionRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/exams", examRoutes);
app.use("/api/v1/questions", questionRoutes);
app.use("/api/v1/exam-sessions", examSessionRoutes);
app.use("/api/v1/roles", roleRoutes);

// ══════════════════════════════════════════════
// 404 HANDLER
// ══════════════════════════════════════════════
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    code: "NOT_FOUND",
  });
});

// ══════════════════════════════════════════════
// ERROR HANDLER
// ══════════════════════════════════════════════
app.use(errorMiddleware);

// ══════════════════════════════════════════════
// SOCKET.IO
// ══════════════════════════════════════════════
setupSocketIO(httpServer);

// ══════════════════════════════════════════════
// START SERVER
// ══════════════════════════════════════════════
async function start() {
  try {
    // Connect MongoDB
    await connectMongoDB();

    // Start HTTP server
    httpServer.listen(env.PORT, () => {
      logger.info(`
╔══════════════════════════════════════════════╗
║          Dream IELTS API Server              ║
╠══════════════════════════════════════════════╣
║  🚀 HTTP:    http://localhost:${env.PORT}          ║
║  🔌 Socket:  ws://localhost:${env.PORT}            ║
║  🌍 ENV:     ${env.NODE_ENV.padEnd(30)}║
╚══════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
}

start();

export default app;
