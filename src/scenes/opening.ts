// Chapters 1 and 2, film beats 6.4 to 17: through the door, four rooms, one skyline.
import { DOOR, SLOPE, type Pt } from "@/scene/geometry";
import { MARK_LEFT, MARK_RIGHT } from "@/scene/geometry";
import {
  C,
  alpha,
  bezier,
  build,
  clamp,
  cover,
  fill,
  hash,
  indigoGround,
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
  type Img,
} from "@/scene/math";
import type { Draw, View } from "@/scene/engine";

export type RoomPhoto = "w25" | "w46" | "w53" | "k13" | "k20" | "k21" | "walnut";
type Building = {
  /** Height as a share of the screen. */
  h: number;
  photo?: RoomPhoto;
  colour?: string;
  detail?: "mark" | "windows";
};
type Room = { word: string; photo: RoomPhoto; focus: number; building: number };

export const ROOMS: Record<"wide" | "narrow", Room[]> = {
  wide: [
    { word: "مقاولات", photo: "k13", focus: 0.55, building: 8 },
    { word: "تصميم", photo: "w46", focus: 0.5, building: 5 },
    { word: "هندسة", photo: "k21", focus: 0.3, building: 3 },
    { word: "نجارة", photo: "w25", focus: 0.6, building: 0 },
  ],
  narrow: [
    { word: "مقاولات", photo: "k13", focus: 0.55, building: 2 },
    { word: "نجارة", photo: "w25", focus: 0.6, building: 0 },
  ],
};
export const CITY: Record<"wide" | "narrow", Building[]> = {
  wide: [
    { h: 0.71, photo: "w25" },
    { h: 0.84, colour: C.indigo, detail: "mark" },
    { h: 0.52, photo: "k20" },
    { h: 0.6, photo: "k21" },
    { h: 0.5, photo: "walnut" },
    { h: 0.45, photo: "w46" },
    { h: 0.3, colour: C.indigo, detail: "windows" },
    { h: 0.41, photo: "w53" },
    { h: 0.35, photo: "k13" },
    { h: 0.22, colour: C.walnut },
  ],
  narrow: [
    { h: 0.47, photo: "w25" },
    { h: 0.56, colour: C.indigo, detail: "mark" },
    { h: 0.35, photo: "k13" },
    { h: 0.42, photo: "w53" },
    { h: 0.24, colour: C.walnut },
  ],
};
export const roofDirection = (i: number) => (i % 2 ? 1 : -1);
export const gapFor = (w: number, narrow: boolean) => (narrow ? 6 : Math.max(8, w * 0.0083));

/** When each part of the walk happens, as shares of the pin. */
export const CUES = {
  push: [0.015, 0.33],
  rooms: [0.3, 0.52],
  stand: [0.62, 0.82],
  ground: 0.7,
  words: 0.04,
  headline: 0.76,
} as const;

const camera = bezier(0.6, 0, 0.5, 0.7);

/** Behind the door: doorway after doorway, from walnut to light. */
const DEPTHS = [
  { size: 1, colour: "#8A5A30" },
  { size: 0.78, colour: C.walnut },
  { size: 0.59, colour: "#CB9B62" },
  { size: 0.43, colour: C.light },
  { size: 0.29, colour: "#F8E6C8" },
];
const VANISH = 40;

/**
 * The doorways at a point of the walk. They open up to the size of the first as you reach them.
 * Once inside, the light settles into walnut, which the header and the rooms both sit well on.
 */
export const doorways = (push: number, inside = 0) =>
  DEPTHS.map(({ size, colour }, i) => {
    const k = size ** (1 - push);
    // Fading through the doorways' own colours keeps the light golden all the way down.
    const step = i * (1 - inside);
    const at = Math.min(Math.floor(step), DEPTHS.length - 2);
    return {
      colour: inside > 0 ? mix(DEPTHS[at].colour, DEPTHS[at + 1].colour, step - at) : colour,
      shape: DOOR.map(([px, py]): Pt => [px * k, VANISH + (py - VANISH) * k]),
    };
  });

export type OpeningState = { images: Partial<Record<RoomPhoto, Img>>; lean: number };

