import type { Waveform } from "./engine";

export const STORAGE_WAVE = "etherphone.waveform";
export const STORAGE_REVERB = "etherphone.reverb";
const WAVEFORMS: Waveform[] = ["sine", "triangle", "square", "sawtooth"];

export function readStoredPreferences() {
  let waveform: Waveform = "sine";
  let reverb = 0.36;
  try {
    const stored = window.localStorage.getItem(STORAGE_WAVE) as Waveform;
    if (WAVEFORMS.includes(stored)) waveform = stored;
    const raw = window.localStorage.getItem(STORAGE_REVERB);
    if (raw != null && raw !== "" && Number.isFinite(Number(raw))) {
      reverb = Math.min(1, Math.max(0, Number(raw)));
    }
  } catch {
    // A browser can deny access to localStorage even before getItem is called.
  }
  return { waveform, reverb };
}
