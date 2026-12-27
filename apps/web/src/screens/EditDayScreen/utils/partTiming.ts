import { PartType } from "@/enum";
import type { PartDraft } from "@/screens/EditDayScreen/types";
import { formatTime, parseTime } from "@/utils/timeUtils";

const ROUNDS_PATTERN = /^[1-9]\d*$/;

interface Timing {
  type: string;
  interval: string;
  rest: string;
}

const getCycle = ({ type, interval, rest }: Timing): number => {
  const isEmom = type.trim().toLowerCase() === PartType.EMOM;
  const restTime = isEmom && rest.trim() ? parseTime(rest) : 0;

  return parseTime(interval) + restTime;
};

export const getInitialRounds = (timing: Timing, total: string): string => {
  if (!timing.interval) {
    return "";
  }
  try {
    const cycle = getCycle(timing);
    const rounds = Math.floor(parseTime(total || timing.interval) / cycle);

    return String(Math.max(1, rounds));
  } catch {
    return "";
  }
};

export const getDraftTotal = (part: PartDraft): string => {
  if (!ROUNDS_PATTERN.test(part.rounds.trim())) {
    throw new Error("יש למלא מספר סבבים.");
  }

  return formatTime(getCycle(part) * Number(part.rounds));
};

export const getShownTotal = (part: PartDraft): string | undefined => {
  try {
    return getDraftTotal(part);
  } catch {
    return undefined;
  }
};
