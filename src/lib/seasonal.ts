import confetti from "canvas-confetti";

export type Season = "christmas" | "new-year" | null;

/**
 * Season windows, in the visitor's local time.
 * - Christmas: 1 Dec 2026 until midnight 31 Dec → 1 Jan 2027.
 * - New Year: 1 Jan 2027 00:00 until the end of 5 Jan 2027.
 */
const CHRISTMAS_START = new Date(2026, 11, 1);
const NEW_YEAR_START = new Date(2027, 0, 1);
const NEW_YEAR_END = new Date(2027, 0, 6);

const BOUNDARIES = [CHRISTMAS_START, NEW_YEAR_START, NEW_YEAR_END];

/** Lets you preview a season with `?season=christmas` or `?season=new-year`. */
function previewOverride(): Season | undefined {
  const value = new URLSearchParams(window.location.search).get("season");
  if (value === "christmas" || value === "new-year") return value;
  if (value === "none") return null;
  return undefined;
}

export function getSeason(now = new Date()): Season {
  const override = previewOverride();
  if (override !== undefined) return override;
  if (now >= CHRISTMAS_START && now < NEW_YEAR_START) return "christmas";
  if (now >= NEW_YEAR_START && now < NEW_YEAR_END) return "new-year";
  return null;
}

/** Milliseconds until the next season change, or null if none is left. */
export function msUntilNextSeasonChange(now = new Date()): number | null {
  const next = BOUNDARIES.find((date) => date > now);
  return next ? next.getTime() - now.getTime() : null;
}

/** A few seconds of firework bursts at random points across the screen. */
export function fireFireworks(durationMs = 4500): () => void {
  const colors = ["#ffd166", "#ef476f", "#06d6a0", "#ffffff", "#c67f3c", "#83b459"];
  const end = Date.now() + durationMs;

  const burst = () => {
    const origin = { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.35 };
    confetti({
      particleCount: 70 + Math.round(Math.random() * 40),
      spread: 360,
      startVelocity: 28 + Math.random() * 10,
      gravity: 0.7,
      decay: 0.92,
      ticks: 90,
      scalar: 0.9,
      shapes: ["circle"],
      colors: [colors[Math.floor(Math.random() * colors.length)], "#ffffff"],
      origin,
      zIndex: 60,
      disableForReducedMotion: true,
    });
  };

  burst();
  const interval = window.setInterval(() => {
    if (Date.now() > end) {
      window.clearInterval(interval);
      return;
    }
    burst();
    if (Math.random() > 0.5) window.setTimeout(burst, 180);
  }, 550);

  return () => window.clearInterval(interval);
}
