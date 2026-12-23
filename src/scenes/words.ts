// Film beats 33 to 36: one sentence in rows, its weight rippling from 200 to 900.
import type { Draw } from "@/scene/engine";
import { C, lerp, rect } from "@/scene/math";

const TEXT = "نبني ما يبقى";
const QUIET = "#3E3B75";
const STEP = 100;

type Sprite = { cv: HTMLCanvasElement; w: number };

/**
 * Setting large Arabic type in a new weight is slow, so each weight is set once and kept as a
 * picture. Widths are blended between neighbouring weights, which keeps the ripple smooth.
 */
export const createWords = (state: { missing: boolean }): Draw => {
  const kept = new Map<string, Sprite>();
  let made = "";

  return (x, { w, h, narrow }, p) => {
    rect(x, 0, 0, w, h, C.indigo);
    // More rows on a phone, so the whole sentence fits across it.
    const rows = narrow ? 7 : 5;
    const row = h / rows;
    const size = row * 0.74;
    const ratio = x.getTransform().a || 1;
    const ready = document.fonts.check(`800 ${size}px Cairo`, TEXT);
    const now = `${size}|${ratio}|${ready}`;
    if (now !== made) {
      kept.clear();
      made = now;
    }

    // One new weight per frame. Until it is ready, the closest one stands in for it.
    let budget = 1;
    state.missing = false;
    const sprite = (weight: number, colour: string): Sprite => {
      const key = weight + colour;
      let s = kept.get(key);
      if (!s && budget <= 0) {
        for (let d = STEP; d <= 700 && !s; d += STEP)
          s = kept.get(weight - d + colour) ?? kept.get(weight + d + colour);
        if (s) {
          state.missing = true;
          return s;
        }
      }
      if (!s) {
        budget--;
        const cv = document.createElement("canvas");
        const c = cv.getContext("2d")!;
        const font = `${weight} ${size}px Cairo`;
        c.font = font;
        const wide = c.measureText(TEXT).width;
        cv.width = Math.ceil((wide + size * 0.3) * ratio);
        cv.height = Math.ceil(row * 1.3 * ratio);
        c.scale(ratio, ratio);
        c.font = font;
        c.direction = "rtl";
        c.textAlign = "center";
        c.fillStyle = colour;
        c.fillText(TEXT, (wide + size * 0.3) / 2, row * 0.8);
        kept.set(key, (s = { cv, w: wide }));
      }
      return s;
    };

    const middle = (rows - 1) / 2;
    for (let r = 0; r < rows; r++) {
      const wave = 0.5 + 0.5 * Math.sin(p * 9 + r * 1.05);
      const weight = lerp(200, 900, wave);
      const low = Math.floor(weight / STEP) * STEP;
      const high = Math.min(900, low + STEP);
      const near = weight - low < STEP / 2 ? low : high;
      const wide = lerp(sprite(low, QUIET).w, sprite(high, QUIET).w, (weight - low) / STEP);
      const way = r % 2 ? 1 : -1;
      const step = wide + size * 0.5;
      const from = w / 2 + way * (p - 0.5) * (narrow ? 260 : 620);
      const n = Math.ceil(w / step / 2) + 1;
      for (let i = -n; i <= n; i++) {
        const s = sprite(near, r === middle && i === 0 ? C.white : QUIET);
        const dw = ((s.cv.width / ratio) * wide) / s.w;
        const l = from + i * step - dw / 2;
        if (l > w || l + dw < 0) continue;
        x.drawImage(s.cv, l, r * row - row * 0.12, dw, s.cv.height / ratio);
      }
    }
  };
};
