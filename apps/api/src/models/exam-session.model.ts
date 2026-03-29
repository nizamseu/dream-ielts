import { Schema, model, Types } from "mongoose";

const examSessionSchema = new Schema(
  {
    examTemplateId: { type: Types.ObjectId, ref: "ExamTemplate", required: true },
    userId: { type: String, required: true },
    organizationId: { type: String, default: null },

    status: {
      type: String,
      enum: [
        "not_started",
        "in_progress",
        "paused",
        "submitted",
        "auto_submitted",
        "evaluating",
        "completed",
        "abandoned",
      ],
      default: "not_started",
    },

    startedAt: { type: Date },
    submittedAt: { type: Date },
    completedAt: { type: Date },

    timer: {
      totalDuration: { type: Number },
      elapsedSeconds: { type: Number, default: 0 },
      lastSyncAt: { type: Date },
      sectionTimers: [
        {
          sectionType: { type: String },
          sectionOrder: { type: Number },
          duration: { type: Number },
          elapsedSeconds: { type: Number, default: 0 },
          startedAt: { type: Date },
          completedAt: { type: Date },
          isLocked: { type: Boolean, default: false },
        },
      ],
    },

    currentSection: { type: Number, default: 0 },
    currentQuestion: { type: Number, default: 0 },

    answers: [
      {
        questionId: { type: Types.ObjectId, ref: "Question" },
        sectionType: { type: String },
        response: { type: Schema.Types.Mixed },
        answeredAt: { type: Date },
        timeSpent: { type: Number, default: 0 },
        isMarkedForReview: { type: Boolean, default: false },
        changeCount: { type: Number, default: 0 },
        autoScore: {
          points: { type: Number },
          maxPoints: { type: Number },
          isCorrect: { type: Boolean },
        },
      },
    ],

    proctorLog: [
      {
        event: {
          type: String,
          enum: [
            "tab_switch",
            "window_blur",
            "fullscreen_exit",
            "copy_attempt",
            "right_click",
            "devtools_open",
            "disconnect",
            "reconnect",
          ],
        },
        timestamp: { type: Date, default: Date.now },
        metadata: { type: Schema.Types.Mixed },
      },
    ],
    tabSwitchCount: { type: Number, default: 0 },

    isConnected: { type: Boolean, default: false },
    lastHeartbeat: { type: Date },
    disconnectedAt: { type: Date },
    reconnectCount: { type: Number, default: 0 },

    result: {
      overallBandScore: { type: Number },
      sectionScores: [
        {
          sectionType: { type: String },
          rawScore: { type: Number },
          maxScore: { type: Number },
          bandScore: { type: Number },
          percentage: { type: Number },
        },
      ],
      evaluatedAt: { type: Date },
      evaluatedBy: { type: String },
    },

    clientInfo: {
      ip: { type: String },
      userAgent: { type: String },
      deviceType: { type: String },
      screenResolution: { type: String },
    },

    attemptNumber: { type: Number, default: 1 },
  },
  {
    timestamps: true,
    collection: "exam_sessions",
  }
);

examSessionSchema.index({ userId: 1, status: 1 });
examSessionSchema.index({ organizationId: 1, status: 1 });
examSessionSchema.index({ examTemplateId: 1, userId: 1 });
examSessionSchema.index({ status: 1, startedAt: 1 });
examSessionSchema.index({ "timer.lastSyncAt": 1 });

export const ExamSession = model("ExamSession", examSessionSchema);
