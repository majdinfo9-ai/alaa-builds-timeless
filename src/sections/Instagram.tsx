import { useMemo, useRef, type CSSProperties } from "react";
import photos from "virtual:photos/home";
import { Mark } from "@/components/Brand";
import { Picture } from "@/components/Picture";
import { NUMBERS } from "@/lib/company";
import { SOCIAL } from "@/lib/social";
import { useScene } from "@/scene/engine";
import { INSTA_MS, LANDED, createInsta, type Target } from "@/scenes/insta";

const GRID = [
  "wood/46.jpg",
  "wood/N14.JPG",
  "concrete/21.jpg",
  "wood/91.jpg",
  "construction/75.JPG",
  "wood/18.jpg",
  "concrete/13.jpg",
  "wood/53.jpg",
  "wood/N8.JPG",
];

export function Instagram() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const avatar = useRef<HTMLDivElement>(null);
  const target = useRef<Target>({ x: 0, y: 0, r: 40 });
  const draw = useMemo(() => createInsta(target.current), []);
  const grid = GRID.map((id) => photos.find((p) => p.id === id)).filter((p) => !!p);

  useScene({
    track,
    canvas,
    progress: () => 0,
    draw: (x, view, p, time) => {
      const a = avatar.current?.getBoundingClientRect();
      const s = track.current?.getBoundingClientRect();
      if (a && s) {
        target.current.x = a.left - s.left + a.width / 2;
        target.current.y = a.top - s.top + a.height / 2;
        target.current.r = a.width / 2;
      }
      draw(x, view, p, time);
      const el = track.current;
      if (el && time > 2300) el.dataset.open = "";
      if (el && time >= LANDED) el.dataset.landed = "";
    },
    plays: INSTA_MS,
  });

  return (
    <section ref={track} className="insta" data-ground="white" aria-label="إنستجرام">
      <div className="insta-card">
        <h2 dir="ltr" className="ig text-center text-[1.35rem] font-extrabold" style={step(0)}>
          alaaelbenna
        </h2>
        <div className="mt-5 flex items-center gap-6">
          <div className="insta-ring">
            <div ref={avatar} className="insta-avatar">
              <Mark className="h-[56%] w-auto" />
            </div>
          </div>
          <dl className="grid flex-1 grid-cols-3 text-center">
            {NUMBERS.map((n, i) => (
              <div key={n.label} className="ig flex flex-col-reverse" style={step(1 + i)}>
                <dt className="text-[0.9375rem] leading-relaxed">{n.short}</dt>
                <dd className="text-[1.2rem] font-extrabold leading-normal md:text-[1.45rem]">
                  {n.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-5 leading-[1.75]">
          <p className="ig font-extrabold" style={step(3)}>
            آلاء البناء للمقاولات العامة والنجارة
          </p>
          <p className="ig" style={step(4)}>
            مقاولات · هندسة · تصميم
          </p>
          <p className="ig" style={step(5)}>
            الرياض · السعودية
          </p>
        </div>
        <a
          href={SOCIAL.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="ig insta-follow"
          style={step(6)}
          aria-label="متابعة alaaelbenna على إنستجرام"
        >
          متابعة
        </a>
        <a
          href={SOCIAL.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="insta-grid"
          tabIndex={-1}
          aria-hidden="true"
        >
          {grid.map((p, i) => (
            <span key={p.key} className="ig-tile" style={step(7 + i * 0.8)}>
              <Picture photo={p} sizes="(max-width: 520px) 31vw, 11rem" alt="" />
            </span>
          ))}
        </a>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </section>
  );
}

const step = (i: number) => ({ "--i": i }) as CSSProperties;
