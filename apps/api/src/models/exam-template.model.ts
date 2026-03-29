import { Schema, model, Types } from "mongoose";

const examTemplateSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    organizationId: { type: String, default: null },
    createdBy: { type: String, required: true },

    type: {
      type: String,
      enum: ["full_test", "listening", "reading", "writing", "speaking", "custom"],
      required: true,
    },

    sections: [
      {
        sectionType: {
          type: String,
          enum: ["listening", "reading", "writing", "speaking"],
          required: true,
        },
        title: { type: String },
        order: { type: Number, required: true },
        duration: { type: Number, required: true },

        questionGroups: [
          {
            title: { type: String },
            instruction: { type: String },
            order: { type: Number },
            questions: [
              {
                questionId: { type: Types.ObjectId, ref: "Question" },
                order: { type: Number },
              },
            ],
            sharedPassage: { type: String },
            sharedAudioUrl: { type: String },
            sharedImageUrl: { type: String },
          },
        ],
      },
    ],

    settings: {
      totalDuration: { type: Number },
      allowSectionNavigation: { type: Boolean, default: false },
      showTimer: { type: Boolean, default: true },
      shuffleQuestions: { type: Boolean, default: false },
      shuffleOptions: { type: Boolean, default: false },
      autoSubmitOnTimeout: { type: Boolean, default: true },
      maxAttempts: { type: Number, default: 1 },
      passingScore: { type: Number },
      showResultsImmediately: { type: Boolean, default: false },
      preventTabSwitch: { type: Boolean, default: true },
      requireFullScreen: { type: Boolean, default: false },
      maxTabSwitches: { type: Number, default: 3 },
    },

    assignmentType: {
      type: String,
      enum: ["all", "specific", "group"],
      default: "all",
    },
    assignedUserIds: [{ type: String }],

    availableFrom: { type: Date },
    availableUntil: { type: Date },

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    stats: {
      totalAttempts: { type: Number, default: 0 },
      avgBandScore: { type: Number, default: 0 },
      completionRate: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
    collection: "exam_templates",
  }
);

examTemplateSchema.index({ organizationId: 1, status: 1 });
examTemplateSchema.index({ type: 1, status: 1 });
examTemplateSchema.index({ availableFrom: 1, availableUntil: 1 });
examTemplateSchema.index({ assignedUserIds: 1 });

export const ExamTemplate = model("ExamTemplate", examTemplateSchema);
