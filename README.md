# Theremin — Etherphone

Etherphone is a theremin you play with a pointer. Move inside the play field
and it sounds: horizontal position sets pitch, vertical position sets volume.
No contact, just like the 1920s original — a mouse or pen plays by hovering,
a touchscreen plays while you press and hold.

The instrument is a hand-built Web Audio graph (three oscillators, a tracking
lowpass filter, a generated convolution reverb, a compressor) drawn on a
canvas with an oscilloscope trace and a fading pointer trail. React 19 +
TanStack Start; all sound is made in your browser, and the only state kept
between visits is your waveform and reverb choices in `localStorage`.

## Run it

```sh
npm ci
npm run dev   # http://localhost:8091
```

## Playing it

Click or tap **Begin** first — browsers only unlock audio on a gesture, so the
start gate is also the audio unlock, and it starts playing at the point you
clicked. Then:

- **Pitch** — left to right, low to high. The field spans four octaves,
  C2 (65.4 Hz) at the left edge to C6 (1046.5 Hz) at the right, exponentially
  spaced with C4 at the centre, the way pitch actually works.
- **Volume** — top is loud, bottom is quiet, with a small dead zone at the
  very bottom so there is a reliable silence. Leaving the window stops the
  sound; on touch, lifting your finger stops it.
- **Stereo** — the voice pans as you move, up to about half-way toward the
  side you are playing on.
- **Readout** — above the field: the nearest note name, the exact frequency
  in Hz, and your tuning error in cents, so you can practise landing on notes
  instead of sliding past them.
- **Mute** — the mute button, `Space`, or `M`.

## Controls

- **Waveform** — Sine, Triangle, Square, or Saw. This is more than the
  oscillator type: each waveform carries its own mix in the engine (how much
  sub-oscillator an octave down, how much "air" an octave up, and how the
  filter tracks the pitch), so the four settings sound like four instruments,
  not one instrument at four brightnesses.
- **Reverb** — a slider from dry to wet. The reverb is a generated stereo
  impulse (1.85 s, bright onset, exponential noise tail, decorrelated left
  and right) played through a short delay into a convolver; turning it up
  also pulls the dry level down slightly.

Both settings are remembered in `localStorage` (reverb defaults to 0.36).

## How the sound is made

`src/lib/etherphone/engine.ts` builds the whole graph once, at the start
gesture:

```
main osc ──┐
sub osc ───┼─→ lowpass filter ─→ voice gain ─→ stereo panner ─┬─→ dry ──────┐
air osc ───┘        (tracks pitch)                            └─→ delay ─→ convolver ─→ wet ─┤
                                                                                             ↓
mute gain ← analyser ← master ← compressor ──────────────────────────────────────────────────┘
```

- Three oscillators run continuously: the main voice, a sub at half the
  frequency, and an "air" oscillator at twice it, each with its own gain.
- Every pointer move sets frequency, volume and pan with
  `setTargetAtTime`, so pitch glides (that glide *is* the theremin sound)
  instead of stepping. The filter cutoff follows the pitch at a
  waveform-specific multiple, clamped to 280 Hz–14 kHz.
- Volume mapping (`src/lib/etherphone/notes.ts`) applies a 1.65-power curve
  to the height so the quiet half of the field gets more resolution.
- The chain ends in a dynamics compressor and a master gain; the analyser
  feeds the on-screen oscilloscope, and a separate mute gain sits after it,
  so muting never disturbs the scope.

`notes.ts` also holds the pitch maths used by both engine and readout:
exponential Hz-from-position, note name and octave from Hz, and cents
deviation from the nearest equal-tempered note.

## The play field

`src/components/etherphone/play-field.tsx` is a canvas over the full field.
Each frame it eases a drawn cursor toward the real pointer, lays down a
trail of fading points (up to 140) behind it, draws a graticule, and renders
the live waveform from the engine's analyser. Pointer handling is split by
type: mouse and pen play on hover (inside the field = sounding, outside =
silent), touch requires press-and-hold with pointer capture. Reduced-motion
preference tightens the cursor follow.

## Files

```
src/
├── routes/index.tsx            The single route
├── components/etherphone/
│   ├── etherphone-app.tsx      App state, engine lifecycle, mute keys
│   ├── start-gate.tsx          Begin screen / audio unlock
│   ├── play-field.tsx          Canvas: cursor, trail, graticule, scope
│   ├── controls.tsx            Waveform radio group + reverb slider
│   ├── pitch-readout.tsx       Note / Hz / cents readout
│   ├── mute-button.tsx
│   └── wave-icons.tsx          Waveform icons
└── lib/etherphone/
    ├── engine.ts               The Web Audio graph (EtherphoneEngine)
    ├── notes.ts                Pitch/volume mapping, note maths
    └── impulse.ts              Generated stereo reverb impulse
```

The `src/lib/auth`, `src/lib/app-data` and `scripts/` trees are the shared
App Builder scaffold this project was exported with; Etherphone itself needs
no account, database or network once loaded.

## Quality checks

```sh
npm test            # node --test over scripts/**/*.test.mjs, plus the
                    # app-data and auth TypeScript tests
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run check:auth  # auth-invariant check over the scaffold
```

There is no automated test of the audio graph itself; the screenshots in
`screenshots/` (start gate, playing, CRT trail, muted square wave) are the
record of the manual browser checks from the build.

---

Exported from a Grok App Builder project.
