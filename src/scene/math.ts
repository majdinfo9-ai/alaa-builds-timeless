import { EASE, MARK_LEFT, MARK_RIGHT, SLOPE, type Pt } from "./geometry";

export type Ctx = CanvasRenderingContext2D;
export type Ease = (t: number) => number;
export type Img = HTMLImageElement | ImageBitmap | undefined;

export const C = {
  indigo: "#232153",
  deep: "#17153B",
  lift: "#302D6B",
  paper: "#F4F1EB",
  white: "#FFFFFF",
  walnut: "#B07D4B",
  light: "#E9C08A",
  concrete: "#B9B7B2",
  sand: "#E4D9C6",
} as const;

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const bezier =
  (x1: number, y1: number, x2: number, y2: number): Ease =>
  (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let a = 0;
    let b = 1;
    let u = t;
    for (let i = 0; i < 18; i++) {
      u = (a + b) / 2;
      if (3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u * u * x2 + u ** 3 < t) a = u;
      else b = u;
    }
    return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u * u * y2 + u ** 3;
  };

export const build = bezier(...EASE.build);
export const settle = bezier(...EASE.settle);
export const drop = bezier(...EASE.drop);
export const flip = bezier(...EASE.flip);
export const linear: Ease = (t) => clamp(t);

/** Eased position of `t` inside the window from `a` to `b`. */
export const span = (t: number, a: number, b: number, ease: Ease = settle) =>
  ease(clamp((t - a) / (b - a)));

/** Stable pseudo-random number, so scenes stay pure. */
export const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const B = hex(b);
  return `rgb(${hex(a)
    .map((v, i) => Math.round(lerp(v, B[i], t)))
    .join()})`;
};
export const alpha = (h: string, a: number) => `rgba(${hex(h).join()},${a})`;

export const poly = (x: Ctx, pts: readonly Pt[]) => {
  x.beginPath();
  pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
};
export const fill = (x: Ctx, pts: readonly Pt[], colour: string | CanvasGradient) => {
  poly(x, pts);
  x.fillStyle = colour;
  x.fill();
};
export const rect = (x: Ctx, l: number, t: number, w: number, h: number, colour: string) => {
  x.fillStyle = colour;
  x.fillRect(l, t, w, h);
};
export const mark = (x: Ctx, cx: number, cy: number, s: number, colour: string) => {
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  fill(x, MARK_LEFT, colour);
  fill(x, MARK_RIGHT, colour);
  x.restore();
};

/** Draw an image so it covers a box, like CSS object-fit: cover. */
export const cover = (
  x: Ctx,
  im: Img,
  l: number,
  t: number,
  w: number,
  h: number,
  fx = 0.5,
  fy = 0.5,
  zoom = 1,
) => {
  if (!im || w <= 0 || h <= 0) return;
  const s = Math.max(w / im.width, h / im.height) * zoom;
  const a = w / s;
  const b = h / s;
  x.drawImage(im, (im.width - a) * fx, (im.height - b) * fy, a, b, l, t, w, h);
};

/** A building: vertical sides, raked roof. `dir` 1 rises to the right, -1 to the left. */
export const slabPath = (l: number, w: number, top: number, bottom: number, dir: number): Pt[] => {
  const k = w * SLOPE;
  return [
    [l, dir > 0 ? top + k : top],
    [l + w, dir > 0 ? top : top + k],
    [l + w, bottom],
    [l, bottom],
  ];
};

export const indigoGround = (x: Ctx, w: number, h: number) => {
  const g = x.createRadialGradient(w / 2, h * 0.44, 0, w / 2, h / 2, Math.hypot(w, h) * 0.6);
  g.addColorStop(0, "#292760");
  g.addColorStop(0.55, C.indigo);
  g.addColorStop(1, "#1C1A46");
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
};
