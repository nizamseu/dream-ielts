import { Schema, model, Types } from "mongoose";

const questionSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    organizationId: { type: String, default: null },
    createdBy: { type: String, required: true },

    section: {
      type: String,
      enum: ["listening", "reading", "writing", "speaking"],
      required: true,
    },
    questionType: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    tags: [{ type: String }],

    content: {
      instruction: { type: String, required: true },
      audioUrl: { type: String },
      audioTranscript: { type: String },
      passage: { type: String },
      passageTitle: { type: String },
      prompt: { type: String },
      taskType: { type: String },
      graphImageUrl: { type: String },
      speakingPrompt: { type: String },
      preparationTime: { type: Number },
      speakingTime: { type: Number },
      followUpQuestions: [{ type: String }],
    },

    items: [
      {
        id: { type: String, required: true },
        questionText: { type: String },
        options: [
          {
            label: { type: String },
            value: { type: String },
            imageUrl: { type: String },
          },
        ],
        matchingPairs: {
          left: [{ id: String, text: String }],
          right: [{ id: String, text: String }],
        },
        blankPosition: { type: Number },
        maxWords: { type: Number },
        isMultiSelect: { type: Boolean, default: false },
        imageUrl: { type: String },
        labelPositions: [
          {
            id: { type: String },
            x: { type: Number },
            y: { type: Number },
            label: { type: String },
          },
        ],
        flowchartData: { type: Schema.Types.Mixed },
        correctAnswer: { type: Schema.Types.Mixed, required: true },
        points: { type: Number, default: 1 },
        acceptableAnswers: [{ type: String }],
        caseSensitive: { type: Boolean, default: false },
        metadata: { type: Schema.Types.Mixed },
      },
    ],

    estimatedTime: { type: Number },
    totalPoints: { type: Number },
    status: {
      type: String,
      enum: ["draft", "review", "published", "archived"],
      default: "draft",
    },

    mediaAssets: [
      {
        type: { type: String, enum: ["audio", "image", "video"] },
        url: { type: String },
        publicId: { type: String },
        duration: { type: Number },
      },
    ],
  },
  {
    timestamps: true,
    collection: "questions",
  }
);

questionSchema.index({ section: 1, questionType: 1, difficulty: 1 });
questionSchema.index({ organizationId: 1, section: 1 });
questionSchema.index({ status: 1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ code: 1 }, { unique: true });

export const Question = model("Question", questionSchema);
