import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import photos from "virtual:photos/home";
import k13 from "@/assets/scene/k13.webp";
import k20 from "@/assets/scene/k20.webp";
import k21 from "@/assets/scene/k21.webp";
import w25 from "@/assets/scene/w25.webp";
import w46 from "@/assets/scene/w46.webp";
import w53 from "@/assets/scene/w53.webp";
import walnut from "@/assets/scene/walnut.webp";
import { Mark, points } from "@/components/Brand";
import { COMPANY, NUMBERS } from "@/lib/company";
import { openViewer } from "@/lib/viewer";
import { motionAllowed, pinned, useScene, wake } from "@/scene/engine";
import { DOOR, MARK_LEFT, MARK_RIGHT } from "@/scene/geometry";
import { linear, span } from "@/scene/math";
import {
  CITY,
  CUES,
  ROOMS,
  createOpening,
  doorways,
  roofDirection,
  wordAt,
  type OpeningState,
  type RoomPhoto,
} from "@/scenes/opening";

const IMAGES: Record<RoomPhoto, string> = { k13, w25, w53, k21, w46, k20, walnut };
const PHOTO_ID: Partial<Record<RoomPhoto, string>> = {
  w25: "wood/25.jpg",
  w46: "wood/46.jpg",
  w53: "wood/53.jpg",
  k13: "concrete/13.jpg",
  k20: "concrete/20.jpg",
  k21: "concrete/21.jpg",
};
const LAYOUTS = ["narrow", "wide"] as const;

