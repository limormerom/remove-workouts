// A part's "type" in workouts.json, matched regardless of case and spacing.
export enum PartType {
  /** Every round is interval + rest, and "total" includes the rests; one exercise highlighted per round */
  EMOM = "emom",
  /** "total" is the work only; the rests come on top of it */
  AMRAP = "amrap",
  /** Rep schemes like 7/5/5/4/4 show the current round's number */
  DESCENDING = "descending",
  /** One exercise highlighted per round */
  SWAP = "swap",
  /** Every line of the exercises gets its own box */
  FOR_TIME = "for time",
}
