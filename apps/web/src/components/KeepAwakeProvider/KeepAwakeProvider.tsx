import React, { useEffect } from "react";
import { useWakeLock } from "react-screen-wake-lock";

const handleError = (error: Error) => {
  console.warn("Wake lock is not available:", error);
};

const KeepAwakeProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { isSupported, released, request, release } = useWakeLock({
    reacquireOnPageVisible: true,
    onError: handleError,
  });

  useEffect(() => {
    if (!isSupported) {
      return;
    }
    const requested = request();

    return () => {
      requested.then(release);
    };
  }, [isSupported, request, release]);

  useEffect(() => {
    if (!isSupported || released === false) {
      return;
    }
    const handleInteraction = () => {
      request();
    };
    document.addEventListener("pointerdown", handleInteraction, { once: true });

    return () => {
      document.removeEventListener("pointerdown", handleInteraction);
    };
  }, [isSupported, released, request]);

  return children;
};

export default KeepAwakeProvider;
