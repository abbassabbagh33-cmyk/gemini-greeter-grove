// A short, soft wooden "thump" made with the browser's Web Audio API (no audio files).
let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") return null;
  context ??= new AudioContext();
  return context;
}

/** Browsers keep sound off until the first click, tap or key press; this turns it on then. */
export function unlockThump(): () => void {
  const unlock = () => void audio()?.resume().catch(() => undefined);
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
  return () => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
}

export function playThump(): void {
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state !== "running") {
    void ctx.resume().catch(() => undefined);
    return;
  }
  const now = ctx.currentTime;

  // Low body of the knock.
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = "sine";
  body.frequency.setValueAtTime(190, now);
  body.frequency.exponentialRampToValueAtTime(70, now + 0.09);
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.32, now + 0.005);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  body.connect(bodyGain).connect(ctx.destination);
  body.start(now);
  body.stop(now + 0.17);

  // Brief woody tap on top.
  const tap = ctx.createOscillator();
  const tapGain = ctx.createGain();
  tap.type = "triangle";
  tap.frequency.setValueAtTime(520, now);
  tap.frequency.exponentialRampToValueAtTime(220, now + 0.03);
  tapGain.gain.setValueAtTime(0.07, now);
  tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  tap.connect(tapGain).connect(ctx.destination);
  tap.start(now);
  tap.stop(now + 0.06);
}
