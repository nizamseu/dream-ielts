# AGENT 3: EXAM ENGINE DESIGN — Dream IELTS

## 1. Question Schema (Detailed Per Type)

### 1.1 Question Type Registry

| Section | Question Type | Input Type | Auto-Gradable |
|---|---|---|---|
| **Listening** | `fill_blank` | Text input | ✅ |
| | `multiple_choice` | Radio/Checkbox | ✅ |
| | `matching` | Drag & drop / Select | ✅ |
| | `map_label` | Label placement | ✅ |
| | `short_answer` | Text input | ✅ |
| | `flowchart` | Fill blanks in flowchart | ✅ |
| **Reading** | `multiple_choice` | Radio/Checkbox | ✅ |
| | `true_false_not_given` | Radio (3 options) | ✅ |
| | `yes_no_not_given` | Radio (3 options) | ✅ |
| | `matching_heading` | Select dropdown | ✅ |
| | `matching_info` | Select dropdown | ✅ |
| | `matching_feature` | Select dropdown | ✅ |
| | `matching_sentence_end` | Select dropdown | ✅ |
| | `fill_blank` | Text input | ✅ |
| | `summary_completion` | Text/Select | ✅ |
| | `diagram_label` | Text/Select | ✅ |
| | `short_answer` | Text input | ✅ |
| **Writing** | `essay` | Rich text area | ❌ (AI/Manual) |
| | `letter` | Rich text area | ❌ (AI/Manual) |
| | `graph_description` | Rich text area | ❌ (AI/Manual) |
| **Speaking** | `interview` | Audio recording | ❌ (AI/Manual) |
| | `cue_card` | Audio recording | ❌ (AI/Manual) |
| | `discussion` | Audio recording | ❌ (AI/Manual) |

### 1.2 Question Content Schema Per Type

