import { useOutletContext } from "react-router";
import type { WorkoutsDraft } from "@/models";

export interface DraftContext {
  draft: WorkoutsDraft | null;
  setDraft: (draft: WorkoutsDraft | null) => void;
}

export const useDraft = (): DraftContext => useOutletContext<DraftContext>();
