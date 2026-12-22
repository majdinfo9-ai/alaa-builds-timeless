// Film beats 33 to 36: one sentence, five rows, its weight rippling from 200 to 900.
import type { Draw } from "@/scene/engine";
import { C, lerp, rect } from "@/scene/math";

const TEXT = "نبني ما يبقى";

export const createWords =
  (rows: number): Draw =>
  (x, { w, h, narrow }, p) => {
    rect(x, 0, 0, w, h, C.indigo);
    const row = h / rows;
    const size = row * 0.74;
    const middle = (rows - 1) / 2;
    x.direction = "rtl";
    x.textAlign = "center";
    x.textBaseline = "alphabetic";
    for (let r = 0; r < rows; r++) {
      const wave = 0.5 + 0.5 * Math.sin(p * 9 + r * 1.05);
      const weight = Math.round(lerp(200, 900, wave) / 20) * 20;
      const way = r % 2 ? 1 : -1;
      x.font = `${weight} ${size}px Cairo`;
      const step = x.measureText(TEXT).width + size * 0.5;
      const from = w / 2 + way * (p - 0.5) * (narrow ? 260 : 620);
      const y = r * row + row * 0.68;
      const n = Math.ceil(w / step / 2) + 1;
      for (let i = -n; i <= n; i++) {
        x.fillStyle = r === middle && i === 0 ? C.white : "#3E3B75";
        x.fillText(TEXT, from + i * step, y);
      }
    }
  };