```typescript
// ── LISTENING QUESTION STRUCTURES ──

// fill_blank
{
  section: "listening",
  questionType: "fill_blank",
  content: {
    instruction: "Listen and fill in the blanks with NO MORE THAN TWO WORDS.",
    audioUrl: "https://cdn.dreamielts.com/audio/l-fb-001.mp3",
    audioTranscript: "The receptionist said the check-in time...",
  },
  items: [
    {
      id: "q1",
      questionText: "The hotel check-in time is at ___.",
      maxWords: 2,
      correctAnswer: "2 pm",
      acceptableAnswers: ["2pm", "two pm", "2:00 pm"],
      caseSensitive: false,
      points: 1,
    },
    {
      id: "q2",
      questionText: "Guests must bring their ___ for verification.",
      maxWords: 1,
      correctAnswer: "passport",
      acceptableAnswers: ["passports"],
      caseSensitive: false,
      points: 1,
    },
  ],
}

// multiple_choice (single answer)
{
  section: "listening",
  questionType: "multiple_choice",
  content: {
    instruction: "Choose the correct answer.",
    audioUrl: "...",
  },
  items: [
    {
      id: "q1",
      questionText: "What is the main topic of the lecture?",
      options: [
        { label: "A", value: "climate_change" },
        { label: "B", value: "ocean_currents" },
        { label: "C", value: "marine_biodiversity" },
        { label: "D", value: "coral_reefs" },
      ],
      correctAnswer: "ocean_currents",
      isMultiSelect: false,
      points: 1,
    },
  ],
}

// matching
{
  section: "listening",
  questionType: "matching",
  content: {
    instruction: "Match the speakers to their roles.",
    audioUrl: "...",
  },
  items: [
    {
      id: "q1",
      matchingPairs: {
        left: [
          { id: "s1", text: "Speaker 1" },
          { id: "s2", text: "Speaker 2" },
          { id: "s3", text: "Speaker 3" },
        ],
        right: [
          { id: "r1", text: "Professor" },
          { id: "r2", text: "Student" },
          { id: "r3", text: "Librarian" },
          { id: "r4", text: "Administrator" },  // Extra option
        ],
      },
      correctAnswer: { s1: "r1", s2: "r3", s3: "r2" },
      points: 3,
    },
  ],
}

// map_label
{
  section: "listening",
  questionType: "map_label",
  content: {
    instruction: "Label the map below.",
    audioUrl: "...",
  },
  items: [
    {
      id: "q1",
      imageUrl: "https://cdn.dreamielts.com/images/campus-map.png",
      labelPositions: [
        { id: "l1", x: 120, y: 200, label: "?" },
        { id: "l2", x: 340, y: 150, label: "?" },
        { id: "l3", x: 500, y: 300, label: "?" },
      ],
      options: [
        { label: "A", value: "library" },
        { label: "B", value: "cafeteria" },
        { label: "C", value: "gymnasium" },
        { label: "D", value: "parking" },
      ],
      correctAnswer: { l1: "library", l2: "cafeteria", l3: "gymnasium" },
      points: 3,
    },
  ],
}

// ── READING QUESTION STRUCTURES ──

// true_false_not_given / yes_no_not_given
{
  section: "reading",
  questionType: "true_false_not_given",
  content: {
    instruction: "Do the following statements agree with the information given in the passage?",
    passage: "The Amazon rainforest covers approximately 5.5 million square kilometers...",
    passageTitle: "The Amazon: Earth's Greatest Treasure",
  },
  items: [
    {
      id: "q1",
      questionText: "The Amazon rainforest covers more than 6 million square kilometers.",
      options: [
        { label: "TRUE", value: "true" },
        { label: "FALSE", value: "false" },
        { label: "NOT GIVEN", value: "not_given" },
      ],
      correctAnswer: "false",
      points: 1,
    },
  ],
}

// matching_heading
{
  section: "reading",
  questionType: "matching_heading",
  content: {
    instruction: "Choose the correct heading for each paragraph.",
    passage: "...",
    passageTitle: "...",
  },
  items: [
    {
      id: "q1",
      questionText: "Paragraph A",
      options: [
        { label: "i", value: "heading_1" },
        { label: "ii", value: "heading_2" },
        { label: "iii", value: "heading_3" },
        { label: "iv", value: "heading_4" },
        { label: "v", value: "heading_5" },
      ],
      correctAnswer: "heading_2",
      points: 1,
    },
  ],
}

// summary_completion
{
  section: "reading",
  questionType: "summary_completion",
  content: {
    instruction: "Complete the summary below using words from the box.",
    passage: "...",
  },
  items: [
    {
      id: "q1",
      questionText: "The researcher found that ___ played a crucial role.",
      options: [  // Word bank
        { label: "A", value: "temperature" },
        { label: "B", value: "humidity" },
        { label: "C", value: "pressure" },
      ],
      correctAnswer: "humidity",
      // If no options → free text fill_blank
      points: 1,
    },
  ],
}

// ── WRITING QUESTION STRUCTURES ──

// essay (Task 2)
{
  section: "writing",
  questionType: "essay",
  content: {
    instruction: "Write about the following topic.",
    prompt: "Some people believe that university education should be free for all students. To what extent do you agree or disagree?",
    taskType: "task2",
  },
  items: [
    {
      id: "w1",
      questionText: "Write at least 250 words.",
      correctAnswer: null,    // No auto-grade
      metadata: {
        minWords: 250,
        maxWords: 500,
        criteria: ["task_achievement", "coherence_cohesion", "lexical_resource", "grammatical_range"],
      },
      points: 9,  // Band score
    },
  ],
}

// graph_description (Task 1)
{
  section: "writing",
  questionType: "graph_description",
  content: {
    instruction: "Summarize the information by selecting and reporting the main features.",
    prompt: "The graph below shows the percentage of urban population in four countries from 1950 to 2030.",
    taskType: "task1",
    graphImageUrl: "https://cdn.dreamielts.com/images/graph-001.png",
  },
  items: [
    {
      id: "w1",
      questionText: "Write at least 150 words.",
      correctAnswer: null,
      metadata: {
        minWords: 150,
        maxWords: 300,
        criteria: ["task_achievement", "coherence_cohesion", "lexical_resource", "grammatical_range"],
      },
      points: 9,
    },
  ],
}

// ── SPEAKING QUESTION STRUCTURES ──

// interview (Part 1)
{
  section: "speaking",
  questionType: "interview",
  content: {
    instruction: "Answer the following questions about yourself.",
    speakingPrompt: "Let's talk about your hometown.",
    preparationTime: 0,
    speakingTime: 60,
    followUpQuestions: [
      "Where is your hometown located?",
      "What do you like about your hometown?",
      "Has your hometown changed much in recent years?",
      "Would you recommend tourists visit your hometown?",
    ],
  },
  items: [
    {
      id: "s1",
      correctAnswer: null,    // Evaluated manually/AI
      metadata: {
        criteria: ["fluency_coherence", "lexical_resource", "grammatical_range", "pronunciation"],
      },
      points: 9,
    },
  ],
}

// cue_card (Part 2)
{
  section: "speaking",
  questionType: "cue_card",
  content: {
    instruction: "You will have 1 minute to prepare and then speak for 1-2 minutes.",
    speakingPrompt: "Describe a book that you have recently read.",
    preparationTime: 60,
    speakingTime: 120,
    followUpQuestions: [
      "What was the book about?",
      "Why did you choose this book?",
      "Would you recommend it to others?",
    ],
  },
  items: [{ id: "s1", correctAnswer: null, points: 9 }],
}

// discussion (Part 3)
{
  section: "speaking",
  questionType: "discussion",
  content: {
    instruction: "Let's discuss some general questions related to the topic.",
    speakingPrompt: "Reading habits in your country",
    preparationTime: 0,
    speakingTime: 300,
    followUpQuestions: [
      "Do people in your country read much?",
      "How has technology affected reading habits?",
      "Do you think reading will become less popular in the future?",
    ],
  },
  items: [{ id: "s1", correctAnswer: null, points: 9 }],
}
```

---

## 2. Answer Schema

