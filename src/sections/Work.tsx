import { Link } from "@tanstack/react-router";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import photos from "virtual:photos/home";
import { Filter, type FilterValue } from "@/components/Filter";
import { Lines } from "@/components/Lines";
import { Tile } from "@/components/Tile";
import { Forward } from "@/components/icons";
import { entering, motionAllowed, useScene } from "@/scene/engine";
import { bezier } from "@/scene/math";

const straighten = bezier(0.3, 0, 0.2, 1);

export function Work() {
  const wall = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<FilterValue>("all");
  const shown = useMemo(
    () => (filter === "all" ? photos : photos.filter((p) => p.kind === filter)).slice(0, 12),
    [filter],
  );

  useScene({
    track: wall,
    progress: entering(0.12),
    sync: (p) => {
      if (motionAllowed()) wall.current?.style.setProperty("--p", straighten(p).toFixed(4));
    },
  });

  return (
    <section id="projects" data-ground="indigo" className="work">
      <div className="wrap relative z-10 pb-10 pt-16 md:pb-14 md:pt-28">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <Lines
            className="display-lg md:col-span-8"
            lines={["أثرٌ نتركه", <span className="thin">على الأرض.</span>]}
          />
          <p className="max-w-md text-mist md:col-span-4">
            عيّنة من المشاريع التي أنجزناها في مختلف مدن المملكة، ما بين الفلل الفاخرة والمنشآت
            الحكومية والتجارية.
          </p>
        </div>
        <div className="mt-8 md:mt-12">
          <Filter value={filter} onChange={setFilter} />
        </div>
      </div>
      <div ref={wall} className="wall-of-work">
        <div className="wrap work-grid">
          {shown.map((p, i) => (
            <Tile
              key={filter + p.key}
              photos={shown}
              index={i}
              sizes="(max-width: 720px) 45vw, 22vw"
              style={{ "--n": i } as CSSProperties}
            />
          ))}
        </div>
      </div>
      <div className="wrap relative z-10 flex justify-center pb-24 pt-10 md:pb-36 md:pt-16">
        <Link to="/projects" className="btn btn-light">
          كل المشاريع
          <Forward />
        </Link>
      </div>
    </section>
  );
}
