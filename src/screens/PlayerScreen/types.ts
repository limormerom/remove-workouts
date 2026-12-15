export interface TimerState {
  round: number;
  remaining: number;
  endAt: number;
  isRunning: boolean;
  isDone: boolean;
  isStarted: boolean;
  hasRestBeeped: boolean;
}

export interface TimerView {
  round: number;
  highlightedRound: number;
  isDone: boolean;
  isRunning: boolean;
  isResting: boolean;
  isPaused: boolean;
  clockText: string;
  phaseLabel: string;
  totalLeftText: string;
  mainButtonLabel: string;
}