```typescript
// ── Answer Response Structures Per Question Type ──

interface BaseAnswer {
  questionId: string;
  sectionType: "listening" | "reading" | "writing" | "speaking";
  answeredAt: Date;
  timeSpent: number;        // seconds
  isMarkedForReview: boolean;
}

// ── OBJECTIVE ANSWERS (Auto-Gradable) ──

// fill_blank answer
interface FillBlankAnswer extends BaseAnswer {
  response: {
    type: "fill_blank";
    answers: Record<string, string>;  // { "q1": "2 pm", "q2": "passport" }
  };
}

// multiple_choice answer
interface MultipleChoiceAnswer extends BaseAnswer {
  response: {
    type: "multiple_choice";
    answers: Record<string, string | string[]>;  // { "q1": "ocean_currents" } or { "q1": ["a", "b"] }
  };
}

// matching answer
interface MatchingAnswer extends BaseAnswer {
  response: {
    type: "matching";
    answers: Record<string, Record<string, string>>;  // { "q1": { "s1": "r1", "s2": "r3" } }
  };
}

// map_label answer
interface MapLabelAnswer extends BaseAnswer {
  response: {
    type: "map_label";
    answers: Record<string, Record<string, string>>;  // { "q1": { "l1": "library", "l2": "cafeteria" } }
  };
}

// true_false_not_given answer
interface TFNGAnswer extends BaseAnswer {
  response: {
    type: "true_false_not_given" | "yes_no_not_given";
    answers: Record<string, "true" | "false" | "not_given" | "yes" | "no">;
  };
}

// matching_heading answer
interface MatchingHeadingAnswer extends BaseAnswer {
  response: {
    type: "matching_heading" | "matching_info" | "matching_feature" | "matching_sentence_end";
    answers: Record<string, string>;  // { "q1": "heading_2", "q2": "heading_5" }
  };
}

// summary_completion answer
interface SummaryCompletionAnswer extends BaseAnswer {
  response: {
    type: "summary_completion";
    answers: Record<string, string>;  // { "q1": "humidity" }
  };
}

// flowchart answer
interface FlowchartAnswer extends BaseAnswer {
  response: {
    type: "flowchart";
    answers: Record<string, string>;  // { "q1": "evaporation", "q2": "condensation" }
  };
}

// ── SUBJECTIVE ANSWERS (Manual/AI Evaluation) ──

// Writing answer
interface WritingAnswer extends BaseAnswer {
  response: {
    type: "essay" | "letter" | "graph_description";
    text: string;                    // The written response
    wordCount: number;
    draftHistory: Array<{            // Autosave snapshots
      text: string;
      savedAt: Date;
    }>;
  };
}

// Speaking answer
interface SpeakingAnswer extends BaseAnswer {
  response: {
    type: "interview" | "cue_card" | "discussion";
    audioUrl: string;                // Uploaded recording URL
    audioDuration: number;           // seconds
    recordingChunks: Array<{         // Individual parts
      questionIndex: number;
      audioUrl: string;
      duration: number;
    }>;
  };
}
```

---

## 3. Question-Type Registry System

### 3.1 Handler Interface

```typescript
// question-types/base.handler.ts

export interface IQuestionTypeHandler {
  /** Unique type identifier */
  readonly type: string;
  
  /** Section this handler belongs to */
  readonly section: "listening" | "reading" | "writing" | "speaking";
  
  /** Whether this type supports auto-grading */
  readonly isAutoGradable: boolean;

  /**
   * Validate question content when creating/editing
   */
  validateQuestion(content: any, items: any[]): ValidationResult;

  /**
   * Validate student answer format
   */
  validateAnswer(answer: any, items: any[]): ValidationResult;

  /**
   * Auto-grade the answer (objective types only)
   */
  evaluate(answer: any, items: any[]): EvaluationResult;

  /**
   * Prepare question for client (strip correct answers)
   */
  sanitizeForClient(question: any): any;

  /**
   * Get scoring summary
   */
  getMaxScore(items: any[]): number;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface EvaluationResult {
  totalPoints: number;
  maxPoints: number;
  itemResults: Array<{
    itemId: string;
    isCorrect: boolean;
    points: number;
    maxPoints: number;
    studentAnswer: any;
    correctAnswer: any;
  }>;
}
```

### 3.2 Registry Implementation

```typescript
// question-types/registry.ts

import { IQuestionTypeHandler } from "./base.handler";

class QuestionTypeRegistry {
  private handlers = new Map<string, IQuestionTypeHandler>();

  register(handler: IQuestionTypeHandler): void {
    const key = `${handler.section}:${handler.type}`;
    if (this.handlers.has(key)) {
      throw new Error(`Handler already registered: ${key}`);
    }
    this.handlers.set(key, handler);
  }

  getHandler(section: string, type: string): IQuestionTypeHandler {
    const key = `${section}:${type}`;
    const handler = this.handlers.get(key);
    if (!handler) {
      throw new Error(`No handler registered for: ${key}`);
    }
    return handler;
  }

  getAllTypes(): Array<{ section: string; type: string; autoGradable: boolean }> {
    return Array.from(this.handlers.values()).map((h) => ({
      section: h.section,
      type: h.type,
      autoGradable: h.isAutoGradable,
    }));
  }

  getTypesForSection(section: string): IQuestionTypeHandler[] {
    return Array.from(this.handlers.values()).filter((h) => h.section === section);
  }
}

export const questionTypeRegistry = new QuestionTypeRegistry();
```

### 3.3 Handler Registration

