import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { closeViewer, type ViewerState } from "@/lib/viewer";
import { motionAllowed } from "@/scene/engine";
import { EASE, SLOPE } from "@/scene/geometry";
import { Picture } from "./Picture";

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const arabic = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);

/** Opens like a door: the tile's leading edge rakes to 30 degrees and swings across the screen. */
export default function Viewer({ state }: { state: ViewerState }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(state.index);
  const [way, setWay] = useState(1);
  const startX = useRef<number | null>(null);
  const { photos } = state;
  const photo = photos[index];
  const many = photos.length > 1;

  const go = useCallback(
    (d: number) => {
      setWay(d);
      setIndex((i) => (i + d + photos.length) % photos.length);
    },
    [photos.length],
  );

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (!el.open) el.showModal();
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const r = state.from;
    if (r && motionAllowed()) {
      const W = innerWidth;
      const H = innerHeight;
      const k = Math.min(r.width * SLOPE, r.height * 0.4);
      const leaf = Math.min(W * 0.3, H * SLOPE * 0.5);
      const shape = (...p: number[][]) =>
        `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
      el.animate(
        [
          {
            clipPath: shape(
              [r.left, r.top],
              [r.right, r.top],
              [r.right, r.bottom],
              [r.left, r.bottom],
            ),
            easing: "cubic-bezier(.6,0,.4,1)",
          },
          {
            clipPath: shape(
              [r.left - leaf * 0.4, r.top - k],
              [r.right, r.top],
              [r.right, r.bottom],
              [r.left - leaf * 0.4, r.bottom + k],
            ),
            offset: 0.35,
            easing: "cubic-bezier(.76,0,.18,1)",
          },
          { clipPath: shape([0, 0], [W, 0], [W, H], [0, H]) },
        ],
        { duration: 620 },
      );
    }
    return () => {
      document.documentElement.style.overflow = "";
      window.__lenis?.start();
    };
  }, [state]);

  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label="عارض الصور"
      onClose={closeViewer}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowLeft") go(1);
        if (e.key === "ArrowRight") go(-1);
      }}
      onPointerDown={(e) => {
        startX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        const dx = e.clientX - (startX.current ?? e.clientX);
        startX.current = null;
        if (many && Math.abs(dx) > 48) go(dx > 0 ? 1 : -1);
      }}
    >
      <AnimatePresence initial={false} custom={way}>
        <motion.figure
          key={photo.key}
          className="viewer-figure"
          custom={way}
          variants={{
            enter: (d: number) =>
              motionAllowed()
                ? {
                    clipPath:
                      d > 0
                        ? "polygon(0% 0%, 0% 0%, -58% 100%, 0% 100%)"
                        : "polygon(100% 0%, 100% 0%, 100% 100%, 158% 100%)",
                  }
                : { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
            show: { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
          }}
          initial="enter"
          animate="show"
          exit={{ opacity: 1, transition: { duration: 0.45 } }}
          transition={{ duration: 0.45, ease: [...EASE.build] }}
        >
          <Picture photo={photo} sizes="100vw" eager className="viewer-photo" />
        </motion.figure>
      </AnimatePresence>
      <div className="viewer-bar">
        <p className="min-w-0 flex-1 text-base leading-relaxed" aria-live="polite">
          {photo.alt}
          {many && (
            <span className="block text-mist">
              {arabic(index + 1)} من {arabic(photos.length)}
            </span>
          )}
        </p>
        {many && (
          <>
            <button type="button" onClick={() => go(-1)}>
              السابقة
            </button>
            <button type="button" onClick={() => go(1)}>
              التالية
            </button>
          </>
        )}
        <button type="button" autoFocus onClick={() => dialog.current?.close()}>
          إغلاق
        </button>
      </div>
    </dialog>
  );
}
