export const CREDIT_COSTS = {
  AI_WRITING_EVAL: 1,
  AI_SPEAKING_EVAL: 2,
} as const;

export const EXAM_DEFAULTS = {
  TIMER_SYNC_INTERVAL: 30_000,     // 30 seconds
  HEARTBEAT_INTERVAL: 10_000,      // 10 seconds
  AUTOSAVE_DEBOUNCE: 2_000,        // 2 seconds
  AUTOSAVE_FORCE_INTERVAL: 10_000, // 10 seconds
  DISCONNECT_GRACE_PERIOD: 60,     // 60 seconds
  MAX_TAB_SWITCHES: 3,
} as const;

export const SECTION_DURATIONS = {
  listening: 30 * 60,   // 30 minutes
  reading: 60 * 60,     // 60 minutes
  writing: 60 * 60,     // 60 minutes
  speaking: 14 * 60,    // 14 minutes
} as const;

export const FULL_TEST_DURATION = 2 * 60 * 60 + 40 * 60; // 2 hours 40 minutes

export const BAND_SCORE_TABLE: Array<[number, number]> = [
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
  [6, 3.0],
  [0, 0.0],
];

export const API_VERSION = "v1";
export const API_PREFIX = `/api/${API_VERSION}`;
