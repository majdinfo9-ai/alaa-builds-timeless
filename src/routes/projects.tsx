import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import concrete from "virtual:photos/concrete";
import construction from "virtual:photos/construction";
import wood from "virtual:photos/wood";
import { FILTERS } from "@/components/Filter";
import { Lines } from "@/components/Lines";
import { Tile } from "@/components/Tile";
import { SITE_URL } from "@/lib/company";
import type { Photo, PhotoKind } from "@/lib/photos";

const SETS: Record<PhotoKind, Photo[]> = { construction, concrete, wood };
const STEP = 24;
type Search = { type?: PhotoKind; n?: number };

/** All photos, the three services taking turns so the page never opens on one of them only. */
function everything() {
  const sets = [wood, construction, concrete];
  const out: Photo[] = [];
  for (let i = 0; i < Math.max(...sets.map((s) => s.length)); i++)
    for (const set of sets) if (set[i]) out.push(set[i]);
  return out;
}

const TITLE = "المشاريع — آلاء البناء";
const TEXT =
  "صور من المشاريع التي أنجزناها في مختلف مدن المملكة: مقاولات عامة، أعمال الخرسانة، والخشبيات والديكور.";

export const Route = createFileRoute("/projects")({
  // The filter and the length live in the address, so they can be shared and work without JavaScript.
  validateSearch: (raw: Record<string, unknown>): Search => {
    const n = Number(raw.n);
    return {
      type: typeof raw.type === "string" && raw.type in SETS ? (raw.type as PhotoKind) : undefined,
      n: Number.isInteger(n) && n > STEP && n < 2000 ? n : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: TEXT },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: TEXT },
      { property: "og:url", content: `${SITE_URL}/projects` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/projects` }],
  }),
  component: Projects,
});

function Projects() {
  const { type, n = STEP } = Route.useSearch();
  const photos = useMemo(() => (type ? SETS[type] : everything()), [type]);

  return (
    <section className="min-h-[100svh] bg-paper">
      <div className="wrap pb-24 pt-[calc(var(--head)+2.5rem)] md:pb-36 md:pt-[calc(var(--head)+5rem)]">
        <div className="grid gap-5 md:grid-cols-12 md:items-end">
          <Lines
            as="h1"
            now
            className="display-lg md:col-span-8"
            lines={["أثرٌ نتركه", <span className="thin">على الأرض.</span>]}
          />
          <p className="max-w-md md:col-span-4">
            المشاريع التي أنجزناها في مختلف مدن المملكة، ما بين الفلل الفاخرة والمنشآت الحكومية
            والتجارية.
          </p>
        </div>
        <nav aria-label="تصفية الصور حسب الخدمة" className="filter my-8 md:my-12">
          {FILTERS.map((f) => {
            const value = f.value === "all" ? undefined : f.value;
            return (
              <Link
                key={f.value}
                to="/projects"
                search={{ type: value }}
                replace
                resetScroll={false}
                activeOptions={{ exact: true, includeSearch: true }}
                aria-current={type === value ? "page" : undefined}
                data-on={type === value}
              >
                {f.label}
              </Link>
            );
          })}
        </nav>
        <div className="archive">
          {photos.slice(0, n).map((p, i) => (
            <Tile
              key={p.key}
              photos={photos}
              index={i}
              sizes="(max-width: 720px) 48vw, 24vw"
              eager={i < 4}
            />
          ))}
        </div>
        {n < photos.length && (
          <div className="mt-10 flex justify-center md:mt-16">
            <Link
              to="/projects"
              search={{ type, n: n + STEP }}
              replace
              resetScroll={false}
              className="btn"
            >
              إظهار المزيد
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
