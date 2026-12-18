"use client";

import { useEffect, useState } from "react";
import { Sparkles, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { fireFireworks, getSeason, msUntilNextSeasonChange, type Season } from "@/lib/seasonal";

const NEW_YEAR_SEEN_KEY = "aom:new-year-2027-seen";
const CHRISTMAS_GREETING_DISMISSED_KEY = "aom:christmas-2026-greeting-dismissed";

/**
 * Seasonal decorations for the public site. Runs entirely in the browser so
 * the switch happens at the visitor's own local midnight, and re-checks the
 * season at the next boundary so an open tab flips over on its own.
 */
export function useSeason(): Season {
  const [season, setSeason] = useState<Season>(null);

  useEffect(() => {
    let timer: number | undefined;
    const update = () => {
      setSeason(getSeason());
      const wait = msUntilNextSeasonChange();
      // setTimeout overflows past ~24.8 days; re-check daily until close.
      if (wait !== null) timer = window.setTimeout(update, Math.min(wait + 1000, 86_400_000));
    };
    update();
    return () => window.clearTimeout(timer);
  }, []);

  return season;
}

export function SeasonalEffects({ siteName }: { siteName: string }) {
  const season = useSeason();

  if (season === "christmas") {
    return (
      <>
        <HollyCorners />
        <ChristmasGreeting siteName={siteName} />
      </>
    );
  }
  if (season === "new-year") return <NewYearCelebration siteName={siteName} />;
  return null;
}

/* ---------------------------------- Christmas --------------------------------- */

const BULB_COLORS = ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#f97316"];
const BULB_SPACING = 44;
const WIRE_SAG = 7;

/**
 * String lights across the top edge of the site header: a sagging wire with a
 * twinkling bulb hanging from the low point of each swag. Matches the decor
 * used on the Jimmy Group POS.
 */
export function ChristmasLights() {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (width === 0) return null;

  const count = Math.ceil(width / BULB_SPACING) + 1;
  let wire = "M0 1";
  for (let i = 0; i < count; i++) {
    const x0 = i * BULB_SPACING;
    wire += ` Q${x0 + BULB_SPACING / 2} ${1 + WIRE_SAG * 2} ${x0 + BULB_SPACING} 1`;
  }

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 print:hidden"
      width={width}
      height={22}
      viewBox={`0 0 ${width} 22`}
    >
      <path d={wire} fill="none" stroke="#14532d" strokeWidth={1.5} />
      {Array.from({ length: count }, (_, i) => {
        const color = BULB_COLORS[i % BULB_COLORS.length];
        return (
          <g key={i} transform={`translate(${i * BULB_SPACING + BULB_SPACING / 2} ${1 + WIRE_SAG})`}>
            <rect x={-2} y={-1} width={4} height={3} rx={0.5} fill="#3f3f46" />
            <ellipse
              cx={0}
              cy={7}
              rx={3.2}
              ry={5}
              fill={color}
              className="xmas-bulb"
              style={{ animationDelay: `${(i * 0.37) % 2.4}s`, color }}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Holly sprigs tucked into both bottom corners of the screen. */
function HollyCorners() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden print:hidden">
      <Holly className="absolute -bottom-2 -left-2 h-14 w-20 -scale-y-100 sm:h-20 sm:w-28" />
      <Holly className="absolute -right-2 -bottom-2 h-14 w-20 -scale-100 sm:h-20 sm:w-28" />
    </div>
  );
}

function Holly({ className }: { className?: string }) {
  const leaf =
    "M0 0 Q5 -8 10 -5 Q12 -11 18 -8 Q22 -13 27 -8 Q31 -10 36 0 Q31 10 27 8 Q22 13 18 8 Q12 11 10 5 Q5 8 0 0Z";
  return (
    <svg className={className} viewBox="0 0 80 56">
      <g transform="translate(40 14) rotate(200)">
        <path d={leaf} fill="#15803d" stroke="#14532d" strokeWidth={1} />
        <path d="M2 0 L34 0" stroke="#14532d" strokeWidth={0.8} />
      </g>
      <g transform="translate(40 14) rotate(-20)">
        <path d={leaf} fill="#16a34a" stroke="#14532d" strokeWidth={1} />
        <path d="M2 0 L34 0" stroke="#14532d" strokeWidth={0.8} />
      </g>
      <g transform="translate(40 14) rotate(95) scale(0.8)">
        <path d={leaf} fill="#166534" stroke="#14532d" strokeWidth={1} />
      </g>
      <circle cx={36} cy={12} r={4} fill="#dc2626" />
      <circle cx={44} cy={11} r={4} fill="#b91c1c" />
      <circle cx={40} cy={18} r={4} fill="#ef4444" />
      <circle cx={35} cy={10.5} r={1.2} fill="#fff" opacity={0.7} />
    </svg>
  );
}

function ChristmasGreeting({ siteName }: { siteName: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(CHRISTMAS_GREETING_DISMISSED_KEY)) return;
    const timer = window.setTimeout(() => setVisible(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    sessionStorage.setItem(CHRISTMAS_GREETING_DISMISSED_KEY, "1");
    setVisible(false);
  };

  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-50 flex w-max max-w-[calc(100%-6rem)] -translate-x-1/2 items-center gap-3 rounded-full bg-pine-900 py-2 pr-2 pl-4 text-sm text-white shadow-lg ring-1 ring-white/10 animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
    >
      <Sun className="size-4 shrink-0 text-amber-300" aria-hidden="true" />
      <span>
        <span lang="sw" className="font-semibold">
          Heri ya Krismasi!
        </span>{" "}
        Merry Christmas from all of us at {siteName}
      </span>
      <button
        type="button"
        onClick={dismiss}
        className="rounded-full p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        aria-label="Dismiss greeting"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/* ---------------------------------- New Year ---------------------------------- */

function NewYearCelebration({ siteName }: { siteName: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Only on a visitor's first load during the New Year window.
    const forced = new URLSearchParams(window.location.search).has("season");
    if (!forced && localStorage.getItem(NEW_YEAR_SEEN_KEY)) return;

    // Let the page paint first, then pop the greeting and the fireworks.
    let stopFireworks: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      if (!forced) localStorage.setItem(NEW_YEAR_SEEN_KEY, "1");
      setOpen(true);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        stopFireworks = fireFireworks();
      }
    }, 400);
    return () => {
      window.clearTimeout(timer);
      stopFireworks?.();
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="overflow-hidden bg-pine-950 p-0 text-white ring-white/10 sm:max-w-md">
        <div className="bg-gradient-to-b from-pine-800 to-pine-950 px-6 pt-8 pb-6 text-center">
          <Sparkles className="mx-auto mb-3 size-8 text-clay-300" aria-hidden="true" />
          <DialogHeader className="items-center text-center">
            <DialogTitle className="font-heading text-3xl font-bold text-white">
              Happy New Year 2027!
            </DialogTitle>
            <DialogDescription className="text-base text-pine-100">
              Thank you for growing with us this past year. Everyone at {siteName} wishes you a
              bright and prosperous 2027.
            </DialogDescription>
          </DialogHeader>
        </div>
        <DialogFooter className="m-0 border-white/10 bg-pine-950 px-6 pb-6">
          <Button
            className="w-full bg-clay-500 text-white hover:bg-clay-600"
            onClick={() => setOpen(false)}
          >
            Let&apos;s go
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
