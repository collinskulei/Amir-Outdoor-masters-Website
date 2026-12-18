"use client";

import { useEffect, useRef, useState } from "react";
import { Snowflake, Sparkles, X } from "lucide-react";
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
export function SeasonalEffects({ siteName }: { siteName: string }) {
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

  if (season === "christmas") {
    return (
      <>
        <Snowfall />
        <ChristmasGreeting siteName={siteName} />
      </>
    );
  }
  if (season === "new-year") return <NewYearCelebration siteName={siteName} />;
  return null;
}

/* ---------------------------------- Christmas --------------------------------- */

function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number };
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;

    const makeFlake = (y?: number): Flake => ({
      x: Math.random() * width,
      y: y ?? Math.random() * height,
      r: 1 + Math.random() * 2.5,
      speed: 0.4 + Math.random() * 1.1,
      drift: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(140, width / 10));
      flakes = Array.from({ length: count }, () => makeFlake());
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.shadowColor = "rgba(20, 34, 19, 0.35)";
      ctx.shadowBlur = 2;
      for (const flake of flakes) {
        flake.phase += 0.01;
        flake.y += flake.speed;
        flake.x += Math.sin(flake.phase) * flake.drift;
        if (flake.y > height + 5) Object.assign(flake, makeFlake(-5));
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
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
      className="fixed bottom-4 left-4 z-50 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-full bg-pine-900 py-2 pr-2 pl-4 text-sm text-white shadow-lg ring-1 ring-white/10 animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
    >
      <Snowflake className="size-4 shrink-0 text-clay-300" aria-hidden="true" />
      <span>
        Merry Christmas from all of us at <span className="font-semibold">{siteName}</span>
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