```typescript
// question-types/index.ts — Auto-register all handlers

import { questionTypeRegistry } from "./registry";

// Listening handlers
import { ListeningFillBlankHandler } from "./listening/fill-blank.handler";
import { ListeningMultipleChoiceHandler } from "./listening/multiple-choice.handler";
import { ListeningMatchingHandler } from "./listening/matching.handler";
import { ListeningMapLabelHandler } from "./listening/map-label.handler";
import { ListeningShortAnswerHandler } from "./listening/short-answer.handler";
import { ListeningFlowchartHandler } from "./listening/flowchart.handler";

// Reading handlers
import { ReadingMultipleChoiceHandler } from "./reading/multiple-choice.handler";
import { ReadingTFNGHandler } from "./reading/true-false-not-given.handler";
import { ReadingYNNGHandler } from "./reading/yes-no-not-given.handler";
import { ReadingMatchingHeadingHandler } from "./reading/matching-heading.handler";
import { ReadingMatchingInfoHandler } from "./reading/matching-info.handler";
import { ReadingMatchingFeatureHandler } from "./reading/matching-feature.handler";
import { ReadingMatchingSentenceEndHandler } from "./reading/matching-sentence-end.handler";
import { ReadingFillBlankHandler } from "./reading/fill-blank.handler";
import { ReadingSummaryCompletionHandler } from "./reading/summary-completion.handler";
import { ReadingDiagramLabelHandler } from "./reading/diagram-label.handler";
import { ReadingShortAnswerHandler } from "./reading/short-answer.handler";

// Writing handlers
import { WritingEssayHandler } from "./writing/essay.handler";
import { WritingLetterHandler } from "./writing/letter.handler";
import { WritingGraphDescriptionHandler } from "./writing/graph-description.handler";

// Speaking handlers
import { SpeakingInterviewHandler } from "./speaking/interview.handler";
import { SpeakingCueCardHandler } from "./speaking/cue-card.handler";
import { SpeakingDiscussionHandler } from "./speaking/discussion.handler";

// Register all
const allHandlers = [
  new ListeningFillBlankHandler(),
  new ListeningMultipleChoiceHandler(),
  new ListeningMatchingHandler(),
  new ListeningMapLabelHandler(),
  new ListeningShortAnswerHandler(),
  new ListeningFlowchartHandler(),
  new ReadingMultipleChoiceHandler(),
  new ReadingTFNGHandler(),
  new ReadingYNNGHandler(),
  new ReadingMatchingHeadingHandler(),
  new ReadingMatchingInfoHandler(),
  new ReadingMatchingFeatureHandler(),
  new ReadingMatchingSentenceEndHandler(),
  new ReadingFillBlankHandler(),
  new ReadingSummaryCompletionHandler(),
  new ReadingDiagramLabelHandler(),
  new ReadingShortAnswerHandler(),
  new WritingEssayHandler(),
  new WritingLetterHandler(),
  new WritingGraphDescriptionHandler(),
  new SpeakingInterviewHandler(),
  new SpeakingCueCardHandler(),
  new SpeakingDiscussionHandler(),
];

allHandlers.forEach((handler) => questionTypeRegistry.register(handler));
```

### 3.4 Example Handler Implementation

```typescript
// question-types/listening/fill-blank.handler.ts

import { IQuestionTypeHandler, EvaluationResult, ValidationResult } from "../base.handler";

export class ListeningFillBlankHandler implements IQuestionTypeHandler {
  readonly type = "fill_blank";
  readonly section = "listening" as const;
  readonly isAutoGradable = true;

  validateQuestion(content: any, items: any[]): ValidationResult {
    const errors: string[] = [];

    if (!content.audioUrl) errors.push("Audio URL is required for listening questions");
    if (!content.instruction) errors.push("Instruction is required");
    if (!items.length) errors.push("At least one item is required");

    for (const item of items) {
      if (!item.correctAnswer) errors.push(`Item ${item.id}: correctAnswer is required`);
      if (!item.maxWords) errors.push(`Item ${item.id}: maxWords is required`);
    }

    return { isValid: errors.length === 0, errors };
  }

  validateAnswer(answer: any, items: any[]): ValidationResult {
    const errors: string[] = [];
    
    if (!answer?.answers || typeof answer.answers !== "object") {
      errors.push("Invalid answer format");
      return { isValid: false, errors };
    }

    for (const item of items) {
      const studentAnswer = answer.answers[item.id];
      if (studentAnswer && typeof studentAnswer === "string") {
        const wordCount = studentAnswer.trim().split(/\s+/).length;
        if (wordCount > item.maxWords) {
          errors.push(`Item ${item.id}: exceeds max word limit (${item.maxWords})`);
        }
      }
    }

    return { isValid: errors.length === 0, errors };
  }

  evaluate(answer: any, items: any[]): EvaluationResult {
    const itemResults = items.map((item) => {
      const studentAnswer = (answer.answers[item.id] || "").trim().toLowerCase();
      const correctAnswer = item.correctAnswer.toString().trim().toLowerCase();
      
      // Check primary answer
      let isCorrect = this.fuzzyMatch(studentAnswer, correctAnswer, item.caseSensitive);
      
      // Check acceptable alternatives
      if (!isCorrect && item.acceptableAnswers?.length) {
        isCorrect = item.acceptableAnswers.some((alt: string) =>
          this.fuzzyMatch(studentAnswer, alt.trim().toLowerCase(), item.caseSensitive)
        );
      }

      return {
        itemId: item.id,
        isCorrect,
        points: isCorrect ? item.points : 0,
        maxPoints: item.points,
        studentAnswer: answer.answers[item.id] || "",
        correctAnswer: item.correctAnswer,
      };
    });

    return {
      totalPoints: itemResults.reduce((sum, r) => sum + r.points, 0),
      maxPoints: itemResults.reduce((sum, r) => sum + r.maxPoints, 0),
      itemResults,
    };
  }

  sanitizeForClient(question: any): any {
    const sanitized = JSON.parse(JSON.stringify(question));
    
    // Remove correct answers
    sanitized.items.forEach((item: any) => {
      delete item.correctAnswer;
      delete item.acceptableAnswers;
    });

    // Remove transcript during exam
    delete sanitized.content.audioTranscript;
    
    return sanitized;
  }

  getMaxScore(items: any[]): number {
    return items.reduce((sum, item) => sum + (item.points || 1), 0);
  }

  private fuzzyMatch(student: string, correct: string, caseSensitive: boolean): boolean {
    if (!caseSensitive) {
      student = student.toLowerCase();
      correct = correct.toLowerCase();
    }
    
    // Exact match
    if (student === correct) return true;
    
    // Remove extra spaces
    if (student.replace(/\s+/g, " ") === correct.replace(/\s+/g, " ")) return true;
    
    // Remove articles for comparison
    const stripArticles = (s: string) => s.replace(/^(the|a|an)\s+/i, "");
    if (stripArticles(student) === stripArticles(correct)) return true;
    
    return false;
  }
}
```

---

## 4. Evaluation Logic Per Type

### 4.1 Auto-Grading Flow

