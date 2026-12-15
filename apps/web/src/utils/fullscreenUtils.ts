const isFullscreen = (): boolean =>
  Boolean(document.fullscreenElement || document.webkitFullscreenElement);

export const enterFullscreen = async (): Promise<void> => {
  const root = document.documentElement;
  const requestFullscreen =
    root.requestFullscreen ?? root.webkitRequestFullscreen;
  if (isFullscreen() || !requestFullscreen) {
    return;
  }
  try {
    await requestFullscreen.call(root, { navigationUI: "hide" });
  } catch (error) {
    console.warn("Full screen is not allowed here:", error);
  }
};
