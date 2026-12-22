// Chapter 7, film beats 53.6 to 60: one building site, four stages, one evening.
import { MARK_LEFT, MARK_RIGHT, SLOPE } from "@/scene/geometry";
import {
  C,
  alpha,
  bezier,
  build,
  clamp,
  drop,
  fill,
  hash,
  lerp,
  linear,
  mark,
  mix,
  poly,
  rect,
  settle,
  slabPath,
  span,
  type Ctx,
} from "@/scene/math";
import type { Draw } from "@/scene/engine";
import { NAME_PATHS, TAG_PATH } from "@/scene/wordmark";
import { flipTile } from "./pattern";

/** Where each stage starts, as a share of the pin. */
export const STAGE_AT = [0, 0.2, 0.42, 0.8] as const;
export const DUSK = [0.76, 0.93] as const;

const FLOORS = 8;
const FLOOR = 76;
const LEFT = 0;
const WIDE = 430;
const PANELS = [C.walnut, C.indigo, "#CDB99A"];
const drive = bezier(0.3, 0.1, 0.35, 1);

let paths: { name: Path2D[]; tag: Path2D } | undefined;
const lettering = () =>
  (paths ??= { name: NAME_PATHS.map((d) => new Path2D(d)), tag: new Path2D(TAG_PATH) });

function lockup(x: Ctx, cx: number, cy: number, s: number, colour: string, tag = true) {
  const { name, tag: small } = lettering();
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  x.translate(-812, -800);
  x.fillStyle = colour;
  name.forEach((p) => x.fill(p));
  if (tag) x.fill(small);
  mark(x, 1087, 800, 0.2757, colour);
  x.restore();
}

