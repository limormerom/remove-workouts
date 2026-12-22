const SECOND_MS = 1000;

export const WORK_SECONDS = 20;
export const REST_SECONDS = 10;
export const ROUNDS = 8;
/** The last seconds of each interval that beep */
export const COUNTDOWN_SECONDS = 3;
export const EXERCISES = ["תרגיל ראשון", "תרגיל שני"];

const ROUND_SECONDS = WORK_SECONDS + REST_SECONDS;
export const TOTAL_MS = ROUNDS * ROUND_SECONDS * SECOND_MS;

export interface TabataState {
  /** 1-based */
  round: number;
  isWork: boolean;
  isDone: boolean;
  /** Whole seconds left in the current interval, rounded up */
  phaseSecondsLeft: number;
  /** Index into EXERCISES: odd rounds are the first, even rounds the second */
  exerciseIndex: number;
}

export const getTabataState = (elapsedMs: number): TabataState => {
  if (elapsedMs >= TOTAL_MS) {
    return {
      round: ROUNDS,
      isWork: false,
      isDone: true,
      phaseSecondsLeft: 0,
      exerciseIndex: (ROUNDS - 1) % EXERCISES.length,
    };
  }
  const roundMs = ROUND_SECONDS * SECOND_MS;
  const roundIndex = Math.floor(elapsedMs / roundMs);
  const inRoundMs = elapsedMs - roundIndex * roundMs;
  const workMs = WORK_SECONDS * SECOND_MS;
  const isWork = inRoundMs < workMs;
  const phaseLeftMs = isWork ? workMs - inRoundMs : roundMs - inRoundMs;

  return {
    round: roundIndex + 1,
    isWork,
    isDone: false,
    phaseSecondsLeft: Math.ceil(phaseLeftMs / SECOND_MS),
    exerciseIndex: roundIndex % EXERCISES.length,
  };
};

export const formatSeconds = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};