```typescript
// evaluation/auto-grader.ts

import { questionTypeRegistry } from "../exam/question-types/registry";
import { ExamSession } from "../models/exam-session.model";
import { Question } from "../models/question.model";

export class AutoGrader {
  async gradeSession(sessionId: string): Promise<GradingResult> {
    const session = await ExamSession.findById(sessionId).lean();
    if (!session) throw new Error("Session not found");

    const results: SectionResult[] = [];

    // Grade each section
    for (const section of ["listening", "reading"]) {
      const sectionAnswers = session.answers.filter(
        (a: any) => a.sectionType === section
      );

      let sectionTotal = 0;
      let sectionMax = 0;

      for (const answer of sectionAnswers) {
        const question = await Question.findById(answer.questionId).lean();
        if (!question) continue;

        const handler = questionTypeRegistry.getHandler(
          question.section,
          question.questionType
        );

        if (!handler.isAutoGradable) continue;

        const result = handler.evaluate(answer.response, question.items);
        
        sectionTotal += result.totalPoints;
        sectionMax += result.maxPoints;

        // Update answer with score
        await ExamSession.updateOne(
          { _id: sessionId, "answers.questionId": answer.questionId },
          {
            $set: {
              "answers.$.autoScore": {
                points: result.totalPoints,
                maxPoints: result.maxPoints,
                isCorrect: result.totalPoints === result.maxPoints,
              },
            },
          }
        );
      }

      results.push({
        sectionType: section,
        rawScore: sectionTotal,
        maxScore: sectionMax,
        percentage: sectionMax > 0 ? (sectionTotal / sectionMax) * 100 : 0,
        bandScore: this.rawToBandScore(section, sectionTotal, sectionMax),
      });
    }

    return { sections: results };
  }

  /**
   * Convert raw score to IELTS band score (0-9)
   * Based on official IELTS band score conversion tables
   */
  private rawToBandScore(section: string, raw: number, max: number): number {
    const percentage = max > 0 ? (raw / max) * 100 : 0;

    // Approximate IELTS band conversion
    const bandTable: Array<[number, number]> = [
      [95, 9.0],
      [87, 8.5],
      [80, 8.0],
      [72, 7.5],
      [65, 7.0],
      [57, 6.5],
      [50, 6.0],
      [40, 5.5],
      [32, 5.0],
      [25, 4.5],
      [18, 4.0],
      [12, 3.5],
      [6,  3.0],
      [0,  0.0],
    ];

    for (const [threshold, band] of bandTable) {
      if (percentage >= threshold) return band;
    }
    return 0;
  }
}
```

### 4.2 Writing Evaluation (Manual + AI)

```typescript
// evaluation/scorers/writing.scorer.ts

export class WritingScorer {
  /**
   * AI-assisted evaluation (uses configurable AI provider)
   */
  async evaluateWithAI(
    response: string,
    question: any,
    provider: string = "openai"
  ): Promise<WritingEvaluation> {
    // 1. Check credit availability (happens in middleware)
    
    // 2. Call AI evaluation service
    const prompt = this.buildEvaluationPrompt(response, question);
    
    // Provider-agnostic AI call
    const aiResult = await this.callAIProvider(provider, prompt);
    
    // 3. Parse AI response into structured format
    return {
      taskAchievement: aiResult.taskAchievement,       // 1-9
      coherenceCohesion: aiResult.coherenceCohesion,     // 1-9
      lexicalResource: aiResult.lexicalResource,         // 1-9
      grammaticalRange: aiResult.grammaticalRange,       // 1-9
      overallBand: this.calculateWritingBand([
        aiResult.taskAchievement,
        aiResult.coherenceCohesion,
        aiResult.lexicalResource,
        aiResult.grammaticalRange,
      ]),
      wordCount: this.countWords(response),
      feedback: aiResult.feedback,
      corrections: aiResult.corrections,
    };
  }

  /**
   * Manual evaluation by teacher
   */
  async evaluateManually(
    sessionId: string,
    questionId: string,
    evaluation: ManualWritingInput
  ): Promise<WritingEvaluation> {
    return {
      taskAchievement: evaluation.taskAchievement,
      coherenceCohesion: evaluation.coherenceCohesion,
      lexicalResource: evaluation.lexicalResource,
      grammaticalRange: evaluation.grammaticalRange,
      overallBand: this.calculateWritingBand([
        evaluation.taskAchievement,
        evaluation.coherenceCohesion,
        evaluation.lexicalResource,
        evaluation.grammaticalRange,
      ]),
      feedback: evaluation.feedback,
      corrections: evaluation.corrections || [],
      wordCount: evaluation.wordCount,
    };
  }

  private calculateWritingBand(scores: number[]): number {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    return Math.round(avg * 2) / 2; // Round to nearest 0.5
  }

  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter(Boolean).length;
  }

  private buildEvaluationPrompt(response: string, question: any): string {
    return `
You are an IELTS Writing examiner. Evaluate the following response.

Task Type: ${question.content.taskType}
Prompt: ${question.content.prompt}
${question.content.graphImageUrl ? `[Graph/Chart provided]` : ""}

Student Response:
${response}

Evaluate on these criteria (each scored 1-9):
1. Task Achievement / Task Response
2. Coherence and Cohesion
3. Lexical Resource
4. Grammatical Range and Accuracy

Provide:
- Score for each criterion (1-9)
- Detailed feedback
- Specific corrections with explanations

Return as JSON.
    `.trim();
  }
}
```

### 4.3 Speaking Evaluation

```typescript
// evaluation/scorers/speaking.scorer.ts

export class SpeakingScorer {
  async evaluateWithAI(
    audioUrl: string,
    transcription: string,
    question: any,
    provider: string = "openai"
  ): Promise<SpeakingEvaluation> {
    // Speaking AI evaluation costs 2 credits (vs 1 for writing)
    
    const prompt = `
