import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useRef, useState, type CSSProperties } from "react";
import concretePhotos from "virtual:photos/concrete";
import constructionPhotos from "virtual:photos/construction";
import woodPhotos from "virtual:photos/wood";
import { ClosedDoor } from "@/components/ClosedDoor";
import { Lines } from "@/components/Lines";
import { Picture } from "@/components/Picture";
import { Tile } from "@/components/Tile";
import { Forward, WhatsApp } from "@/components/icons";
import { ORDINALS, SERVICES, STAGES, type ServiceSlug } from "@/content/services";
import { CONTACT, SITE_URL, waLink } from "@/lib/company";
import type { Photo } from "@/lib/photos";
import { motionAllowed, useScene } from "@/scene/engine";
import { MARK_LEFT, MARK_RIGHT, type Pt } from "@/scene/geometry";
import { clamp } from "@/scene/math";
import { Engraving, Surface, type WallName } from "@/sections/Materials";

const PAGES: Record<
  ServiceSlug,
  { photos: Photo[]; window: string; wall: WallName; half: "left" | "right" }
> = {
  construction: {
    photos: constructionPhotos,
    window: "construction/75.JPG",
    wall: "steel",
    half: "left",
  },
  concrete: { photos: concretePhotos, window: "concrete/21.jpg", wall: "concrete", half: "left" },
  woodworks: { photos: woodPhotos, window: "wood/25.jpg", wall: "walnut", half: "right" },
};
const STEP = 10;

export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    const service = SERVICES.find((s) => s.slug === params.slug);
    if (!service) throw notFound();
    return { service };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [
          { title: "الخدمة غير موجودة — آلاء البناء" },
          { name: "robots", content: "noindex" },
        ],
      };
    const { title, short, slug } = loaderData.service;
    const url = `${SITE_URL}/services/${slug}`;
    return {
      meta: [
        { title: `${title} — آلاء البناء` },
        { name: "description", content: short },
        { property: "og:title", content: `${title} — آلاء البناء` },
        { property: "og:description", content: short },
        { property: "og:url", content: url },
        { property: "og:image", content: `${SITE_URL}/og/${slug}.jpg` },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: ServicePage,
  notFoundComponent: () => (
    <ClosedDoor title="الخدمة غير موجودة" text="تجد كل خدماتنا في الصفحة الرئيسية." />
  ),
});

// The logo sits in a 430 by 700 box, the same one the engraving is drawn in.
const cut = (pts: readonly Pt[]) =>
  `polygon(${pts.map(([x, y]) => `${(((x + 215) / 430) * 100).toFixed(2)}% ${(((y + 350) / 700) * 100).toFixed(2)}%`).join(",")})`;

function Hero({ slug, title, short }: { slug: ServiceSlug; title: string; short: string }) {
  const track = useRef<HTMLElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const { photos, window: id, wall, half } = PAGES[slug];
  const photo = photos.find((p) => p.id === id) ?? photos[0];
  const left = half === "left";

  // The opening grows as the visitor walks past it.
  useScene({
    track,
    progress: (el) => clamp(-el.getBoundingClientRect().top / innerHeight),
    sync: (p) => {
      if (motionAllowed()) mark.current?.style.setProperty("--p", p.toFixed(4));
    },
  });

  return (
    <section
      ref={track}
      className={`service-hero ${wall === "concrete" ? "" : "dark"}`}
      data-ground={wall === "concrete" ? "clear" : "clear-light"}
      data-rest=""
    >
      <Surface wall={wall} eager />
      <div
        ref={mark}
        className="service-mark"
        style={{ transformOrigin: left ? "28% 55%" : "81% 60%" }}
        aria-hidden="true"
      >
        <Engraving id={slug} wall={wall} />
        <div className="service-window" style={{ clipPath: cut(left ? MARK_LEFT : MARK_RIGHT) }}>
          <div
            style={
              left
                ? ({ position: "absolute", inset: "0 46% 0 2%" } as CSSProperties)
                : ({ position: "absolute", inset: "24% 2% 3% 65%" } as CSSProperties)
            }
          >
            <Picture
              photo={photo}
              sizes="(max-width: 720px) 60vw, 40vw"
              eager
              alt=""
              className="w-full"
            />
          </div>
        </div>
      </div>
      <div className="service-title">
        <Lines as="h1" now lines={[title]} />
        <p className="max-w-[26rem] text-[1.125rem] font-semibold leading-[1.85] md:text-[1.35rem]">
          {short}
        </p>
      </div>
    </section>
  );
}

