import { Schema, model, Types } from "mongoose";

const evaluationSchema = new Schema(
  {
    examSessionId: { type: Types.ObjectId, ref: "ExamSession", required: true },
    questionId: { type: Types.ObjectId, ref: "Question", required: true },
    userId: { type: String, required: true },
    organizationId: { type: String, default: null },

    sectionType: {
      type: String,
      enum: ["listening", "reading", "writing", "speaking"],
      required: true,
    },
    questionType: { type: String, required: true },

    studentResponse: { type: Schema.Types.Mixed },

    evaluationType: {
      type: String,
      enum: ["auto", "manual", "ai"],
      required: true,
    },

    score: {
      raw: { type: Number },
      max: { type: Number },
      band: { type: Number },
      percentage: { type: Number },
    },

    writingEvaluation: {
      taskAchievement: { type: Number },
      coherenceCohesion: { type: Number },
      lexicalResource: { type: Number },
      grammaticalRange: { type: Number },
      wordCount: { type: Number },
      feedback: { type: String },
      corrections: [
        {
          original: { type: String },
          corrected: { type: String },
          explanation: { type: String },
          category: { type: String },
        },
      ],
    },

    speakingEvaluation: {
      fluencyCoherence: { type: Number },
      lexicalResource: { type: Number },
      grammaticalRange: { type: Number },
      pronunciation: { type: Number },
      audioUrl: { type: String },
      transcription: { type: String },
      feedback: { type: String },
      durationSeconds: { type: Number },
    },

    evaluatedBy: { type: String },
    evaluatedAt: { type: Date },

    reviewStatus: {
      type: String,
      enum: ["pending", "in_review", "completed", "disputed"],
      default: "completed",
    },
    reviewNotes: { type: String },
    creditsUsed: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    collection: "evaluations",
  }
);

evaluationSchema.index({ examSessionId: 1, sectionType: 1 });
evaluationSchema.index({ userId: 1, sectionType: 1 });
evaluationSchema.index({ organizationId: 1, reviewStatus: 1 });
evaluationSchema.index({ evaluationType: 1, createdAt: -1 });

export const Evaluation = model("Evaluation", evaluationSchema);