export const createOpening = (state: OpeningState): Draw => {
  const im = state.images;

  function door(x: Ctx, { w, h }: View, s: number) {
    const push = span(s, CUES.push[0], CUES.push[1], camera);
    const base = Math.min((h * 0.56) / 677, (w * 0.56) / 407);
    const end = Math.max(w / 133, h / 330) * 1.3;
    const z = base * Math.exp(push * Math.log(end / base));
    x.save();
    x.translate(w / 2, h * lerp(0.47, 0.5, push));
    x.scale(z, z);
    x.translate(0, -28 * span(push, 0, 0.4, linear));
    fill(x, MARK_LEFT, C.white);
    fill(x, MARK_RIGHT, C.white);
    const inside = span(s, 0.19, 0.3, linear);
    for (const { shape, colour } of doorways(push, inside)) fill(x, shape, colour);
    if (inside > 0) {
      const g = x.createRadialGradient(0, 60, 0, 0, 60, 230);
      g.addColorStop(0, alpha(C.light, 0.62 * inside));
      g.addColorStop(1, alpha(C.light, 0));
      fill(x, DOOR, g);
    }
    const spill = 1 - span(push, 0, 0.35, linear);
    if (spill > 0) {
      const g = x.createLinearGradient(0, 262, 0, 560);
      g.addColorStop(0, alpha("#F0C489", 0.6 * spill));
      g.addColorStop(1, alpha("#F0C489", 0));
      const k = 298 * Math.tan((state.lean * Math.PI) / 180);
      fill(
        x,
        [
          [-66.5, 262],
          [66.5, 262],
          [210 + k, 560],
          [-170 + k, 560],
        ],
        g,
      );
    }
    x.restore();
  }

  function facade(x: Ctx, b: Building, l: number, w: number, top: number, h: number, lit: number) {
    if (b.colour) {
      x.fillStyle = b.colour;
      x.fill();
      if (b.detail === "mark") mark(x, l + w / 2, top + w * SLOPE + w * 1.05, w / 760, C.white);
      if (b.detail === "windows") {
        const cw = w * 0.17;
        const ch = cw * 1.65;
        for (let r = 0; r < 6; r++)
          for (let c = 0; c < 3; c++) {
            const on = hash(r, c) > 0.45 && lit > 0.35 + hash(c, r) * 0.6;
            const y = top + w * 0.78 + r * ch * 1.8;
            rect(x, l + w * 0.18 + c * w * 0.235, y, cw, ch, on ? C.light : C.lift);
          }
      }
      return;
    }
    x.clip();
    cover(x, b.photo && im[b.photo], l, Math.max(0, top), w, h - Math.max(0, top), 0.5, 0.5, 1.05);
  }

  return (x, view, s) => {
    const { w, h, narrow } = view;
    const rooms = ROOMS[narrow ? "narrow" : "wide"];
    const city = CITY[narrow ? "narrow" : "wide"];
    const n = rooms.length;
    const covered = s > CUES.rooms[1] + 0.02;
    if (!covered) {
      indigoGround(x, w, h);
      door(x, view, s);
    }
    const stand = span(s, CUES.stand[0], CUES.stand[1], build);
    if (stand > 0) rect(x, 0, 0, w, h, C.paper);

    const plot = w / city.length;
    const gap = gapFor(w, narrow);
    const taken = rooms.map((r) => r.building);
    city.forEach((b, i) => {
      if (taken.includes(i)) return;
      const late = ((i * 37) % 10) / 70;
      const p = span(s, 0.67 + late, 0.86 + late, settle);
      if (p <= 0) return;
      const l = i * plot + gap / 2;
      const top = h - h * b.h * p;
      x.save();
      poly(x, slabPath(l, plot - gap, top, h + 2, roofDirection(i)));
      facade(x, b, l, plot - gap, top, h, span(s, 0.84, 0.99, linear));
      x.restore();
    });

    const each = (CUES.rooms[1] - CUES.rooms[0]) / (n + 0.6);
    rooms.forEach((room, i) => {
      const from = CUES.rooms[0] + i * each;
      const e = span(s, from, from + each * 1.6, build);
      if (e <= 0) return;
      const col = w / n;
      const b = city[room.building];
      const l = lerp(w - col * (i + 1), room.building * plot + gap / 2, stand);
      const bw = lerp(col + 0.6, plot - gap, stand);
      const k = bw * SLOPE;
      const dir = roofDirection(room.building);
      let shape: Pt[];
      let top = 0;
      if (i % 2 && stand === 0) {
        // Every other room is lowered in from above, with a raked foot.
        const y = lerp(-k - 4, h + 4, e);
        shape = [
          [l, -4],
          [l + bw, -4],
          [l + bw, y],
          [l, y + k],
        ];
      } else {
        top = lerp(lerp(h + 4, -k - 4, e), h - h * b.h, stand);
        shape = slabPath(l, bw, top, h + 2, dir);
      }
      x.save();
      poly(x, shape);
      x.clip();
      const y = Math.max(0, lerp(0, top, stand));
      cover(x, im[room.photo], l, y, bw, h - y, lerp(room.focus, 0.5, stand), 0.5, 1.05);
      if (stand < 1) {
        const g = x.createLinearGradient(0, h * 0.4, 0, h);
        g.addColorStop(0, alpha(C.deep, 0));
        g.addColorStop(1, alpha(C.deep, 0.88 * (1 - stand)));
        x.fillStyle = g;
        x.fillRect(l, 0, bw, h);
      }
      x.restore();
    });

    // The lintel's shadow keeps the header readable over white walls and bright sky.
    const shade = span(s, 0.1, 0.17, linear) * (1 - span(s, CUES.stand[0], CUES.ground, linear));
    if (shade > 0) {
      const g = x.createLinearGradient(0, 0, 0, 150);
      g.addColorStop(0, alpha(C.deep, 0.86 * shade));
      g.addColorStop(0.42, alpha(C.deep, 0.66 * shade));
      g.addColorStop(1, alpha(C.deep, 0));
      x.fillStyle = g;
      x.fillRect(0, 0, w, 150);
    }
  };
};

/** Position of a room's word: 0 hidden, 1 standing. */
export const wordAt = (s: number, i: number, n: number) => {
  const each = (CUES.rooms[1] - CUES.rooms[0]) / (n + 0.6);
  const from = CUES.rooms[0] + (i + 0.9) * each;
  return clamp(span(s, from, from + 0.07, settle) * (1 - span(s, 0.61, 0.65, linear)));
};
