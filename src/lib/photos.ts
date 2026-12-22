export type PhotoKind = "construction" | "concrete" | "wood";

export type Photo = {
  id: string;
  kind: PhotoKind;
  key: string;
  w: number;
  h: number;
  /** Average colour, shown until the photo arrives. */
  c: string;
  /** Widths that exist on disk. Empty when only the original is available. */
  ws: number[];
  alt: string;
  raw?: string;
};

export const photoUrl = (p: Photo, width: number, format: "avif" | "webp" = "webp") =>
  p.raw ?? `/assets/img/${p.key}-${width}.${format}`;

export const photoSet = (p: Photo, format: "avif" | "webp") =>
  p.ws.map((w) => `${photoUrl(p, w, format)} ${w}w`).join(", ");

/** Closest available width at or above the wanted one. */
export const photoAt = (p: Photo, wanted: number) =>
  photoUrl(p, p.ws.find((w) => w >= wanted) ?? p.ws[p.ws.length - 1] ?? 0);
