export interface TimerState {
  round: number;
  isResting: boolean;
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
  clockText: string;
  restText: string;
  totalLeftText: string;
  mainButtonLabel: string;
}
