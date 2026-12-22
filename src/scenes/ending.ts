// Chapter 10, film beats 59.5 to 63: a closed door, a line of light, then the logo again.
import { MARK_LEFT, MARK_RIGHT } from "@/scene/geometry";
import {
  C,
  alpha,
  bezier,
  build,
  clamp,
  drop,
  fill,
  flip,
  indigoGround,
  lerp,
  linear,
  mix,
  span,
} from "@/scene/math";
import type { Draw, View } from "@/scene/engine";

const swing = bezier(0.5, 0, 0.2, 1);

/** The sill of the door sits on the bottom edge of the stage, where the light pool begins. */
export const endingDoor = ({ w, h, narrow }: View) => {
  const s = Math.min((h * (narrow ? 0.5 : 0.56)) / 677, (w * 0.56) / 407);
  return { x: w / 2, y: h - 338 * s, s };
};
export const openAt = (p: number) => span(p, 0.22, 0.66, swing);

export const createEnding = (): Draw => (x, view, p) => {
  const { w, h } = view;
  indigoGround(x, w, h * 1.12);
  const d = endingDoor(view);
  const seam = span(p, 0.02, 0.24, linear);
  const o = openAt(p);
  x.save();
  x.translate(d.x, d.y);
  x.scale(d.s, d.s);

  if (o > 0) {
    const halo = x.createRadialGradient(0, 60, 40, 0, 60, 700);
    halo.addColorStop(0, alpha("#F3C98F", 0.34 * o));
    halo.addColorStop(1, alpha("#F3C98F", 0));
    x.fillStyle = halo;
    x.fillRect(-w / d.s, -h / d.s, (2 * w) / d.s, (2 * h) / d.s);
  }
  // Everything around the door settles into the flat indigo of the section below it.
  const calm = x.createLinearGradient(0, 338 - (h * 0.4) / d.s, 0, 338);
  calm.addColorStop(0, alpha(C.indigo, 0));
  calm.addColorStop(1, C.indigo);
  x.fillStyle = calm;
  x.fillRect(-w / d.s, 338 - (h * 0.4) / d.s, (2 * w) / d.s, (h * 0.4) / d.s + 4);
  if (o > 0) {
    const g = x.createLinearGradient(0, -174, 0, 338);
    g.addColorStop(0, "#FFF6E6");
    g.addColorStop(1, "#F6D7A8");
    // The floor inside the doorway runs down to meet the pool of light in the page.
    fill(
      x,
      [
        [-66.5, -174],
        [66.5, -174],
        [66.5, 262],
        [66.5 + 76 * o * 1.732, 340],
        [-66.5 - 76 * o * 1.732, 340],
        [-66.5, 262],
      ],
      g,
    );
  }
  const line = seam * (1 - span(p, 0.3, 0.45, linear));
  if (line > 0) {
    x.strokeStyle = alpha("#FFE7C4", line);
    x.lineWidth = 3.4;
    x.beginPath();
    x.moveTo(66.5, 262);
    x.lineTo(-66.5, 262);
    x.lineTo(-66.5, lerp(262, -174, clamp(seam * 1.5)));
    if (seam > 0.66) x.lineTo(lerp(-66.5, 66.5, (seam - 0.66) * 3), -174);
    x.stroke();
  }

  // The frame rises, the lintel locks.
  const a = span(p, 0.5, 0.86, build);
  const c = span(p, 0.84, 0.95, drop);
  if (c >= 1) fill(x, MARK_LEFT, C.white);
  else {
    if (a > 0) {
      const top = lerp(338, -213, a);
      fill(
        x,
        [
          [-203.5, top],
          [-66.5, Math.min(top - 79.3, 261)],
          [-66.5, 261],
          [-203.5, 338.5],
        ],
        C.white,
      );
    }
    if (c > 0) {
      const e = lerp(-67.5, 12, c);
      fill(
        x,
        [
          [-67.5, -292],
          [e, -292 - (e + 67.5) * 0.58],
          [e, -144 - (e + 66.5) * 0.599],
          [-67.5, -143.4],
        ],
        C.white,
      );
    }
  }

  // The leaf is hinged on the right jamb. Fully open, it is the right half of the logo.
  if (o >= 1) fill(x, MARK_RIGHT, C.white);
  else {
    const cs = Math.cos(o * Math.PI);
    const sn = Math.sin(o * Math.PI);
    const edge = 66.5 + (cs > 0 ? -133 * cs : -136.5 * cs);
    const foot = 61 * o + sn * 46;
    fill(
      x,
      [
        [66.5, -174],
        [edge, -174 - sn * 34],
        [edge, 262 + foot * (cs > 0 ? sn : 1)],
        [66.5, 262],
      ],
      mix("#2B2960", C.white, span(o, 0.5, 0.95, flip)),
    );
    if (o < 0.75) {
      x.beginPath();
      x.arc(lerp(66.5, edge, 0.86), 60, 5.5, 0, 7);
      x.fillStyle = alpha(C.light, 1 - o / 0.75);
      x.fill();
    }
  }
  x.restore();
};
