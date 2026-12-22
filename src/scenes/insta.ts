// Chapter 9, film beats 36 to 41: the pattern turns over, one tile stays and becomes the avatar.
import type { Draw } from "@/scene/engine";
import { C, build, drop, flip, lerp, mark, mix, rect, span } from "@/scene/math";
import { flipTile, tile, tileAt } from "./pattern";

export type Target = { x: number; y: number; r: number };
export const INSTA_MS = 3600;
/** The moment the real profile picture takes over from the drawn one. */
export const LANDED = 3250;

export const createInsta =
  (target: Target): Draw =>
  (x, { w, h, narrow }, _p, time) => {
    x.clearRect(0, 0, w, h);
    if (time >= INSTA_MS) return;
    const t = time / 600;
    const size = narrow ? w / 3 : Math.max(h / 5, w / 11);
    const cols = Math.ceil(w / size / 2);
    const rows = Math.ceil(h / size / 2);
    const clear = span(t, 2.9, 3.7, flip);
    if (clear < 1) rect(x, 0, 0, w, h, mix(C.indigo, "#FFFFFF", clear));
    else rect(x, 0, 0, w, h, "#FFFFFF");
    // The white ground dissolves once the profile stands behind it.
    if (t > 4.6) {
      x.globalAlpha = 1 - span(t, 4.6, 5.4, flip);
      x.clearRect(0, 0, w, h);
      rect(x, 0, 0, w, h, "#FFFFFF");
      x.globalAlpha = 1;
    }
    for (let i = -cols; i <= cols; i++)
      for (let j = -rows; j <= rows; j++) {
        if (!i && !j) continue;
        const d = Math.hypot(i, j);
        const out = span(
          t,
          2.55 + Math.max(0, 4.5 - d) * 0.09,
          3.2 + Math.max(0, 4.5 - d) * 0.09,
          drop,
        );
        if (out >= 1) continue;
        x.save();
        x.translate(w / 2 + i * size, h / 2 + j * size);
        x.scale(1 - out, 1 - out);
        const one = (t - 0.25 - d * 0.1) / 0.65;
        const two = (t - 1.35 - d * 0.09) / 0.65;
        const s = size / 2;
        if (two > 0) flipTile(x, two, tileAt(i + 9, j + 5, 2), tileAt(i + 9, j + 5, 3), s);
        else if (one > 0) flipTile(x, one, tileAt(i + 9, j + 5, 1), tileAt(i + 9, j + 5, 2), s);
        else tile(x, tileAt(i + 9, j + 5, 1), s);
        x.restore();
      }
    const fly = span(t, 3.6, 4.9, build);
    const half = lerp(size / 2, target.r, fly);
    const cx = lerp(w / 2, target.x, fly);
    const cy = lerp(h / 2, target.y, fly) - Math.sin(fly * Math.PI) * 40;
    x.beginPath();
    x.roundRect(cx - half, cy - half, half * 2, half * 2, half * span(t, 3.75, 4.7, flip));
    x.fillStyle = C.indigo;
    x.fill();
    mark(x, cx, cy, half / lerp(470, 560, fly), C.white);
  };
