import assert from "node:assert/strict";
import test from "node:test";
import { readStoredPreferences } from "./preferences.ts";

test("opens with defaults when site storage is blocked", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  try {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { get localStorage() { throw new Error("Access denied"); } },
    });
    assert.deepEqual(readStoredPreferences(), { waveform: "sine", reverb: 0.36 });
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});
