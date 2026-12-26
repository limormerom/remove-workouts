import { useEffect, useState } from "react";
import { getStartOfToday } from "@/utils/dateUtils";

const AFTER_MIDNIGHT_MS = 1000;

const getMsUntilTomorrow = (): number => {
  const tomorrow = new Date(getStartOfToday());
  tomorrow.setDate(tomorrow.getDate() + 1);

  return tomorrow.getTime() - Date.now() + AFTER_MIDNIGHT_MS;
};

export const useStartOfToday = (): number => {
  const [startOfToday, setStartOfToday] = useState(getStartOfToday);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setStartOfToday(getStartOfToday()),
      getMsUntilTomorrow(),
    );

    return () => window.clearTimeout(timer);
  }, [startOfToday]);

  return startOfToday;
};
