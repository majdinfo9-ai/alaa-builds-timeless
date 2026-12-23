import { Link } from "@tanstack/react-router";
import { useMemo, useRef } from "react";
import k14 from "@/assets/scene/k14.webp";
import k20 from "@/assets/scene/k20.webp";
import k21 from "@/assets/scene/k21.webp";
import k9 from "@/assets/scene/k9.webp";
import w15 from "@/assets/scene/w15.webp";
import w18 from "@/assets/scene/w18.webp";
import w46 from "@/assets/scene/w46.webp";
import w53 from "@/assets/scene/w53.webp";
import { Lines } from "@/components/Lines";
import { Forward } from "@/components/icons";
import { SERVICES, type Service } from "@/content/services";
import { motionAllowed, pinned, useScene } from "@/scene/engine";
import { span } from "@/scene/math";
import { createCrafts, type CraftPhoto } from "@/scenes/crafts";

const IMAGES: Record<CraftPhoto, string> = { k21, k14, k9, k20, w46, w15, w53, w18 };
const [construction, concrete, woodworks] = SERVICES;

export function Crafts() {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<Partial<Record<CraftPhoto, ImageBitmap | HTMLImageElement>>>({});
  const draw = useMemo(() => createCrafts(images.current), []);

  useScene({
    track,
    canvas,
    progress: pinned,
    draw,
    images: (narrow) => (narrow ? { k21, k9, w46, w15 } : IMAGES),
    onImage: (name, im) => {
      images.current[name as CraftPhoto] = im;
    },
    still: 0.42,
    sync: (p) => {
      if (!motionAllowed()) return;
      track.current?.querySelectorAll<HTMLElement>(".craft").forEach((el, i) => {
        const o = span(p, 0.3 + i * 0.03, 0.46 + i * 0.03);
        el.style.transform = `translateY(${((1 - o) * 60).toFixed(1)}px)`;
        el.style.opacity = String(Math.min(1, o * 1.4));
        el.style.visibility = o > 0 ? "visible" : "hidden";
      });
    },
  });

  return (
    <section id="services" className="bg-paper">
      <div className="wrap grid gap-6 pb-16 pt-24 md:grid-cols-12 md:items-end md:pb-24 md:pt-40">
        <Lines
          className="display-lg md:col-span-8"
          lines={["ثلاث ممارسات", <span className="thin">تحت مظلة واحدة.</span>]}
        />
        <p className="max-w-md md:col-span-4">
          كل ممارسة تُقاد بفريق مستقل يجمع الهندسة والتصميم والتنفيذ في نسيجٍ واحد.
        </p>
      </div>
      <div ref={track} className="crafts" data-ground="clear">
        <div className="stage">
          <canvas ref={canvas} aria-hidden="true" />
          <div className="craft craft-left">
            <Craft service={construction} />
            <Craft service={concrete} />
          </div>
          <div className="craft craft-right">
            <Craft service={woodworks} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Craft({ service }: { service: Service }) {
  return (
    <Link to="/services/$slug" params={{ slug: service.slug }} className="craft-link group">
      <h3>{service.title}</h3>
      <p>{service.short}</p>
      <span className="craft-more">
        تعرّف أكثر
        <Forward className="transition-transform duration-300 ease-flip group-hover:-translate-x-2" />
      </span>
    </Link>
  );
}
