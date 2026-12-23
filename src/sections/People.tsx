import { useMemo, useRef } from "react";
import { Lines } from "@/components/Lines";
import { passing, useScene } from "@/scene/engine";
import { createWords } from "@/scenes/words";

const TEAM = [
  { name: "أبو عبدالله", role: "المدير العام" },
  { name: "م. عبدالله", role: "مشرف مواقع المقاولات" },
  { name: "م. أبو صباح", role: "مدير مشاريع" },
  { name: "م. عبدالمجيد", role: "مهندس الخشبيات" },
];

/** «نبني ما يبقى», its weight moving through the rows with scroll. */
function Band() {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ missing: false });
  const draw = useMemo(() => createWords(state.current), []);
  useScene({
    track,
    canvas,
    progress: passing,
    draw,
    idle: () => state.current.missing,
    still: 0.5,
  });
  return (
    <div
      ref={track}
      data-ground="indigo"
      className="band relative h-[62svh] bg-indigo md:h-[84svh]"
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <p className="sr-only">نبني ما يبقى</p>
    </div>
  );
}

export function People() {
  return (
    <>
      <Band />
      <section id="team" className="bg-paper">
        <div className="wrap pb-20 pt-24 md:pb-32 md:pt-40">
          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            <h2 className="display-md md:col-span-7">أسماء تبني بصمت.</h2>
            <p className="max-w-md md:col-span-5">
              نُقدّم عملنا لا وجوهنا. هؤلاء الأشخاص هم الذين يُشرفون على كل تفصيلة قبل أن تصل إليك.
            </p>
          </div>
          <ul className="mt-12 md:mt-20">
            {TEAM.map((m) => (
              <li
                key={m.name}
                className="flex flex-col border-t-2 border-indigo pb-5 pt-2 md:flex-row md:items-baseline md:justify-between md:gap-10 md:pb-2"
              >
                <Lines as="h3" className="display-xl !leading-[1.45]" lines={[m.name]} />
                <p className="text-lg font-semibold text-walnut-ink md:text-2xl">{m.role}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="wrap grid gap-6 pb-28 pt-8 md:grid-cols-12 md:items-end md:pb-48 md:pt-20">
          <Lines
            className="display-lg md:col-span-7"
            lines={["ثقةٌ تُبنى", <span className="thin">مع كل مشروع.</span>]}
          />
          <p className="max-w-lg md:col-span-5">
            نتعامل مع كل عميل باعتباره شريكاً طويل الأمد. كل مشروع نُنجزه هو تعهّد مكتوب بين ما
            وعدنا به وما سلّمناه فعلاً.
          </p>
        </div>
      </section>
    </>
  );
}
