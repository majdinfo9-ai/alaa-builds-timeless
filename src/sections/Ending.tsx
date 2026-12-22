import { useMemo, useRef, useState, type FormEvent } from "react";
import { Lines } from "@/components/Lines";
import { WhatsApp } from "@/components/icons";
import { SERVICES } from "@/content/services";
import { CONTACT, HELLO, waLink } from "@/lib/company";
import { motionAllowed, useScene } from "@/scene/engine";
import { clamp } from "@/scene/math";
import { createEnding, endingDoor, openAt } from "@/scenes/ending";

export function Ending() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pool = useRef<HTMLDivElement>(null);
  const draw = useMemo(() => createEnding(), []);

  useScene({
    track,
    canvas,
    progress: (el) => {
      // Opens while the door travels up the screen; fully open before the form is needed.
      const top = el.getBoundingClientRect().top;
      return clamp((innerHeight * 0.5 - top) / (innerHeight * 0.62));
    },
    draw,
    sync: (p, view) => {
      const el = pool.current;
      if (!el) return;
      const d = endingDoor(view);
      el.style.setProperty("--door", `${(133 * d.s + 2 * 76 * 1.732 * d.s).toFixed(1)}px`);
      el.style.setProperty("--open", (motionAllowed() ? openAt(p) : 1).toFixed(4));
    },
  });

  return (
    <section ref={track} className="ending" data-ground="indigo">
      <div className="ending-door">
        <canvas ref={canvas} aria-hidden="true" />
        <Lines
          className="ending-title"
          lines={["جاهزون", <span className="thin">لبناء مشروعكم؟</span>]}
        />
      </div>
      <div ref={pool} id="contact" className="pool">
        <Brief />
      </div>
    </section>
  );
}

function Brief() {
  const [kind, setKind] = useState("");

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const city = String(data.get("city") ?? "").trim();
    const note = String(data.get("text") ?? "").trim();
    const message = [
      HELLO,
      kind && `نوع العمل: ${kind}`,
      city && `المدينة: ${city}`,
      note && `نبذة عن المشروع: ${note}`,
    ]
      .filter(Boolean)
      .join("\n");
    const url = waLink(CONTACT.phoneRaw, message);
    const tab = window.open(url, "_blank");
    if (tab) tab.opener = null;
    else window.location.href = url;
  };

  return (
    // Without JavaScript the form still opens WhatsApp with the note.
    <form
      onSubmit={send}
      action={waLink(CONTACT.phoneRaw)}
      method="get"
      target="_blank"
      className="brief"
    >
      <p className="text-[1.15rem] font-semibold leading-[1.85] md:text-[1.35rem]">
        شاركنا فكرتك في أسطر قليلة، وسيرد عليك أحد مديري المشاريع خلال يوم عمل.
      </p>
      <fieldset className="mt-7">
        <legend className="font-extrabold">نوع العمل</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {SERVICES.map((s) => (
            <label key={s.slug} className="choice">
              <input
                type="radio"
                name="kind"
                value={s.title}
                checked={kind === s.title}
                onChange={() => setKind(s.title)}
              />
              <span>{s.title}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6">
        <label htmlFor="brief-city" className="font-extrabold">
          المدينة
        </label>
        <input
          id="brief-city"
          name="city"
          type="text"
          autoComplete="address-level2"
          className="field"
        />
      </div>
      <div className="mt-6">
        <label htmlFor="brief-note" className="font-extrabold">
          نبذة قصيرة
        </label>
        <textarea id="brief-note" name="text" rows={3} className="field" />
      </div>
      <button type="submit" className="btn mt-7 w-full sm:w-auto">
        <WhatsApp />
        أرسل عبر واتساب
      </button>
      <p className="mt-6">
        أو اتصل بنا:{" "}
        <a
          href={`tel:+${CONTACT.phoneRaw}`}
          dir="ltr"
          className="inline-block min-h-11 content-center font-bold underline underline-offset-[.4em]"
        >
          {CONTACT.phone}
        </a>
      </p>
    </form>
  );
}
