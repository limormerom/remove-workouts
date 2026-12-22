/// <reference types="vite/client" />

interface Document {
  webkitFullscreenElement?: Element | null;
}

interface HTMLElement {
  webkitRequestFullscreen?: (
    options?: FullscreenOptions,
  ) => Promise<void> | void;
}

interface Window {
  webkitAudioContext?: typeof AudioContext;
}

interface AudioSession {
  type:
    | "auto"
    | "playback"
    | "transient"
    | "transient-solo"
    | "ambient"
    | "play-and-record";
}

interface Navigator {
  audioSession?: AudioSession;
}