export const createSite = (): Draw => (x, view, p) => {
  const { w, h, narrow } = view;
  const dusk = span(p, DUSK[0], DUSK[1], linear);
  const tone = (day: string, night: string) => (dusk ? mix(day, night, dusk) : day);

  // One unit is one film pixel. The lot is composed for the viewport, not scaled from 16:9.
  const k = narrow ? Math.min(w / 640, (h * 0.52) / 850) : Math.min(h / 1200, w / 1900);
  const ground = narrow ? h * 0.83 : h * 0.82;
  const lot = narrow ? w * 0.5 - 250 * k : w * 0.2;

  const sky = x.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, tone("#E9DECB", "#1B1945"));
  sky.addColorStop(1, tone("#F6EFE3", "#4A4076"));
  x.fillStyle = sky;
  x.fillRect(0, 0, w, h);

  // The sun is one of the few round things in this world. It sets behind the city.
  const sun = lerp(0, 1, span(p, 0.1, 0.92, linear));
  x.beginPath();
  x.arc(w * (narrow ? 0.84 : 0.62), lerp(ground - 470 * k, ground + 90 * k, sun), 100 * k, 0, 7);
  x.fillStyle = tone("#F2C98E", "#E09A5E");
  x.fill();

  const far = Math.ceil(w / (138 * k)) + 2;
  const pan = p * 60 * k;
  for (let i = 0; i < far; i++) {
    const top = ground - (300 + hash(i, 4) * 270) * k;
    const l = (i * 138 - 60) * k - pan;
    fill(x, slabPath(l, 130 * k, top, ground, i % 2 ? 1 : -1), tone("#DDCFB7", "#2A2759"));
    if (dusk > 0.3)
      for (let r = 0; r < 4; r++)
        if (hash(i, r + 9) > 0.62)
          rect(
            x,
            l + (24 + hash(r, i) * 70) * k,
            top + (110 + r * 52) * k,
            12 * k,
            19 * k,
            alpha(
              C.light,
              0.75 * span(dusk, 0.3 + hash(r, i) * 0.4, 0.6 + hash(r, i) * 0.4, linear),
            ),
          );
  }

  x.save();
  x.translate(lot, ground);
  x.scale(k, k);
  const top = -FLOORS * FLOOR;
  const ink = tone(C.indigo, "#C9C4E6");

  // Stage 1. Survey: stakes, lines, and the first right angle.
  const surveying = 1 - span(p, 0.46, 0.56, linear);
  const line = (a: number, b: number, c: number, d: number, q: number, o = 0.8, lw = 2) => {
    if (q <= 0 || surveying <= 0) return;
    x.strokeStyle = alpha(C.indigo, o * surveying);
    x.lineWidth = lw;
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(lerp(a, c, q), lerp(b, d, q));
    x.stroke();
  };
  line(WIDE / 2, -2, -900, -2, span(p, 0, 0.08), 0.9, 3);
  line(WIDE / 2, -2, 1900, -2, span(p, 0, 0.08), 0.9, 3);
  for (let i = 0; i < 5; i++) {
    const at = 0.03 + i * 0.013;
    line(12 + i * 101, 0, 12 + i * 101, top - 90, span(p, at, at + 0.09), 0.4);
  }
  line(-300, top + 200, WIDE + 330, top + 200 - 1060 * SLOPE * 0.5, span(p, 0.09, 0.18), 0.35);
  line(-260, 60, WIDE + 420, 60 - 1110 * SLOPE, span(p, 0.1, 0.19), 0.35);
  for (let i = 0; i < 5; i++) {
    const q = span(p, 0.05 + i * 0.015, 0.1 + i * 0.015, drop);
    if (q > 0 && surveying > 0) {
      x.globalAlpha = surveying;
      rect(x, 8 + i * 101, -46 * q, 8, 46 * q, C.walnut);
      fill(
        x,
        [
          [16 + i * 101, -46 * q],
          [46 + i * 101, -36 * q],
          [16 + i * 101, -26 * q],
        ],
        C.light,
      );
      x.globalAlpha = 1;
    }
  }

  // Stage 2. Drawing: the elevation appears before anything is built.
  for (let f = 0; f <= FLOORS; f++)
    line(LEFT, -f * FLOOR, WIDE, -f * FLOOR, span(p, 0.2 + f * 0.013, 0.28 + f * 0.013), 0.8);
  for (let c = 0; c <= 4; c++)
    line(c * 107.5, 0, c * 107.5, top, span(p, 0.23 + c * 0.012, 0.33 + c * 0.012), 0.8);
  for (let f = 0; f < FLOORS; f++)
    for (let c = 0; c < 4; c++) {
      const q = span(p, 0.29 + hash(f, c) * 0.07, 0.35 + hash(f, c) * 0.07);
      if (q <= 0 || surveying <= 0) continue;
      x.strokeStyle = alpha(C.walnut, 0.95 * surveying);
      x.lineWidth = 2;
      x.setLineDash([8, 6]);
      x.strokeRect(c * 107.5 + 20, -f * FLOOR - 62, 67 * q, 48);
      x.setLineDash([]);
    }
  line(-52, 0, -52, top, span(p, 0.3, 0.38), 0.7);
  line(-64, top, -40, top, span(p, 0.36, 0.38), 0.7);
  line(-64, 0, -40, 0, span(p, 0.3, 0.31), 0.7);

  // Stage 3. Building: every floor is carried in by the crane and lands.
  const per = 0.036;
  const first = 0.46;
  const roof = clamp((p - first) / per, 0, FLOORS + 0.999);
  for (let f = 0; f < FLOORS; f++) {
    const from = first + f * per;
    const q = span(p, from, from + per * 1.15, build);
    if (q <= 0) continue;
    const y = -(f + 1) * FLOOR - (1 - q) * 150;
    x.globalAlpha = clamp(q * 4);
    rect(x, LEFT - 6, y, WIDE + 12, 13, tone("#8F8D92", "#5D5A86"));
    for (let c = 0; c < 5; c++)
      rect(x, 4 + c * 102.5, y + 13, 12, FLOOR - 13, tone("#A9A7A8", "#6E6A99"));
    x.globalAlpha = 1;
    const s = span(p, from + per * 1.6, from + per * 3.4, settle);
    if (s > 0)
      for (let c = 0; c < 4; c++) {
        const wall = PANELS[(f * 2 + c + (f >> 1)) % 3];
        const l = 16 + c * 102.5;
        rect(
          x,
          l,
          y + 14,
          90.5 * s,
          FLOOR - 15,
          tone(wall, wall === C.indigo ? "#1D1B49" : mix2(wall)),
        );
        const glass = span(p, 0.8 + hash(f, c) * 0.14, 0.84 + hash(f, c) * 0.14, linear);
        if (s >= 1) {
          rect(x, l + 26, y + 27, 40, 36, wall === C.indigo ? C.lift : alpha(C.indigo, 0.55));
          if (glass > 0 && hash(c + 3, f) > 0.16)
            rect(x, l + 26, y + 27, 40, 36, alpha("#FFD99A", glass));
        }
      }
  }
  const crown = span(p, first + FLOORS * per, first + FLOORS * per + 0.05, build);
  if (crown > 0) {
    // The raked parapet makes the finished tower a member of the family.
    x.save();
    x.beginPath();
    x.rect(LEFT - 6, top - 400, WIDE + 12, 400);
    x.clip();
    const up = (1 - crown) * 260;
    fill(
      x,
      [
        [LEFT - 6, top + up],
        [LEFT - 6, top + up - 4],
        [WIDE * 0.5, top + up - WIDE * 0.5 * SLOPE],
        [WIDE * 0.5, top + up],
      ],
      tone(C.white, "#D9D6EC"),
    );
    mark(x, WIDE * 0.35, top + up - 46, 0.085, C.indigo);
    x.restore();
  }

  // The crane works through stage 3 and is gone by handover.
  const rise = span(p, 0.38, 0.47, build) * (1 - span(p, 0.8, 0.88, drop));
  if (rise > 0) {
    x.save();
    x.beginPath();
    x.rect(-900, -1400, 2600, 1400);
    x.clip();
    x.translate(narrow ? WIDE + 62 : WIDE + 130, (1 - rise) * 1000);
    x.strokeStyle = ink;
    x.lineWidth = 3.5;
    const tall = narrow ? 790 : 770;
    x.beginPath();
    x.moveTo(-15, 0);
    x.lineTo(-15, -tall);
    x.moveTo(15, 0);
    x.lineTo(15, -tall);
    for (let y = 0; y < tall - 30; y += 30) {
      x.moveTo(-15, -y);
      x.lineTo(15, -y - 30);
      x.moveTo(15, -y);
      x.lineTo(-15, -y - 30);
    }
    x.stroke();
    x.translate(0, -tall);
    const swing = Math.sin(p * 34) * 0.5 + 0.5;
    const jib = (narrow ? 440 : 520) * (0.9 + 0.1 * swing);
    const tail = narrow ? 76 : 150;
    rect(x, -22, -32, 44, 36, ink);
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(0, -100);
    x.lineTo(-jib, -14);
    x.moveTo(0, -100);
    x.lineTo(tail, -14);
    x.moveTo(0, -34);
    x.lineTo(0, -100);
    x.moveTo(tail, -14);
    x.lineTo(-jib, -14);
    x.stroke();
    rect(x, tail - 38, -14, 40, 42, C.walnut);
    // The hook meets the floor that is arriving.
    const carry = roof % 1;
    const level = Math.min(FLOORS, Math.floor(roof));
    const reach = -jib * 0.55;
    const target = tall - (level + 1) * FLOOR - (1 - build(Math.min(1, carry / 0.95))) * 150 - 34;
    const hook = p < first || level >= FLOORS ? 40 : Math.max(24, target);
    x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(reach, -14);
    x.lineTo(reach, hook);
    x.moveTo(reach, hook);
    x.lineTo(reach - 54, hook + 34);
    x.moveTo(reach, hook);
    x.lineTo(reach + 54, hook + 34);
    x.stroke();
    x.restore();
  }
  x.restore();

  // The hoarding goes up as drawing turns into work.
  const wall = span(p, 0.34, 0.46, build);
  const board = (narrow ? 200 : 220) * k * (narrow ? 1.15 : 1);
  if (wall > 0) {
    const y = ground - board * wall;
    rect(x, 0, y, w, ground - y, C.indigo);
    rect(x, 0, y, w, 7 * k, "#1B1945");
    for (let i = 0; i < w / (180 * k); i++) rect(x, i * 180 * k, y, 1.5, board, "#1B1945");
    x.save();
    x.beginPath();
    x.rect(0, y + 7 * k, w, board);
    x.clip();
    const s = (board - 7 * k) / 2;
    const cells = narrow ? 2 : 4;
    const edge = narrow ? 0 : w * 0.53 - (cells * s) / 2;
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < 2; j++) {
        x.save();
        x.translate(edge + s * (i + 0.5), y + 7 * k + s * (j + 0.5));
        const from = 0.5 + (i + j) * 0.035;
        flipTile(
          x,
          clamp((p - from) / 0.07),
          [7, 4, 6, 3, 2, 8][(i * 2 + j) % 6],
          [3, 7, 2, 5, 4, 6][(i + j * 2) % 6],
          s / 2,
        );
        x.restore();
      }
    const ls = Math.min((board / 194) * 0.62, narrow ? ((w - cells * s) * 0.86) / 664 : 9);
    lockup(
      x,
      narrow ? cells * s + (w - cells * s) / 2 : w * 0.22,
      y + board / 2 + 3 * k,
      ls,
      C.white,
    );
    if (!narrow) lockup(x, w * 0.84, y + board / 2 + 3 * k, ls, C.white);
    x.restore();
  }

  // The street.
  rect(x, 0, ground, w, h - ground, tone("#CFC0A6", "#2C2952"));
  rect(x, 0, ground, w, Math.max(3, 8 * k), tone("#BBAA8C", "#1B1945"));
  const lane = ground + (h - ground) * 0.62;
  for (let i = 0; i < w / (150 * k) + 1; i++)
    rect(x, i * 200 * k, lane, 100 * k, Math.max(3, 7 * k), tone("#EFE6D6", "#6B6694"));

  // Stage 4. Handover: the van comes for its people and leaves. Wheels turn with distance.
  const run = span(p, 0.77, 1, drive);
  if (run > 0) {
    const vk = narrow ? Math.min(k * 0.95, (h - ground) / 190) : k * 0.98;
    const vx = lerp(w + 40, narrow ? w * 0.04 : w * 0.37, run);
    van(x, vx, ground + (h - ground) * 0.5, vk, dusk);
  }
};

