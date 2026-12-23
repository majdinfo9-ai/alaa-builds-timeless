import { useEffect, useRef, type RefObject } from "react";
import { clamp, type Ctx, type Img } from "./math";

/** The space a scene composes for. `narrow` means portrait phone layout. */
export type View = { w: number; h: number; narrow: boolean };
/** A scene is a pure function of its inputs: same progress and time, same picture. */
export type Draw = (x: Ctx, view: View, progress: number, time: number) => void;

type Step = (now: number) => boolean;
const steps = new Set<Step>();
let raf = 0;

function tick(now: number) {
  raf = 0;
  let more = false;
  for (const step of steps) if (step(now)) more = true;
  if (more) wake();
}
/** Ask for one frame. Nothing runs between frames unless a scene is still moving. */
export function wake() {
  if (!raf) raf = requestAnimationFrame(tick);
}
export function onFrame(step: Step) {
  if (!steps.size) {
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake, { passive: true });
  }
  steps.add(step);
  wake();
  return () => {
    steps.delete(step);
    if (!steps.size) {
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    }
  };
}

const cache = new Map<string, Promise<Img>>();
export function loadImage(url: string): Promise<Img> {
  let hit = cache.get(url);
  if (!hit) {
    hit = (async () => {
      // A bitmap is decoded off the main thread once, so the first draw does not stop the page.
      if ("createImageBitmap" in window) {
        try {
          const file = await fetch(url);
          if (file.ok) return await createImageBitmap(await file.blob());
        } catch {
          // Fall through to a plain image.
        }
      }
      const im = new Image();
      im.src = url;
      await im.decode();
      return im;
    })().catch(() => {
      cache.delete(url);
      return undefined;
    });
    cache.set(url, hit);
  }
  return hit;
}

export const motionAllowed = () =>
  typeof document !== "undefined" && document.documentElement.classList.contains("motion");

/** 0 when a pinned track reaches the top, 1 when its pin is about to let go. */
export const pinned = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - innerHeight));
};
/** 0 when the element enters at the bottom, 1 when its top reaches `stop` of the viewport. */
export const entering =
  (stop = 0) =>
  (el: HTMLElement) =>
    clamp((innerHeight - el.getBoundingClientRect().top) / (innerHeight * (1 - stop)));
/** 0 when the element enters at the bottom, 1 when it has left at the top. */
export const passing = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return clamp((innerHeight - r.top) / (innerHeight + r.height));
};

type SceneOptions = {
  track: RefObject<HTMLElement | null>;
  canvas?: RefObject<HTMLCanvasElement | null>;
  progress: (el: HTMLElement) => number;
  draw?: Draw;
  /** Move HTML along with the canvas. */
  sync?: (progress: number, view: View) => void;
  /** Photos the scene draws. Phones are only asked for the ones they show. */
  images?: (narrow: boolean) => Record<string, string>;
  onImage?: (name: string, image: Img) => void;
  /** Milliseconds the scene plays by itself once it is in view. */
  plays?: number;
  /** Extra per-frame easing. Return true while still moving. */
  idle?: () => boolean;
  /** The canvas is still covered, so drawing it would only cost time. */
  waits?: (progress: number) => boolean;
  /** Progress shown when the visitor has asked for reduced motion. */
  still?: number;
};

/**
 * Binds a scene to scroll. Draws only when progress, size or pictures change,
 * and only while the scene is near the viewport.
 */
export function useScene(options: SceneOptions) {
  const live = useRef(options);
  live.current = options;

  useEffect(() => {
    const { track, canvas } = live.current;
    const el = track.current;
    if (!el) return;
    const cv = canvas?.current ?? null;
    let ctx: Ctx | null = null;
    const view: View = { w: 0, h: 0, narrow: true };
    const moving = motionAllowed();
    const fine = matchMedia("(pointer: fine)").matches;
    const smooth = fine ? 13 : 24;
    let near = false;
    let inView = false;
    let dirty = true;
    let shown = -1;
    let before = 0;
    let started = -1;
    let ratio = 1;

    const asked = new Set<string>();
    const fetchImages = () => {
      if (!view.w) return;
      const { images, onImage } = live.current;
      for (const [name, url] of Object.entries(images?.(view.narrow) ?? {})) {
        if (asked.has(name)) continue;
        asked.add(name);
        loadImage(url).then((im) => {
          onImage?.(name, im);
          dirty = true;
          wake();
        });
      }
    };

    const measure = () => {
      const box = cv?.parentElement ?? el;
      const w = box.clientWidth;
      const h = box.clientHeight;
      const small = w < 720 || w < h * 0.8;
      // On a phone 1.5 looks the same in motion and fills almost half as many pixels as 2.
      const next = Math.min(devicePixelRatio || 1, small && !fine ? 1.5 : 2);
      if (w === view.w && h === view.h && next === ratio) return;
      ratio = next;
      Object.assign(view, { w, h, narrow: small });
      if (near) fetchImages();
      dirty = true;
      wake();
    };

    const step = (now: number) => {
      const o = live.current;
      if (!near || !view.w) return false;
      const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
      before = now;
      const target = moving ? o.progress(el) : (o.still ?? 1);
      let p =
        shown < 0 || !moving ? target : shown + (target - shown) * (1 - Math.exp(-dt * smooth));
      if (Math.abs(target - p) < 0.0004) p = target;
      let time = 0;
      let playing = false;
      if (o.plays) {
        if (inView && started < 0) started = now;
        time = !moving ? o.plays : started < 0 ? 0 : Math.min(o.plays, now - started);
        playing = started >= 0 && time < o.plays;
      }
      let drew = false;
      const drifting = o.idle?.() ?? false;
      if (p !== shown || dirty || playing || drifting) {
        shown = p;
        dirty = false;
        drew = true;
        if (cv && o.draw && !o.waits?.(p)) {
          const cw = Math.round(view.w * ratio);
          const ch = Math.round(view.h * ratio);
          if (cv.width !== cw || cv.height !== ch) {
            cv.width = cw;
            cv.height = ch;
          }
          ctx ??= cv.getContext("2d");
          if (!ctx) return false;
          ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          ctx.globalAlpha = 1;
          ctx.imageSmoothingQuality = "medium";
          o.draw(ctx, view, p, time);
        }
        o.sync?.(p, view);
        if (o.waits?.(p)) dirty = true;
      }
      if (o.plays && !playing && started >= 0 && time < o.plays) dirty = true;
      // One more frame after every change, so the header can read what this scene just set.
      return p !== target || playing || drifting || drew;
    };

    const resize = new ResizeObserver(measure);
    resize.observe(cv?.parentElement ?? el);
    const nearby = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (!near) return;
        dirty = true;
        fetchImages();
        wake();
      },
      { rootMargin: "60% 0px" },
    );
    nearby.observe(el);
    const visible = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].isIntersecting;
        wake();
      },
      { rootMargin: "-35% 0px -35% 0px" },
    );
    visible.observe(el);
    document.fonts?.ready.then(() => {
      dirty = true;
      wake();
    });
    // The observer reports the first size after layout, so nothing here forces one.
    const stop = onFrame(step);
    return () => {
      stop();
      resize.disconnect();
      nearby.disconnect();
      visible.disconnect();
    };
  }, []);
}

/** True once the element has been seen. Used for one-time entrances. */
export function useSeen<T extends HTMLElement>(margin = "0px 0px -18% 0px") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.in = "";
        io.disconnect();
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return ref;
}
