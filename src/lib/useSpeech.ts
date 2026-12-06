import { useCallback, useSyncExternalStore } from "react";

// One shared view of the device's Japanese voice. Browsers load voices
// asynchronously and fire `voiceschanged` once they are ready; a component that
// mounts after that event (or reads before it and subscribes after) would otherwise
// never see the voice. So the voice is tracked once, for the whole app.

let voice: SpeechSynthesisVoice | null = null;
let started = false;
const listeners = new Set<() => void>();

function supported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function refresh() {
  const found = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("ja")) ?? null;
  if (found !== voice) {
    voice = found;
    listeners.forEach((listener) => listener());
  }
}

function start() {
  if (started || !supported()) return;
  started = true;
  window.speechSynthesis.addEventListener("voiceschanged", refresh);
  refresh();
  // Some browsers never fire `voiceschanged`; check again a few times after load.
  for (const ms of [250, 1000, 3000]) window.setTimeout(refresh, ms);
}

function subscribe(listener: () => void): () => void {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getVoice = () => voice;
const getServerVoice = () => null;

/**
 * Japanese text-to-speech via the browser. Returns `null` when the device has no
 * Japanese voice, so callers can hide the play button.
 */
export function useSpeech(): ((text: string) => void) | null {
  const current = useSyncExternalStore(subscribe, getVoice, getServerVoice);

  const speak = useCallback(
    (text: string) => {
      if (!current) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = current;
      utterance.lang = current.lang;
      utterance.rate = 0.8;
      synth.speak(utterance);
    },
    [current],
  );

  return current ? speak : null;
}