You are an IELTS Speaking examiner. Evaluate the following response.

Part: ${question.questionType} (${this.getPartLabel(question.questionType)})
Topic: ${question.content.speakingPrompt}

Transcription:
${transcription}

Evaluate on these criteria (each scored 1-9):
1. Fluency and Coherence
2. Lexical Resource
3. Grammatical Range and Accuracy
4. Pronunciation

Provide detailed feedback.
    `;

    const aiResult = await this.callAIProvider(provider, prompt);

    return {
      fluencyCoherence: aiResult.fluencyCoherence,
      lexicalResource: aiResult.lexicalResource,
      grammaticalRange: aiResult.grammaticalRange,
      pronunciation: aiResult.pronunciation,
      overallBand: this.calculateSpeakingBand([
        aiResult.fluencyCoherence,
        aiResult.lexicalResource,
        aiResult.grammaticalRange,
        aiResult.pronunciation,
      ]),
      feedback: aiResult.feedback,
      transcription,
      durationSeconds: aiResult.duration,
    };
  }

  private getPartLabel(type: string): string {
    const labels: Record<string, string> = {
      interview: "Part 1 - Introduction",
      cue_card: "Part 2 - Long Turn",
      discussion: "Part 3 - Discussion",
    };
    return labels[type] || type;
  }

  private calculateSpeakingBand(scores: number[]): number {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    return Math.round(avg * 2) / 2;
  }
}
```

---

## 5. Exam Lifecycle

### 5.1 State Machine

```
┌──────────────┐
│  NOT STARTED │ ◄── Student assigned/clicks "Start"
└──────┬───────┘
       │ start()
       ▼
┌──────────────┐
│ IN PROGRESS  │ ◄── Active exam session
│              │     Timer running
│              │     Autosave active
└──┬───────┬───┘
   │       │
   │       │ timeout / explicit submit
   │       ▼
   │  ┌──────────────┐
   │  │  SUBMITTED   │ ◄── Student submits or auto-submit on timeout
   │  └──────┬───────┘
   │         │ evaluate()
   │         ▼
   │  ┌──────────────┐
   │  │  EVALUATING  │ ◄── Auto-grade + queue manual/AI eval
   │  └──────┬───────┘
   │         │ complete()
   │         ▼
   │  ┌──────────────┐
   │  │  COMPLETED   │ ◄── All evaluations done, results available
   │  └──────────────┘
   │
   │ disconnect (grace period expires)
   ▼
┌──────────────┐
│  ABANDONED   │ ◄── Student never returned
└──────────────┘
```

### 5.2 State Transition Rules

```typescript
const VALID_TRANSITIONS: Record<string, string[]> = {
  not_started:   ["in_progress"],
  in_progress:   ["submitted", "auto_submitted", "paused", "abandoned"],
  paused:        ["in_progress", "abandoned"],
  submitted:     ["evaluating"],
  auto_submitted:["evaluating"],
  evaluating:    ["completed"],
  completed:     [],                // Terminal state
  abandoned:     [],                // Terminal state
};

function canTransition(from: string, to: string): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}
```

### 5.3 Exam Start Flow

```typescript
async function startExamSession(userId: string, examTemplateId: string): Promise<ExamSession> {
  // 1. Validate subscription (mock test quota)
  const access = await subscriptionService.canPerformAction(userId, "mockTest");
  if (!access.allowed) throw new ApiError(402, access.reason);

  // 2. Load exam template
  const template = await ExamTemplate.findById(examTemplateId);
  if (!template || template.status !== "published") {
    throw new ApiError(404, "Exam not found");
  }

  // 3. Check scheduling
  const now = new Date();
  if (template.availableFrom && now < template.availableFrom) {
    throw new ApiError(400, "Exam not yet available");
  }
  if (template.availableUntil && now > template.availableUntil) {
    throw new ApiError(400, "Exam is no longer available");
  }

  // 4. Check attempt limit
  const existingAttempts = await ExamSession.countDocuments({
    examTemplateId,
    userId,
    status: { $in: ["completed", "submitted", "evaluating"] },
  });
  if (existingAttempts >= template.settings.maxAttempts) {
    throw new ApiError(400, "Maximum attempts reached");
  }

  // 5. Check for existing active session (resume support)
  const activeSession = await ExamSession.findOne({
    examTemplateId,
    userId,
    status: { $in: ["in_progress", "paused"] },
  });
  if (activeSession) {
    // Resume existing session
    activeSession.status = "in_progress";
    activeSession.isConnected = true;
    activeSession.lastHeartbeat = new Date();
    await activeSession.save();
    return activeSession;
  }

  // 6. Create new session
  const session = new ExamSession({
    examTemplateId,
    userId,
    organizationId: await getUserOrganizationId(userId),
    status: "in_progress",
    startedAt: now,
    timer: {
      totalDuration: template.settings.totalDuration,
      elapsedSeconds: 0,
      lastSyncAt: now,
      sectionTimers: template.sections.map((s) => ({
        sectionType: s.sectionType,
        sectionOrder: s.order,
        duration: s.duration,
        elapsedSeconds: 0,
        startedAt: null,
        isLocked: false,
      })),
    },
    answers: [],
    isConnected: true,
    lastHeartbeat: now,
    attemptNumber: existingAttempts + 1,
  });

  await session.save();

  // 7. Deduct mock test credit
  const sub = await subscriptionService.getUserAccess(userId);
  if (sub.subscription) {
    await subscriptionService.consumeCredits(
      sub.subscription.id,
      "MOCK_TEST",
      1,
      { examTemplateId, sessionId: session._id.toString() }
    );
  }

  return session;
}
```

