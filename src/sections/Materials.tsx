import { useEffect, useRef } from "react";
import concrete from "@/assets/materials/concrete.webp";
import concreteS from "@/assets/materials/concrete-s.webp";
import steel from "@/assets/materials/steel.webp";
import steelS from "@/assets/materials/steel-s.webp";
import stone from "@/assets/materials/stone.webp";
import stoneS from "@/assets/materials/stone-s.webp";
import walnut from "@/assets/materials/walnut.webp";
import walnutS from "@/assets/materials/walnut-s.webp";
import { points } from "@/components/Brand";
import { Lines } from "@/components/Lines";
import { motionAllowed, onFrame, passing, wake } from "@/scene/engine";
import { MARK_LEFT, MARK_RIGHT } from "@/scene/geometry";

export const WALLS = {
  concrete: { src: concrete, small: concreteS, w: 1920, h: 1700, cut: "#3C3A42", edge: "#fff" },
  walnut: { src: walnut, small: walnutS, w: 1920, h: 1700, cut: "#261206", edge: "#FFDCAA" },
  steel: { src: steel, small: steelS, w: 1600, h: 1500, cut: "#1D1F27", edge: "#fff" },
  stone: { src: stone, small: stoneS, w: 1600, h: 1500, cut: "#4B3A22", edge: "#fff" },
} as const;
export type WallName = keyof typeof WALLS;

const PANELS: { wall: WallName; name: string; line: string[]; size: string }[] = [
  {
    wall: "concrete",
    name: "الخرسانة",
    line: ["قوة صامتة تحمل", "كل ما نبنيه."],
    size: "wall-full",
  },
  { wall: "walnut", name: "الخشب", line: ["دفء الحرفة", "اليدوية."], size: "wall-full wall-dark" },
  { wall: "steel", name: "الحديد", line: ["هيكل يُحاكي", "الطموح."], size: "wall-half" },
  { wall: "stone", name: "الحجر", line: ["ذاكرة عمرها", "آلاف السنين."], size: "wall-half" },
];

export function Materials() {
  const root = useRef<HTMLElement>(null);

  // Window light crosses each wall with scroll. The pointer can lean on it a little.
  useEffect(() => {
    const el = root.current;
    // On phones the light rests on the wall: moving it means four layers larger than the screen.
    if (!el || !motionAllowed() || innerWidth < 720) return;
    const walls = [...el.querySelectorAll<HTMLElement>(".wall")];
    let wanted = 0;
    let lean = 0;
    const shown = walls.map(() => -1);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      wanted = (e.clientX / innerWidth - 0.5) * 0.16;
      wake();
    };
    el.addEventListener("pointermove", move, { passive: true });
    const stop = onFrame(() => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return false;
      lean += (wanted - lean) * 0.08;
      if (Math.abs(wanted - lean) < 0.0005) lean = wanted;
      walls.forEach((wall, i) => {
        const p = passing(wall) + lean;
        if (Math.abs(p - shown[i]) < 0.0002) return;
        shown[i] = p;
        wall.style.setProperty("--sun", p.toFixed(4));
      });
      return lean !== wanted;
    });
    return () => {
      stop();
      el.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <section id="values" ref={root} className="bg-paper">
      <div className="wrap grid gap-6 pb-16 pt-24 md:grid-cols-12 md:items-end md:pb-24 md:pt-40">
        <Lines
          className="display-lg md:col-span-8"
          lines={["مواد", <span className="thin">لا شعارات.</span>]}
        />
        <p className="max-w-md md:col-span-4">
          نؤمن بالمادة التي نلمسها أكثر من الكلام عنها. اختيارنا للمواد هو أول قرار في أي مشروع.
        </p>
      </div>
      <div className="walls">
        {PANELS.map((p) => (
          <div key={p.wall} className={`wall ${p.size}`} data-raked="" data-ground="paper">
            <Surface wall={p.wall} />
            <Engraving id={p.wall} wall={p.wall} className="wall-mark" />
            <div className="wall-sun" aria-hidden="true" />
            <div className="wall-text">
              <h3 className="text-[1.25rem] font-bold leading-relaxed md:text-[1.5rem]">
                {p.name}
              </h3>
              <Lines
                as="p"
                lines={p.line}
                className={p.size.includes("full") ? "display-lg" : "display-md"}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Surface({ wall, eager }: { wall: WallName; eager?: boolean }) {
  const m = WALLS[wall];
  return (
    <img
      src={m.src}
      srcSet={`${m.small} 840w, ${m.src} ${m.w}w`}
      sizes="(max-width: 720px) 60vw, 100vw"
      width={m.w}
      height={m.h}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="wall-surface"
    />
  );
}

/** The logo cut into a material: a dark recess, a shadow from the top left, a lit lower edge. */
export function Engraving({
  id,
  wall,
  className,
}: {
  id: string;
  wall: WallName;
  className?: string;
}) {
  const m = WALLS[wall];
  const shapes = [MARK_LEFT, MARK_RIGHT].map((s) => points(s));
  return (
    <svg viewBox="-215 -350 430 700" className={className} aria-hidden="true">
      <defs>
        <filter
          id={`cut-${id}`}
          x="-30%"
          y="-20%"
          width="160%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodColor={m.cut} floodOpacity=".4" result="tint" />
          <feComposite in="tint" in2="SourceAlpha" operator="in" result="recess" />
          <feComponentTransfer in="SourceAlpha" result="out">
            <feFuncA type="table" tableValues="1 0" />
          </feComponentTransfer>
          <feGaussianBlur in="out" stdDeviation="17" result="far" />
          <feOffset in="far" dx="24" dy="30" result="farther" />
          <feGaussianBlur in="out" stdDeviation="4" result="close" />
          <feOffset in="close" dx="7" dy="9" result="closer" />
          <feMerge result="shade">
            <feMergeNode in="farther" />
            <feMergeNode in="closer" />
          </feMerge>
          <feComponentTransfer in="shade" result="soft">
            <feFuncA type="linear" slope="0.72" />
          </feComponentTransfer>
          <feComposite in="soft" in2="SourceAlpha" operator="in" result="inside" />
          <feMerge>
            <feMergeNode in="recess" />
            <feMergeNode in="inside" />
          </feMerge>
        </filter>
      </defs>
      {shapes.map((s) => (
        <polygon
          key={`e${s}`}
          points={s}
          transform="translate(3 4)"
          fill="none"
          stroke={m.edge}
          strokeOpacity=".5"
          strokeWidth="3"
        />
      ))}
      <g filter={`url(#cut-${id})`}>
        {shapes.map((s) => (
          <polygon key={s} points={s} />
        ))}
      </g>
    </svg>
  );
}
