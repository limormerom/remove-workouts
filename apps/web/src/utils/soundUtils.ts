import { BeepKind } from "@/enum";

interface Tone {
  offset: number;
  duration: number;
  frequency: number;
}

const BEEP_TONES: Record<BeepKind, Tone[]> = {
  [BeepKind.ROUND]: [{ offset: 0, duration: 0.5, frequency: 880 }],
  [BeepKind.REST]: [{ offset: 0, duration: 0.5, frequency: 440 }],
  [BeepKind.END]: [
    { offset: 0, duration: 0.25, frequency: 880 },
    { offset: 0.35, duration: 0.25, frequency: 880 },
    { offset: 0.7, duration: 1, frequency: 1320 },
  ],
};

const VOLUME = 0.35;
const SILENT_VOLUME = 0.0001;
const FADE_IN_SECONDS = 0.01;
const FADE_OUT_SECONDS = 0.05;
const STOP_PADDING_SECONDS = 0.02;

const audioState: { context: AudioContext | null } = { context: null };

// Safari 17+: duck other apps' music briefly for each beep instead of mixing under it.
const configureAudioSession = (): void => {
  if (navigator.audioSession) {
    navigator.audioSession.type = "transient";
  }
};

export const unlockAudio = async (): Promise<void> => {
  configureAudioSession();
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }
  audioState.context ??= new AudioContextClass();
  if (audioState.context.state !== "suspended") {
    return;
  }
  try {
    await audioState.context.resume();
  } catch (error) {
    console.warn("Sound is not available:", error);
  }
};

const playTone = (
  context: AudioContext,
  { offset, duration, frequency }: Tone,
): void => {
  const start = context.currentTime + offset;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(SILENT_VOLUME, start);
  gain.gain.exponentialRampToValueAtTime(VOLUME, start + FADE_IN_SECONDS);
  gain.gain.setValueAtTime(VOLUME, start + duration - FADE_OUT_SECONDS);
  gain.gain.exponentialRampToValueAtTime(SILENT_VOLUME, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + STOP_PADDING_SECONDS);
};

export const beep = (kind: BeepKind): void => {
  const { context } = audioState;
  if (!context) {
    return;
  }
  BEEP_TONES[kind].forEach((tone) => playTone(context, tone));
};
