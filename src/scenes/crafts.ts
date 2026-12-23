// Chapter 4, film beats 17 to 22: two walls of photos close into the two halves of the logo.
import { MARK_LEFT, MARK_RIGHT, SLOPE, type Pt } from "@/scene/geometry";
import {
  C,
  build,
  cover,
  flip,
  lerp,
  linear,
  poly,
  rect,
  span,
  type Ctx,
  type Img,
} from "@/scene/math";
import type { Draw, View } from "@/scene/engine";

export type CraftPhoto = "k21" | "k14" | "k9" | "k20" | "w46" | "w15" | "w53" | "w18";
const LEFT: CraftPhoto[] = ["k21", "k9", "k14", "k20"];
const RIGHT: CraftPhoto[] = ["w46", "w15", "w53", "w18"];
/** Phones show two photos in each half instead of four. */
const shownOn = (narrow: boolean) => (narrow ? 2 : 4);

/** Where the finished logo stands, shared with the HTML around it. */
export const craftMark = ({ w, h, narrow }: View) => {
  const s = narrow ? Math.min((h * 0.4) / 677, (w * 0.6) / 407) : Math.min((h * 0.66) / 677, 1.15);
  return { x: w / 2, y: narrow ? 64 + (h * 0.44) / 2 + 8 : h * 0.54, s };
};
export const CLOSE = [0.02, 0.4] as const;

const wideLeft = (w: number, h: number): Pt[] => {
  const half = w / 2 - 3;
  return [
    [0, 72 + half * SLOPE],
    [half, 72],
    [half, h * 0.4],
    [half, h * 0.4],
    [half, h + 90],
    [0, h + 90],
  ];
};
const wideRight = (w: number, h: number): Pt[] => {
  const half = w / 2 + 3;
  return [
    [half, 72],
    [w, 72],
    [w, h + 90],
    [half, h + 90],
  ];
};

function window(
  x: Ctx,
  images: Partial<Record<CraftPhoto, Img>>,
  list: CraftPhoto[],
  shape: Pt[],
  at: number,
  focus: number,
) {
  const xs = shape.map((p) => p[0]);
  const ys = shape.map((p) => p[1]);
  const l = Math.min(...xs);
  const t = Math.min(...ys);
  const w = Math.max(...xs) - l;
  const h = Math.max(...ys) - t;
  const i = Math.min(list.length - 1, Math.floor(at));
  const change = flip(Math.min(1, (at - i) / 0.55));
  x.save();
  poly(x, shape);
  x.clip();
  cover(x, images[list[i]], l, t, w, h, focus, 0.5, 1.04 + 0.05 * (1 - Math.min(1, at - i)));
  if (i > 0 && change < 1) {
    // The previous photo leaves behind a raked edge, right to left.
    const k = h * SLOPE;
    const edge = lerp(l + w + k, l - k, change);
    poly(x, [
      [l - k, t],
      [edge, t],
      [edge - k, t + h],
      [l - k, t + h],
    ]);
    x.clip();
    cover(x, images[list[i - 1]], l, t, w, h, focus, 0.5, 1.04);
  }
  x.restore();
}

export const createCrafts =
  (images: Partial<Record<CraftPhoto, Img>>): Draw =>
  (x, view, p) => {
    const { w, h, narrow } = view;
    const n = shownOn(narrow);
    rect(x, 0, 0, w, h, C.paper);
    const m = craftMark(view);
    const close = span(p, CLOSE[0], CLOSE[1], build);
    const place = (shape: Pt[]): Pt[] => shape.map(([a, b]) => [a * m.s + m.x, b * m.s + m.y]);
    const morph = (from: Pt[], to: Pt[]): Pt[] =>
      to.map((q, i) => [lerp(from[i][0], q[0], close), lerp(from[i][1], q[1], close)]);
    const at = (n - 0.001) * span(p, 0.3, 1, linear);
    window(x, images, LEFT.slice(0, n), morph(wideLeft(w, h), place(MARK_LEFT)), at, 0.4);
    window(
      x,
      images,
      RIGHT.slice(0, n),
      morph(wideRight(w, h), place(MARK_RIGHT)),
      Math.max(0, at - 0.45),
      0.5,
    );
  };
