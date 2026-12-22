import { useMemo, useRef } from "react";
import { Lines } from "@/components/Lines";
import { ORDINALS, STAGES } from "@/content/services";
import { motionAllowed, pinned, useScene } from "@/scene/engine";
import { linear, span } from "@/scene/math";
import { DUSK, STAGE_AT, createSite } from "@/scenes/site";

export function Stages() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const draw = useMemo(() => createSite(), []);

  useScene({
    track,
    canvas,
    progress: pinned,
    draw,
    still: 1,
    sync: (p) => {
      const el = track.current;
      if (!el) return;
      if (!motionAllowed()) {
        el.dataset.ground = "indigo";
        return;
      }
      const night = span(p, DUSK[0], DUSK[1], linear) > 0.45;
      el.dataset.ground = night ? "clear-light" : "clear";
      let now = 0;
      STAGE_AT.forEach((at, i) => {
        if (p >= at) now = i;
      });
      [...(list.current?.children ?? [])].forEach((li, i) => {
        const at = i < now ? "past" : i > now ? "next" : "now";
        if ((li as HTMLElement).dataset.at !== at) (li as HTMLElement).dataset.at = at;
      });
    },
  });

  return (
    <section ref={track} className="stages" data-ground="clear">
      <div className="stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="stages-text">
          <Lines
            className="text-[1.35rem] font-extrabold leading-relaxed md:text-[2.1rem]"
            lines={["أربع مراحل. لا اختصارات."]}
          />
          <ol ref={list}>
            {STAGES.map((s, i) => (
              <li key={s.t} data-at={i ? "next" : "now"}>
                <h3>
                  <span className="mask">
                    <span className="line">
                      <span className="thin">{ORDINALS[i]}</span> {s.t}
                    </span>
                  </span>
                </h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
