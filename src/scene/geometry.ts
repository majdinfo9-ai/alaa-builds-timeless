/** Exact brand geometry, measured from the supplied logo. Units: logo units, origin = centre of the mark, y down. */
export type Pt = readonly [number, number];
export const MARK_LEFT: Pt[] = [
  [-203.5, -213],
  [12, -338],
  [12, -191],
  [-66.5, -144],
  [-66.5, 261],
  [-203.5, 338.5],
];
export const MARK_RIGHT: Pt[] = [
  [66.5, -174],
  [203, -174],
  [203, 323],
  [66.5, 262],
];
/** The gap between the two pieces. This is the doorway: every threshold on the site uses it. */
export const DOOR: Pt[] = [
  [-66.5, -144],
  [66.5, -223.6],
  [66.5, 262],
  [-66.5, 261],
];
export const MARK_SIZE = { w: 406.5, h: 676.5 } as const;
/** Every slope on the site. A shape of width w rises w * SLOPE. */
export const SLOPE = Math.tan(Math.PI / 6);

export const EASE = {
  build: [0.76, 0, 0.18, 1], // heavy things: pillars, wipes, camera
  settle: [0.12, 0.9, 0.18, 1], // things arriving: type, slabs, photos
  drop: [0.7, 0, 0.95, 0.5], // things leaving, or locking with weight
  flip: [0.6, 0, 0.4, 1], // pattern tiles, small state changes
} as const;
/** The film runs at 100 BPM. One beat is the base unit of time: use 1/2, 1, 1.5, 2 beats. */
export const BEAT_MS = 600;