const mix2 = (c: string) => mix(c, C.deep, 0.45);

function van(x: Ctx, left: number, base: number, k: number, dusk: number) {
  x.save();
  x.translate(left, base);
  x.scale(k, k);
  if (dusk > 0.2) {
    const beam = x.createLinearGradient(0, 0, -460, 0);
    beam.addColorStop(0, alpha(C.light, 0.55 * dusk));
    beam.addColorStop(1, alpha(C.light, 0));
    fill(
      x,
      [
        [4, -92],
        [4, -68],
        [-460, 40],
        [-460, -120],
      ],
      beam,
    );
  }
  x.beginPath();
  x.ellipse(330, 34, 400, 15, 0, 0, 7);
  x.fillStyle = "rgba(30,22,40,.3)";
  x.fill();
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, -108);
  x.lineTo(36, -126);
  x.lineTo(118, -240);
  x.quadraticCurveTo(126, -252, 146, -252);
  x.lineTo(652, -252);
  x.quadraticCurveTo(672, -252, 672, -232);
  x.lineTo(672, 0);
  x.closePath();
  x.fillStyle = C.white;
  x.fill();
  x.save();
  x.clip();
  fill(
    x,
    [
      [430, 0],
      [430, -120],
      [680, -264],
      [680, 0],
    ],
    C.indigo,
  );
  fill(
    x,
    [
      [372, 0],
      [372, -70],
      [430, -103],
      [430, 0],
    ],
    C.walnut,
  );
  rect(x, 0, -16, 680, 16, "#1B1945");
  x.restore();
  poly(x, [
    [62, -128],
    [128, -222],
    [214, -222],
    [214, -128],
  ]);
  x.fillStyle = "#2A2858";
  x.fill();
  rect(x, 228, -236, 2.5, 214, "#D5D2DC");
  rect(x, 196, -104, 24, 6, "#B8B5C6");
  rect(x, 0, -92, 16, 24, dusk > 0.2 ? "#FFE7B8" : "#F2C98E");
  rect(x, 664, -110, 8, 40, "#C2543B");
  x.save();
  x.translate(330, -178);
  x.scale(0.36, 0.36);
  x.translate(-717, -770);
  x.fillStyle = C.indigo;
  lettering().name.forEach((p) => x.fill(p));
  x.restore();
  x.save();
  x.translate(592, -92);
  x.scale(0.2, 0.2);
  fill(x, MARK_LEFT, C.white);
  fill(x, MARK_RIGHT, C.white);
  x.restore();
  for (const c of [132, 548]) {
    x.beginPath();
    x.arc(c, 2, 48, 0, 7);
    x.fillStyle = C.deep;
    x.fill();
    x.beginPath();
    x.arc(c, 2, 25, 0, 7);
    x.fillStyle = "#CFCBD8";
    x.fill();
    x.save();
    x.translate(c, 2);
    x.rotate(left / k / 48);
    for (let i = 0; i < 5; i++) {
      x.rotate(Math.PI * 0.4);
      rect(x, -3, -23, 6, 15, C.deep);
    }
    x.restore();
  }
  x.restore();
}
