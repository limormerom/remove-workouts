export const SECOND_MS = 1000;

export const WORK_SECONDS = 20;
export const REST_SECONDS = 10;
export const ROUNDS = 8;
export const COUNTDOWN_SECONDS = 3;
export const EXERCISES = ["תרגיל ראשון", "תרגיל שני"];

const WORK_MS = WORK_SECONDS * SECOND_MS;
const ROUND_MS = (WORK_SECONDS + REST_SECONDS) * SECOND_MS;
export const TOTAL_MS = ROUNDS * ROUND_MS;

export interface TabataState {
  round: number;
  isWork: boolean;
  isDone: boolean;
  phaseSecondsLeft: number;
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
  const roundIndex = Math.floor(elapsedMs / ROUND_MS);
  const inRoundMs = elapsedMs % ROUND_MS;
  const isWork = inRoundMs < WORK_MS;
  const phaseLeftMs = (isWork ? WORK_MS : ROUND_MS) - inRoundMs;

  return {
    round: roundIndex + 1,
    isWork,
    isDone: false,
    phaseSecondsLeft: Math.ceil(phaseLeftMs / SECOND_MS),
    exerciseIndex: roundIndex % EXERCISES.length,
  };
};
