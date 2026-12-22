export interface TimerState {
  round: number;
  /** In the rest after the round */
  isResting: boolean;
  /** What is left of the current phase (the round's work, or its rest) */
  remaining: number;
  isRunning: boolean;
  isDone: boolean;
  isStarted: boolean;
}

export interface TimerView {
  round: number;
  highlightedRound: number;
  isDone: boolean;
  isRunning: boolean;
  isResting: boolean;
  isPaused: boolean;
  isLastRound: boolean;
  canSkip: boolean;
  setLabel: string;
  setHint: string;
  clockText: string;
  phaseLabel: string;
  totalLeftText: string;
  mainButtonLabel: string;
}