---

## 6. Timer + Autosave Design

### 6.1 Server-Authoritative Timer

```typescript
// exam-session/timer.service.ts

export class TimerService {
  /**
   * Timer is managed server-side to prevent client manipulation.
   * Client shows a local timer but syncs with server every 30 seconds.
   */

  async syncTimer(sessionId: string): Promise<TimerState> {
    const session = await ExamSession.findById(sessionId);
    if (!session || session.status !== "in_progress") {
      throw new Error("No active session");
    }

    const now = new Date();
    const lastSync = session.timer.lastSyncAt;
    const elapsed = Math.floor((now.getTime() - lastSync.getTime()) / 1000);

    // Update elapsed time
    session.timer.elapsedSeconds += elapsed;
    session.timer.lastSyncAt = now;

    // Check total timeout
    if (session.timer.elapsedSeconds >= session.timer.totalDuration) {
      // Auto-submit
      session.status = "auto_submitted";
      session.submittedAt = now;
      await session.save();
      
      return {
        status: "expired",
        totalRemaining: 0,
        elapsedSeconds: session.timer.elapsedSeconds,
        autoSubmitted: true,
      };
    }

    // Update section timer
    const currentSectionTimer = session.timer.sectionTimers[session.currentSection];
    if (currentSectionTimer && currentSectionTimer.startedAt) {
      currentSectionTimer.elapsedSeconds += elapsed;

      // Check section timeout
      if (currentSectionTimer.elapsedSeconds >= currentSectionTimer.duration) {
        currentSectionTimer.isLocked = true;
        currentSectionTimer.completedAt = now;
      }
    }

    await session.save();

    return {
      status: "active",
      totalRemaining: session.timer.totalDuration - session.timer.elapsedSeconds,
      elapsedSeconds: session.timer.elapsedSeconds,
      sectionTimers: session.timer.sectionTimers.map((st) => ({
        sectionType: st.sectionType,
        remaining: st.duration - st.elapsedSeconds,
        isLocked: st.isLocked,
      })),
      autoSubmitted: false,
    };
  }

  /**
   * Detect stale sessions (disconnected without reconnect)
   * Runs as a periodic job every 2 minutes
   */
  async cleanupStaleSessions(): Promise<void> {
    const gracePeriod = 60; // seconds
    const cutoff = new Date(Date.now() - gracePeriod * 1000);

    const staleSessions = await ExamSession.find({
      status: "in_progress",
      isConnected: false,
      disconnectedAt: { $lte: cutoff },
    });

    for (const session of staleSessions) {
      session.status = "auto_submitted";
      session.submittedAt = new Date();
      await session.save();
      
      // Trigger evaluation
      await autoGrader.gradeSession(session._id.toString());
    }
  }
}
```

### 6.2 Timer Sync via Socket.IO

```typescript
// socket/handlers/timer.handler.ts

export function setupTimerHandler(socket: Socket, io: Namespace) {
  const timerService = new TimerService();
  
  // Sync timer every 30 seconds
  const syncInterval = setInterval(async () => {
    try {
      const sessionId = socket.data.examSessionId;
      if (!sessionId) return;
      
      const timerState = await timerService.syncTimer(sessionId);
      
      socket.emit("exam:timer:sync", timerState);
      
      // Send warnings
      if (timerState.totalRemaining <= 300 && timerState.totalRemaining > 295) {
        socket.emit("exam:timer:warning", { minutesLeft: 5 });
      }
      if (timerState.totalRemaining <= 60 && timerState.totalRemaining > 55) {
        socket.emit("exam:timer:warning", { minutesLeft: 1 });
      }
      
      // Auto-submit
      if (timerState.autoSubmitted) {
        socket.emit("exam:timer:expired", { sessionId });
        clearInterval(syncInterval);
      }
    } catch (err) {
      console.error("Timer sync error:", err);
    }
  }, 30_000);

  socket.on("disconnect", () => clearInterval(syncInterval));
}
```

### 6.3 Autosave Design

```typescript
// socket/handlers/autosave.handler.ts

export function setupAutosaveHandler(socket: Socket) {
  // Client sends "exam:answer:save" with debounced answer data
  socket.on("exam:answer:save", async (data: AnswerSavePayload) => {
    try {
      const { sessionId, questionId, response, timeSpent } = data;
      
      // Validate session ownership
      if (socket.data.examSessionId !== sessionId) {
        return socket.emit("exam:error", { message: "Session mismatch" });
      }

      // Upsert answer
      const session = await ExamSession.findById(sessionId);
      if (!session || session.status !== "in_progress") {
        return socket.emit("exam:error", { message: "Session not active" });
      }

      const existingAnswerIdx = session.answers.findIndex(
        (a: any) => a.questionId.toString() === questionId
      );

      const answerData = {
        questionId,
        sectionType: data.sectionType,
        response,
        answeredAt: new Date(),
        timeSpent: timeSpent || 0,
        isMarkedForReview: data.isMarkedForReview || false,
        changeCount: 0,
      };

      if (existingAnswerIdx >= 0) {
        // Update existing answer
        answerData.changeCount = session.answers[existingAnswerIdx].changeCount + 1;
        session.answers[existingAnswerIdx] = {
          ...session.answers[existingAnswerIdx],
          ...answerData,
        };
      } else {
        // Add new answer
        session.answers.push(answerData);
      }

      await session.save();

      // Acknowledge save
      socket.emit("exam:answer:saved", {
        questionId,
        savedAt: new Date(),
        success: true,
      });
    } catch (err) {
      socket.emit("exam:answer:saved", {
        questionId: data.questionId,
        success: false,
        error: "Failed to save answer",
      });
    }
  });
}
```

