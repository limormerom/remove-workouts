import { useEffect } from "react";
import { useWakeLock } from "react-screen-wake-lock";

const handleError = (error: Error) => {
  console.warn("Wake lock is not available:", error);
};

export const useKeepAwake = (isOn: boolean) => {
  const { isSupported, request, release } = useWakeLock({
    reacquireOnPageVisible: isOn,
    onError: handleError,
  });

  useEffect(() => {
    if (!isOn || !isSupported) {
      return;
    }
    const requested = request();

    return () => {
      requested.then(release);
    };
  }, [isOn, isSupported, request, release]);
};
