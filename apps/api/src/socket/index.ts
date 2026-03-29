import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { auth } from "../lib/better-auth";
import { ExamSession } from "../models/exam-session.model";
import { logger } from "../utils/logger";
import { env } from "../config/env";

export function setupSocketIO(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: env.FRONTEND_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  // ── Auth Middleware ──
  const authenticateSocket = async (socket: Socket, next: (err?: Error) => void) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("No auth token provided"));
      }

      const session = await auth.api.getSession({
        headers: { authorization: `Bearer ${token}` } as any,
      });

      if (!session || !session.user) {
        return next(new Error("Invalid session"));
      }

      socket.data.user = session.user;
      socket.data.userId = session.user.id;
      next();
    } catch (err) {
      next(new Error("Authentication failed"));
    }
  };

  // ── EXAM NAMESPACE ──
  const examNs = io.of("/exam");
  examNs.use(authenticateSocket);

  examNs.on("connection", (socket) => {
    logger.info(`[Socket/exam] User connected: ${socket.data.userId}`);

    // Join exam room
    socket.on("exam:join", async (data: { sessionId: string }) => {
      const session = await ExamSession.findById(data.sessionId);
      if (!session || session.userId !== socket.data.userId) {
        socket.emit("exam:error", { message: "Unauthorized" });
        return;
      }

      socket.data.examSessionId = data.sessionId;
      socket.join(`exam:${data.sessionId}`);

      // If resuming, send current state
      if (session.status === "in_progress") {
        socket.emit("exam:state:restored", {
          currentSection: session.currentSection,
          currentQuestion: session.currentQuestion,
          answers: session.answers,
          timer: {
            totalRemaining: session.timer.totalDuration - session.timer.elapsedSeconds,
            sectionTimers: session.timer.sectionTimers,
          },
        });
      }

      logger.info(`[Socket/exam] User ${socket.data.userId} joined exam:${data.sessionId}`);
    });

    // Autosave answer
    socket.on("exam:answer:save", async (data) => {
      try {
        const { sessionId, questionId, sectionType, response, timeSpent, isMarkedForReview } = data;

        if (socket.data.examSessionId !== sessionId) {
          socket.emit("exam:error", { message: "Session mismatch" });
          return;
        }

        const session = await ExamSession.findById(sessionId);
        if (!session || session.status !== "in_progress") {
          socket.emit("exam:error", { message: "Session not active" });
          return;
        }

        const existingIdx = session.answers.findIndex(
          (a: any) => a.questionId?.toString() === questionId
        );

        const answerData: any = {
          questionId,
          sectionType,
          response,
          answeredAt: new Date(),
          timeSpent: timeSpent || 0,
          isMarkedForReview: isMarkedForReview || false,
          changeCount: 0,
        };

        if (existingIdx >= 0) {
          answerData.changeCount = (session.answers[existingIdx] as any).changeCount + 1;
          session.answers[existingIdx] = answerData;
        } else {
          session.answers.push(answerData);
        }

        await session.save();
        socket.emit("exam:answer:saved", { questionId, savedAt: new Date(), success: true });
      } catch (err) {
        socket.emit("exam:answer:saved", { questionId: data.questionId, success: false });
      }
    });

    // Navigate section
    socket.on("exam:section:navigate", async (data: { sectionIndex: number }) => {
      try {
        const session = await ExamSession.findById(socket.data.examSessionId);
        if (!session) return;

        session.currentSection = data.sectionIndex;
        session.currentQuestion = 0;
        await session.save();

        socket.emit("exam:section:changed", { sectionIndex: data.sectionIndex });
      } catch (err) {
        logger.error("Section navigate error:", err);
      }
    });

    // Heartbeat
    socket.on("exam:heartbeat", async () => {
      if (socket.data.examSessionId) {
        await ExamSession.updateOne(
          { _id: socket.data.examSessionId },
          { $set: { lastHeartbeat: new Date(), isConnected: true } }
        );
      }
    });

    // Submit exam
    socket.on("exam:submit", async (data: { sessionId: string }) => {
      try {
        const session = await ExamSession.findById(data.sessionId);
        if (!session || session.userId !== socket.data.userId) return;

        session.status = "submitted";
        session.submittedAt = new Date();
        session.isConnected = false;
        await session.save();

        socket.emit("exam:submitted", { sessionId: data.sessionId, submittedAt: new Date() });
        socket.leave(`exam:${data.sessionId}`);
      } catch (err) {
        logger.error("Submit error:", err);
      }
    });

    // Disconnect
    socket.on("disconnect", async () => {
      logger.info(`[Socket/exam] User disconnected: ${socket.data.userId}`);
      if (socket.data.examSessionId) {
        await ExamSession.updateOne(
          { _id: socket.data.examSessionId },
          {
            $set: {
              isConnected: false,
              disconnectedAt: new Date(),
            },
            $inc: { reconnectCount: 0 }, // Just mark, don't increment until reconnect
          }
        );
      }
    });

    // Timer sync (server pushes every 30s)
    const timerInterval = setInterval(async () => {
      if (!socket.data.examSessionId) return;

      try {
        const session = await ExamSession.findById(socket.data.examSessionId);
        if (!session || session.status !== "in_progress") {
          clearInterval(timerInterval);
          return;
        }

        const now = new Date();
        const lastSync = session.timer.lastSyncAt || session.startedAt;
        const elapsed = Math.floor((now.getTime() - lastSync.getTime()) / 1000);

        session.timer.elapsedSeconds += elapsed;
        session.timer.lastSyncAt = now;

        // Check timeout
        if (session.timer.elapsedSeconds >= session.timer.totalDuration) {
          session.status = "auto_submitted";
          session.submittedAt = now;
          await session.save();

          socket.emit("exam:timer:expired", { sessionId: session._id });
          clearInterval(timerInterval);
          return;
        }

        await session.save();

        const remaining = session.timer.totalDuration - session.timer.elapsedSeconds;
        socket.emit("exam:timer:sync", {
          totalRemaining: remaining,
          elapsedSeconds: session.timer.elapsedSeconds,
        });

        // Warnings
        if (remaining <= 300 && remaining > 295) {
          socket.emit("exam:timer:warning", { minutesLeft: 5 });
        }
        if (remaining <= 60 && remaining > 55) {
          socket.emit("exam:timer:warning", { minutesLeft: 1 });
        }
      } catch (err) {
        logger.error("Timer sync error:", err);
      }
    }, 30_000);

    socket.on("disconnect", () => clearInterval(timerInterval));
  });

  // ── PROCTOR NAMESPACE ──
  const proctorNs = io.of("/proctor");
  proctorNs.use(authenticateSocket);

  proctorNs.on("connection", (socket) => {
    const proctorEvents = [
      "proctor:tab:switch",
      "proctor:window:blur",
      "proctor:fullscreen:exit",
      "proctor:copy:attempt",
    ];

    for (const event of proctorEvents) {
      socket.on(event, async (data) => {
        try {
          const sessionId = socket.data.examSessionId;
          if (!sessionId) return;

          await ExamSession.updateOne(
            { _id: sessionId },
            {
              $push: {
                proctorLog: {
                  event: event.replace("proctor:", ""),
                  timestamp: new Date(),
                  metadata: data,
                },
              },
              ...(event === "proctor:tab:switch" && {
                $inc: { tabSwitchCount: 1 },
              }),
            }
          );

          // Forward to dashboard namespace for live monitoring
          io.of("/dashboard").emit("proctor:alert", {
            sessionId,
            userId: socket.data.userId,
            event: event.replace("proctor:", ""),
            data,
            timestamp: new Date(),
          });
        } catch (err) {
          logger.error("Proctor event error:", err);
        }
      });
    }
  });

  // ── DASHBOARD NAMESPACE ──
  const dashboardNs = io.of("/dashboard");
  dashboardNs.use(authenticateSocket);

  dashboardNs.on("connection", (socket) => {
    logger.info(`[Socket/dashboard] Admin connected: ${socket.data.userId}`);

    socket.on("dashboard:subscribe", (data: { examId?: string; orgId?: string }) => {
      if (data.examId) socket.join(`exam-monitor:${data.examId}`);
      if (data.orgId) socket.join(`org:${data.orgId}`);
    });

    socket.on("dashboard:unsubscribe", (data: { examId?: string; orgId?: string }) => {
      if (data.examId) socket.leave(`exam-monitor:${data.examId}`);
      if (data.orgId) socket.leave(`org:${data.orgId}`);
    });
  });

  logger.info("✅ Socket.IO initialized with namespaces: /exam, /proctor, /dashboard");
  return io;
}