function ServicePage() {
  const { service } = Route.useLoaderData();
  return <Service key={service.slug} slug={service.slug} />;
}

function Service({ slug }: { slug: ServiceSlug }) {
  const service = SERVICES.find((s) => s.slug === slug)!;
  const { photos } = PAGES[slug];
  const [count, setCount] = useState(STEP);
  const others = SERVICES.filter((s) => s.slug !== slug);
  const write = waLink(
    CONTACT.phoneRaw,
    `السلام عليكم، أرغب في بدء مشروع مع آلاء البناء.\nنوع العمل: ${service.title}`,
  );

  return (
    <>
      <Hero slug={slug} title={service.title} short={service.short} />

      <section className="bg-paper">
        <div className="wrap grid gap-8 py-20 md:grid-cols-12 md:py-36">
          <Lines
            className="display-lg md:col-span-6"
            lines={["جودةٌ تُقاس", <span className="thin">بالتفاصيل.</span>]}
          />
          <div className="max-w-xl space-y-5 md:col-span-5 md:col-start-8 md:pt-4">
            <p>
              نتعامل مع كل عنصر باعتباره جزءاً من كلٍّ أكبر. من اختيار المواد إلى تنفيذ أدق
              التفاصيل، نلتزم بمعايير مهنية صارمة لضمان جودة نهائية تليق باسم آلاء البناء.
            </p>
            <p>
              نعمل بشفافية كاملة مع العميل عبر تقارير دورية، ونقاط تسليم واضحة، وإدارة ميدانية دقيقة
              تحترم الجدول الزمني.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white" data-ground="white">
        <div className="wrap py-16 md:py-28">
          <h2 className="display-md mb-8 md:mb-14">صور من داخل التنفيذ.</h2>
          <div className="gallery">
            {photos.slice(0, count).map((p, i) => (
              <Tile
                key={p.key}
                photos={photos}
                index={i}
                sizes={
                  i % 5 === 4
                    ? "(max-width: 720px) 50vw, 100vw"
                    : i % 5 === 0 || i % 5 === 3
                      ? "(max-width: 720px) 100vw, 60vw"
                      : "(max-width: 720px) 50vw, 36vw"
                }
              />
            ))}
          </div>
          {count < photos.length && (
            <div className="mt-10 flex justify-center md:mt-16">
              <button type="button" className="btn" onClick={() => setCount((c) => c + STEP)}>
                إظهار المزيد
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="bg-paper">
        <div className="wrap py-20 md:py-32">
          <Lines
            className="display-md mb-10 md:mb-16"
            lines={["أربع مراحل.", <span className="thin">لا اختصارات.</span>]}
          />
          <ol className="stage-list">
            {STAGES.map((s, i) => (
              <li key={s.t}>
                <h3 className="text-[2.2rem] font-extrabold leading-[1.5] md:text-[3.2rem]">
                  <span className="thin">{ORDINALS[i]}</span> {s.t}
                </h3>
                <p className="max-w-md">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-indigo text-white" data-ground="indigo">
        <div className="wrap py-20 md:py-32">
          <Lines
            className="display-lg"
            lines={["لنبدأ", <span className="thin">بمشروعك التالي.</span>]}
          />
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href={write} target="_blank" rel="noopener noreferrer" className="btn btn-light">
              <WhatsApp />
              تواصل معنا
            </a>
            <Link to="/" hash="services" className="btn btn-line">
              كل الخدمات
            </Link>
          </div>
          <nav aria-label="خدمات أخرى" className="mt-16 md:mt-24">
            {others.map((s) => (
              <Link
                key={s.slug}
                to="/services/$slug"
                params={{ slug: s.slug }}
                className="flex min-h-16 items-center justify-between gap-6 border-t-2 border-white/30 py-4 text-[1.5rem] font-bold leading-normal hover:border-white md:text-[2.1rem]"
              >
                {s.title}
                <Forward />
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}
