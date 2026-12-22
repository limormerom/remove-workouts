export enum BeepKind {
  ROUND = "round",
  REST = "rest",
  END = "end",
  /** Countdown in the last seconds of a Tabata work interval */
  WORK_ENDING = "workEnding",
  /** Countdown in the last seconds of a Tabata rest, leading into work */
  REST_ENDING = "restEnding",
  /** A long whistle when a Tabata work interval starts or stops */
  WHISTLE = "whistle",
}
