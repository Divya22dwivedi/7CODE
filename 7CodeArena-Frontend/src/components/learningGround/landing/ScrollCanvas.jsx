import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   ScrollCanvas — scroll-driven frame backgrounds for the
   landing page hero / explore / battle / developer sections.

   Frames live in public/backgrounds/7codearena_4k_frames/ and
   are drawn with canvas drawImage (no <img>/<video> tags).
   One continuous timeline split per section (sections may span
   file boundaries; all 90 frames are used exactly once):
     hero    -> Exterior_→_Reception f0000..f0019            (20)
     explore -> Exterior_→_Reception f0020..f0029
                + Battle_Arena      f0000..f0023            (34)
     battle  -> Battle_Arena        f0024..f0029
                + Developer_Hall    f0000..f0010            (17)
     dev     -> Developer_Hall      f0011..f0029            (19)

   Mount <ScrollCanvas /> once in LandingPage (loading overlay +
   ScrollTrigger wiring) and <SectionFrame group="..." /> as the
   first child of each target section.
   ============================================================ */

const FRAME_BASE = "/backgrounds/7codearena_4k_frames/";
const SECTION_SOURCES = [
  {
    group: "hero",
    segments: [{ file: "Exterior_→_Reception", start: 0, end: 19 }],
  },
  {
    group: "explore",
    segments: [
      { file: "Exterior_→_Reception", start: 20, end: 29 },
      { file: "Battle_Arena", start: 0, end: 23 },
    ],
  },
  {
    group: "battle",
    segments: [
      { file: "Battle_Arena", start: 24, end: 29 },
      { file: "Developer_Hall", start: 0, end: 10 },
    ],
  },
  {
    group: "dev",
    segments: [{ file: "Developer_Hall", start: 11, end: 29 }],
  },
];
const FRAME_COUNTS = Object.fromEntries(
  SECTION_SOURCES.map(({ group, segments }) => [
    group,
    segments.reduce((n, { start, end }) => n + (end - start + 1), 0),
  ])
);
const TOTAL_FRAMES = (() => {
  const unique = new Set();
  SECTION_SOURCES.forEach(({ segments }) => {
    segments.forEach(({ file, start, end }) => {
      for (let i = start; i <= end; i += 1) {
        unique.add(`${file}_f${String(i).padStart(4, "0")}.png`);
      }
    });
  });
  return unique.size; // 90 — every frame, each loaded once
})();

/* ---------- preload store (module-level: StrictMode safe) ---------- */

const progressSubscribers = new Set();
const registry = {}; // group -> { draw(index), current }

let loadedCount = 0;
let loadedFrames = null;
let loadPromise = null;

function notifyProgress() {
  const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
  progressSubscribers.forEach((cb) => cb(pct));
}

function framePath(file, i) {
  return `${FRAME_BASE}${file}_f${String(i).padStart(4, "0")}.png`;
}

function makePlaceholder(label) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 360;
  const g = c.getContext("2d");
  if (!g) return c;
  const grad = g.createLinearGradient(0, 0, 640, 360);
  grad.addColorStop(0, "#0b1220");
  grad.addColorStop(1, "#14b8a6");
  g.fillStyle = grad;
  g.fillRect(0, 0, 640, 360);
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.font = "600 18px sans-serif";
  g.textAlign = "center";
  g.fillText(label, 320, 180);
  return c;
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    let timer = null;
    const finish = (asset) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve(asset);
    };
    const fallback = () => {
      console.warn(`ScrollCanvas: failed to load ${src}, using placeholder`);
      finish(makePlaceholder(src.split("/").pop()));
    };
    timer = setTimeout(fallback, 8000);
    img.onload = () => finish(img);
    img.onerror = fallback;
    img.src = src;
  });
}

function preloadFrames() {
  if (loadPromise) return loadPromise;
  // Per-group ordered path lists (segments concatenated), with
  // every unique file fetched exactly once across all groups.
  const plan = SECTION_SOURCES.map(({ group, segments }) => {
    const paths = [];
    segments.forEach(({ file, start, end }) => {
      for (let i = start; i <= end; i += 1) paths.push(framePath(file, i));
    });
    return { group, paths };
  });
  const uniquePaths = [...new Set(plan.flatMap((p) => p.paths))];
  loadPromise = Promise.all(
    uniquePaths.map((path) =>
      loadImage(path).then((asset) => {
        loadedCount += 1;
        notifyProgress();
        return asset;
      })
    )
  ).then((assets) => {
    const byPath = {};
    uniquePaths.forEach((path, idx) => {
      byPath[path] = assets[idx];
    });
    const frames = {};
    plan.forEach(({ group, paths }) => {
      frames[group] = paths.map((path) => byPath[path]);
    });
    loadedFrames = frames;
    return frames;
  });
  return loadPromise;
}

