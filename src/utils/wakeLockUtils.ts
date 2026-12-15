interface WakeLockState {
  lock: WakeLockSentinel | null;
  isWanted: boolean;
}

const wakeLockState: WakeLockState = { lock: null, isWanted: false };

const requestWakeLock = async (): Promise<void> => {
  if (wakeLockState.lock || !("wakeLock" in navigator)) {
    return;
  }
  const lock = await navigator.wakeLock.request("screen");
  if (!wakeLockState.isWanted || wakeLockState.lock) {
    await lock.release();

    return;
  }
  wakeLockState.lock = lock;
  lock.addEventListener("release", () => {
    if (wakeLockState.lock === lock) {
      wakeLockState.lock = null;
    }
  });
};

const releaseWakeLock = async (): Promise<void> => {
  const { lock } = wakeLockState;
  if (!lock) {
    return;
  }
  wakeLockState.lock = null;
  await lock.release();
};

export const keepAwake = async (isOn: boolean): Promise<void> => {
  wakeLockState.isWanted = isOn;
  try {
    if (isOn) {
      await requestWakeLock();

      return;
    }
    await releaseWakeLock();
  } catch (error) {
    console.warn("Wake lock is not available:", error);
  }
};