export function Opening() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const city = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const state = useRef<OpeningState>({ images: {}, lean: 0 });
  const wanted = useRef(0);
  const draw = useMemo(() => createOpening(state.current), []);

  useScene({
    track,
    canvas,
    progress: pinned,
    draw,
    waits: (p) => p === 0 && document.documentElement.classList.contains("lazy"),
    images: (narrow) => (narrow ? { k13, w25, w53 } : IMAGES),
    onImage: (name, im) => {
      state.current.images[name as RoomPhoto] = im;
    },
    idle: () => {
      const s = state.current;
      const gap = wanted.current - s.lean;
      if (Math.abs(gap) < 0.02) return false;
      s.lean += gap * 0.08;
      screen.current?.style.setProperty("--lean", `${s.lean.toFixed(2)}deg`);
      return true;
    },
    sync: (s, view) => {
      if (!motionAllowed() || !track.current) return;
      // The SVG owns the resting logo, the canvas owns everything that scroll moves.
      if (screen.current) screen.current.style.visibility = s > 0.0005 ? "hidden" : "visible";
      if (line.current) {
        const o = 1 - span(s, 0, CUES.words, linear);
        line.current.style.opacity = o === 1 ? "" : String(o);
        line.current.style.visibility = o > 0 ? "visible" : "hidden";
      }
      track.current.dataset.ground = s < CUES.ground ? "clear-light" : "clear";
      if (words.current) {
        const layout = view.narrow ? "narrow" : "wide";
        for (const el of words.current.querySelectorAll<HTMLElement>(`[data-l=${layout}]`)) {
          const i = Number(el.dataset.i);
          const o = wordAt(s, i, ROOMS[layout].length);
          (el.children[0] as HTMLElement).style.transform = `translateY(${(1 - o) * 150}%)`;
          (el.children[1] as HTMLElement).style.transform = `scaleX(${o})`;
        }
      }
      if (city.current) {
        city.current.style.visibility = s > CUES.headline - 0.02 ? "visible" : "hidden";
        city.current.querySelectorAll<HTMLElement>(".line").forEach((el, i) => {
          const a = CUES.headline + i * 0.028;
          el.style.transform = `translateY(${(1 - span(s, a, a + 0.12)) * 150}%)`;
        });
      }
    },
  });

  useEffect(() => {
    const root = document.documentElement;
    const finish = () => {
      root.classList.add("seen");
      try {
        sessionStorage.setItem("door", "1");
      } catch {
        // Private mode: the build simply plays again.
      }
    };
    // Any sign of intent completes the build at once.
    const events = ["pointerdown", "wheel", "touchmove", "keydown", "scroll"] as const;
    events.forEach((e) => addEventListener(e, finish, { passive: true, once: true }));
    const timer = setTimeout(finish, 3600);
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !motionAllowed() || scrollY > innerHeight) return;
      wanted.current = (0.5 - e.clientX / innerWidth) * 22;
      wake();
    };
    addEventListener("pointermove", lean, { passive: true });
    return () => {
      clearTimeout(timer);
      events.forEach((e) => removeEventListener(e, finish));
      removeEventListener("pointermove", lean);
    };
  }, []);

  const enter = () => {
    const el = track.current;
    if (!el) return;
    const to = motionAllowed() ? (el.offsetHeight - innerHeight) * 0.99 : innerHeight;
    // A walk, not a jump: the film takes about four seconds for the same distance.
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(to, { duration: 4.2, easing: (t: number) => 1 - (1 - t) ** 1.6 });
    else scrollTo({ top: to, behavior: "smooth" });
  };

  return (
    <section id="hero" ref={track} className="opening" data-ground="clear-light">
      <div className="stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={words} className="rooms" aria-hidden="true">
          {LAYOUTS.flatMap((layout) =>
            ROOMS[layout].map((room, i) => (
              <div
                key={layout + room.word}
                data-l={layout}
                data-i={i}
                className={`room-word only-${layout}`}
                style={{
                  right: `${(i * 100) / ROOMS[layout].length}%`,
                  width: `${100 / ROOMS[layout].length}%`,
                }}
              >
                <span>{room.word}</span>
                <i />
              </div>
            )),
          )}
        </div>
        <div className="door-screen">
          <div ref={screen}>
            <DoorBuild />
          </div>
          <div ref={line} className="door-line">
            <p className="px-5 text-[1.0625rem] font-bold leading-relaxed text-white md:text-[1.35rem]">
              {COMPANY.name} {COMPANY.tag}
            </p>
            <button
              type="button"
              onClick={enter}
              className="mx-auto flex min-h-11 items-center gap-2 px-6 font-medium"
            >
              ادخل
              <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
                <path d="M6 0v12M1 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </div>
        <div ref={city} className="skyline" data-ground="paper" data-still="">
          <div className="sky">
            <h1>
              <span className="mask a">
                <span className="line">نبني المستقبل </span>
              </span>
              <span className="mask b">
                <span className="line">بأيادٍ خبيرة</span>
              </span>
            </h1>
            <dl className="numbers">
              {NUMBERS.map((n) => (
                <div key={n.label} className="mask">
                  <div className="line">
                    <dt>{n.short}</dt>
                    <dd>{n.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          {LAYOUTS.map((layout) => (
            <Towers key={layout} layout={layout} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Towers({ layout }: { layout: "wide" | "narrow" }) {
  const list = CITY[layout];
  const n = list.length;
  const gap = layout === "narrow" ? "6px" : "max(8px, .83cqw)";
  return (
    <div className={`only-${layout}`}>
      {list.map((b, i) => {
        const rake = `calc((${100 / n}cqw - ${gap}) * ${0.57735})`;
        const up = roofDirection(i) > 0;
        const style: CSSProperties = {
          left: `calc(${(i * 100) / n}cqw + ${gap} / 2)`,
          width: `calc(${100 / n}cqw - ${gap})`,
          height: `${b.h * 100}%`,
          clipPath: `polygon(0 ${up ? rake : "0"}, 100% ${up ? "0" : rake}, 100% 100%, 0 100%)`,
          backgroundColor: b.colour,
        };
        const id = b.photo && PHOTO_ID[b.photo];
        const index = photos.findIndex((p) => p.id === id);
        if (index < 0)
          return (
            <div key={i} className="tower tower-solid" style={style} aria-hidden="true">
              {b.photo && <img src={IMAGES[b.photo]} alt="" loading="lazy" />}
              {b.detail === "mark" && (
                <Mark className="absolute inset-x-[23%] top-[24%] w-[54%] text-white" />
              )}
            </div>
          );
        return (
          <button
            key={i}
            type="button"
            className="tower tower-photo"
            style={style}
            aria-label={`افتح الصورة: ${photos[index].alt}`}
            onClick={(e) => openViewer(photos, index, e.currentTarget)}
          >
            <img src={IMAGES[b.photo!]} alt="" loading="lazy" />
          </button>
        );
      })}
    </div>
  );
}

const LINE = { fill: "none", stroke: "#fff", vectorEffect: "non-scaling-stroke" } as const;
const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

/** Film beats 0 to 6.4, as SVG and CSS so it starts with the first paint. */
function DoorBuild() {
  const verticals = [-203.5, -66.5, 66.5, 203];
  const rakers = [
    [12, -338, -0.58],
    [-66.5, -144, -0.599],
    [-66.5, 261, -0.566],
    [66.5, 262, 0.447],
  ];
  return (
    <svg
      className="door-mark"
      viewBox="-203.5 -338 406.5 676.5"
      role="img"
      aria-label={`${COMPANY.name} ${COMPANY.tag}`}
    >
      <defs>
        <clipPath id="dm-door">
          <polygon points={points(DOOR)} />
        </clipPath>
        <clipPath id="dm-left">
          <polygon points="-204,-700 -66,-700 -66,261 -204,339" />
        </clipPath>
        <clipPath id="dm-right">
          <polygon points="66.5,-700 203.5,-700 203.5,323.2 66.5,262" />
        </clipPath>
        <clipPath id="dm-lintel">
          <rect x="-67.5" y="-500" width="300" height="600" />
        </clipPath>
        <linearGradient id="dm-spill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#F0C489" stopOpacity=".6" />
          <stop offset="1" stopColor="#F0C489" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="cam">
        <g className="shake">
          <g className="spill">
            <polygon
              className="spill-in"
              points="-66.5,262 66.5,262 210,560 -170,560"
              fill="url(#dm-spill)"
            />
          </g>
          <g clipPath="url(#dm-door)">
            {doorways(0).map((d) => (
              <polygon key={d.colour} points={points(d.shape)} fill={d.colour} />
            ))}
            <rect className="shutter" x="-90" y="-260" width="180" height="560" fill="#232153" />
          </g>
          <g className="survey" strokeWidth="1">
            {Array.from({ length: 19 }, (_, i) => i - 9).map((i) => (
              <g key={i} opacity=".09">
                <path className="ink" pathLength="1" d={`M${i * 137} -700V700`} {...LINE} />
                <path className="ink" pathLength="1" d={`M-1300 ${i * 137}H1300`} {...LINE} />
              </g>
            ))}
            <g opacity=".8">
              <path className="ink" pathLength="1" d="M0 300H2600" {...LINE} />
              <path className="ink" pathLength="1" d="M0 300H-2600" {...LINE} />
            </g>
            {verticals.map((x, i) => (
              <path
                key={x}
                className="ink"
                pathLength="1"
                opacity=".5"
                style={delay(0.3 + i * 0.07)}
                d={`M${x} 900V-900`}
                {...LINE}
              />
            ))}
            {rakers.map(([x, y, m], i) => (
              <path
                key={x + "" + y}
                className="ink"
                pathLength="1"
                opacity=".4"
                style={delay(0.7 + i * 0.1)}
                d={`M${x - 1600} ${y - 1600 * m}L${x + 1600} ${y + 1600 * m}`}
                {...LINE}
              />
            ))}
            {[...MARK_LEFT, ...MARK_RIGHT].map(([x, y], i) => (
              <circle
                key={`${x}${y}`}
                className="node"
                cx={x}
                cy={y}
                r="6"
                style={delay(0.85 + i * 0.05)}
                {...LINE}
              />
            ))}
            <g opacity=".55">
              <path
                className="ink"
                pathLength="1"
                style={delay(1.1)}
                d="M-300 -338V338M-308 -338H-292M-308 338H-292"
                {...LINE}
              />
            </g>
            <path
              className="ink"
              pathLength="1"
              style={delay(1.1)}
              d="M-129.5 -213A74 74 0 0 0 -139.4 -250"
              {...LINE}
              stroke="#E9C08A"
              strokeWidth="2"
            />
            <text
              x="-218"
              y="-226"
              textAnchor="end"
              direction="ltr"
              fill="#E9C08A"
              fontSize="22"
              fontWeight="600"
            >
              30°
            </text>
          </g>
          <g fill="#fff">
            <g clipPath="url(#dm-left)">
              <polygon
                className="pillar"
                style={delay(1.3)}
                points="-203.5,-213 -66.5,-292.4 -66.5,900 -203.5,900"
              />
            </g>
            <g clipPath="url(#dm-lintel)">
              <polygon className="lintel" points="-67.5,-292 12,-338 12,-191 -67.5,-143.4" />
            </g>
            <g clipPath="url(#dm-right)">
              <polygon
                className="pillar"
                style={delay(1.42)}
                points="66.5,-174 203,-174 203,900 66.5,900"
              />
            </g>
            <polygon className="whole" points={points(MARK_LEFT)} />
          </g>
          <g className="ring" strokeWidth="3">
            <polygon points={points(MARK_LEFT)} {...LINE} />
            <polygon points={points(MARK_RIGHT)} {...LINE} />
          </g>
        </g>
      </g>
    </svg>
  );
}