### 6.4 Client-Side Autosave (Reference)

```typescript
// Client-side autosave implementation (for reference)

class AutosaveManager {
  private debounceTimers = new Map<string, NodeJS.Timeout>();
  private DEBOUNCE_MS = 2000; // 2 second debounce
  private FORCE_SAVE_MS = 10000; // Force save every 10 seconds
  private lastForceSave = new Map<string, number>();

  saveAnswer(questionId: string, response: any, sectionType: string) {
    // Clear existing debounce
    const existing = this.debounceTimers.get(questionId);
    if (existing) clearTimeout(existing);

    // Check force save
    const lastForce = this.lastForceSave.get(questionId) || 0;
    if (Date.now() - lastForce >= this.FORCE_SAVE_MS) {
      this.emitSave(questionId, response, sectionType);
      this.lastForceSave.set(questionId, Date.now());
      return;
    }

    // Debounced save
    const timer = setTimeout(() => {
      this.emitSave(questionId, response, sectionType);
      this.debounceTimers.delete(questionId);
    }, this.DEBOUNCE_MS);

    this.debounceTimers.set(questionId, timer);
  }

  private emitSave(questionId: string, response: any, sectionType: string) {
    socket.emit("exam:answer:save", {
      sessionId: currentSessionId,
      questionId,
      sectionType,
      response,
      timeSpent: timeTracker.getTimeForQuestion(questionId),
      isMarkedForReview: reviewFlags.get(questionId) || false,
    });
  }

  // Flush all pending saves (on section change, submit, or disconnect warning)
  flushAll() {
    for (const [questionId, timer] of this.debounceTimers) {
      clearTimeout(timer);
      // Immediate save (implementation omitted for brevity)
    }
    this.debounceTimers.clear();
  }
}
```

---

## 7. Anti-Cheating Basics

### 7.1 Client-Side Detection

```typescript
// Client-side anti-cheat monitoring

export class ProctorMonitor {
  private socket: Socket;
  private tabSwitchCount = 0;
  private maxTabSwitches: number;

  constructor(socket: Socket, settings: ExamSettings) {
    this.socket = socket;
    this.maxTabSwitches = settings.maxTabSwitches || 3;
  }

  start() {
    // Tab switch / window blur
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.tabSwitchCount++;
        this.socket.emit("proctor:tab:switch", {
          count: this.tabSwitchCount,
          timestamp: Date.now(),
        });
      }
    });

    window.addEventListener("blur", () => {
      this.socket.emit("proctor:window:blur", { timestamp: Date.now() });
    });

    // Fullscreen exit
    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement) {
        this.socket.emit("proctor:fullscreen:exit", { timestamp: Date.now() });
      }
    });

    // Copy prevention
    document.addEventListener("copy", (e) => {
      e.preventDefault();
      this.socket.emit("proctor:copy:attempt", { timestamp: Date.now() });
    });

    // Right-click prevention
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });

    // Keyboard shortcuts prevention
    document.addEventListener("keydown", (e) => {
      // Prevent Ctrl+C, Ctrl+V, Ctrl+A, F12
      if (
        (e.ctrlKey && ["c", "v", "a", "u"].includes(e.key.toLowerCase())) ||
        e.key === "F12"
      ) {
        e.preventDefault();
        this.socket.emit("proctor:copy:attempt", { 
          key: e.key, 
          timestamp: Date.now() 
        });
      }
    });
  }
}
```

### 7.2 Server-Side Logging

```typescript
// socket/namespaces/proctor.namespace.ts

export function setupProctorNamespace(io: Server) {
  const proctor = io.of("/proctor");

  proctor.use(authMiddleware);

  proctor.on("connection", (socket) => {
    // Log all proctoring events
    const proctorEvents = [
      "proctor:tab:switch",
      "proctor:window:blur",
      "proctor:fullscreen:exit",
      "proctor:copy:attempt",
    ];

    for (const event of proctorEvents) {
      socket.on(event, async (data) => {
        const sessionId = socket.data.examSessionId;
        
        // Log to exam session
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

        // Alert admin dashboard in real-time
        const dashboardNs = io.of("/dashboard");
        dashboardNs.to(`org:${socket.data.organizationId}`).emit("proctor:alert", {
          sessionId,
          userId: socket.data.user.id,
          userName: socket.data.user.name,
          event: event.replace("proctor:", ""),
          data,
          timestamp: new Date(),
        });

        // Auto-action: force submit if tab switches exceed limit
        if (event === "proctor:tab:switch") {
          const session = await ExamSession.findById(sessionId);
          const settings = await getExamSettings(session.examTemplateId);
          
          if (session.tabSwitchCount >= settings.maxTabSwitches) {
            socket.emit("exam:force:submit", {
              reason: "Maximum tab switches exceeded",
            });
          }
        }
      });
    }
  });
}
```

### 7.3 Anti-Cheat Summary

| Measure | Type | Action |
|---|---|---|
| Tab switch detection | Client → Server | Log + warn + force-submit after limit |
| Window blur detection | Client → Server | Log event |
| Fullscreen enforcement | Client → Server | Prompt to re-enter fullscreen |
| Copy/paste prevention | Client | Block + log attempt |
| Right-click prevention | Client | Block |
| DevTools detection | Client → Server | Log attempt |
| Server-side timer | Server | Prevent timer manipulation |
| IP/Device logging | Server | Record client info |
| Heartbeat monitoring | Server | Detect disconnection |
| Answer change tracking | Server | Flag excessive changes |
| Admin real-time alerts | Server → Admin | Live proctor dashboard |