/* ---------- SectionFrame: canvas placed as FIRST child of a section ---------- */

export function SectionFrame({ group }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const api = {
      current: 0,
      draw(index) {
        if (!loadedFrames || !canvas.isConnected) return;
        const frames = loadedFrames[group];
        if (!frames) return;
        const i = Number.isFinite(index)
          ? Math.max(0, Math.min(Math.round(index), frames.length - 1))
          : 0;
        api.current = i;
        const source = frames[i];
        if (!source) return;

        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return; // not laid out (or jsdom)
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) return;

        const iw = source.width || source.naturalWidth || 640;
        const ih = source.height || source.naturalHeight || 360;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(source, (w - dw) / 2, (h - dh) / 2, dw, dh);
      },
    };

    registry[group] = api;
    return () => {
      if (registry[group] === api) delete registry[group];
    };
  }, [group]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 block h-full w-full pointer-events-none"
    />
  );
}

/* ---------- ScrollCanvas: loading overlay + per-section scroll triggers ---------- */

export default function ScrollCanvas() {
  const [progress, setProgress] = useState(() =>
    Math.round((loadedCount / TOTAL_FRAMES) * 100)
  );
  const [ready, setReady] = useState(() => loadedFrames !== null);

  useEffect(() => {
    const onProgress = (p) => setProgress(p);
    progressSubscribers.add(onProgress);
    let alive = true;
    preloadFrames().then(() => {
      if (!alive) return;
      setProgress(100);
      setReady(true);
    });
    return () => {
      alive = false;
      progressSubscribers.delete(onProgress);
    };
  }, []);

  useEffect(() => {
    if (!ready) return undefined;

    const frameAt = (p, count) => {
      const q = Number.isFinite(p) ? Math.max(0, Math.min(1, p)) : 0;
      return Math.round(q * (count - 1));
    };

    // Each section animates through its own frame range
    // (counts come from FRAME_COUNTS / SECTION_SOURCES).
    const sectionFrames = (group) => (p) =>
      registry[group]?.draw(frameAt(p, FRAME_COUNTS[group]));

    const drawAllCurrent = () => {
      Object.keys(registry).forEach((g) => registry[g].draw(registry[g].current));
    };

    // First paint once frames are ready
    registry.hero?.draw(0);
    registry.explore?.draw(0);
    registry.battle?.draw(0);
    registry.dev?.draw(0);

    // One trigger per section — each video stays confined to its section.
    const triggers = [];
    const make = (selector, cb) => {
      const el = document.querySelector(selector);
      if (!el) return;
      // ScrollTrigger callbacks receive the trigger instance (self),
      // not a progress number — extract self.progress before drawing.
      const apply = (self) => {
        const p =
          self && Number.isFinite(self.progress) ? self.progress : 0;
        cb(p);
      };
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom top",
          onUpdate: apply,
          onRefresh: apply,
        })
      );
    };
    make(".hero-section", sectionFrames("hero"));
    make(".explore-section", sectionFrames("explore"));
    make(".battle-section", sectionFrames("battle"));
    make(".developer-section", sectionFrames("dev"));

    ScrollTrigger.refresh();

    const onResize = () => drawAllCurrent();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      triggers.forEach((t) => t.kill());
    };
  }, [ready]);

  if (ready) return null;

  const loaded = Math.floor((progress / 100) * TOTAL_FRAMES);
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white"
      role="status"
      aria-live="polite"
    >
      <div className="mb-4 text-2xl font-bold">Loading 7CodeArena...</div>
      <div className="h-2 w-80 overflow-hidden rounded-full bg-gray-800">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-orange-500 transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-2 text-sm text-gray-400">
        {progress}% - {loaded}/{TOTAL_FRAMES} frames
      </div>
    </div>
  );
}