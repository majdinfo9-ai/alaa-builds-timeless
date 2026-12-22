// The brand pattern: nine square tiles built from the logo and the 30 degree line.
import { DOOR, MARK_LEFT, MARK_RIGHT, type Pt } from "@/scene/geometry";
import { C, fill, flip, hash, mark, rect, type Ctx } from "@/scene/math";

const scaled = (pts: readonly Pt[], s: number, dx = 0): Pt[] =>
  pts.map(([x, y]) => [x * s + dx, y * s]);

/** Draws tile `v` (0 to 8) centred on the origin. `s` is half its side. */
export function tile(x: Ctx, v: number, s: number) {
  const q = s * 2 + 1;
  x.save();
  x.beginPath();
  x.rect(-s, -s, q, q);
  x.clip();
  const ground = (c: string) => rect(x, -s, -s, q, q, c);
  if (v === 0) ground(C.indigo);
  else if (v === 1) {
    ground(C.indigo);
    mark(x, 0, 0, s / 470, C.white);
  } else if (v === 2) {
    ground(C.white);
    mark(x, 0, 0, s / 470, C.indigo);
  } else if (v === 3) {
    ground(C.walnut);
    fill(x, scaled(MARK_RIGHT, s / 249, -s * 0.54), C.white);
  } else if (v === 4) {
    ground(C.sand);
    fill(
      x,
      [
        [-s, -s * 0.15],
        [s + 1, -s * 1.3],
        [s + 1, s + 1],
        [-s, s + 1],
      ],
      C.indigo,
    );
  } else if (v === 5) {
    ground(C.lift);
    fill(x, scaled(DOOR, s / 330), C.light);
  } else if (v === 6) {
    ground(C.white);
    fill(
      x,
      [
        [-s, -s],
        [0, -s],
        [0, s * 0.42],
        [-s, s + 1],
      ],
      C.indigo,
    );
  } else if (v === 7) {
    ground(C.indigo);
    fill(
      x,
      [
        [-s, s + 1],
        [-s, s * 0.2],
        [0, -s * 0.38],
        [0, s + 1],
      ],
      C.white,
    );
    fill(
      x,
      [
        [0, s + 1],
        [0, -s * 0.38],
        [s + 1, s * 0.2],
        [s + 1, s + 1],
      ],
      C.walnut,
    );
  } else {
    ground(C.concrete);
    fill(x, scaled(MARK_LEFT, s / 300, s * 0.33), C.indigo);
  }
  x.restore();
}

/** A tile turning over from `a` to `b`. */
export function flipTile(x: Ctx, p: number, a: number, b: number, s: number) {
  const e = flip(p);
  x.save();
  x.scale(1, Math.max(0.002, Math.abs(Math.cos(e * Math.PI))));
  tile(x, e < 0.5 ? a : b, s);
  x.restore();
}

const SET = [1, 2, 3, 4, 5, 6, 7, 8, 2, 7, 6, 4];
export const tileAt = (i: number, j: number, turn: number) =>
  SET[Math.floor(hash(i * 3 + turn * 17, j * 7 + turn * 5) * SET.length)];
