import { useEffect } from "react";
import { motionAllowed, onFrame, wake } from "@/scene/engine";

/** Softens wheel steps on desktop only. Touch, keyboard and speed stay native. */
export function SmoothScroll() {
  useEffect(() => {
    if (!motionAllowed() || !matchMedia("(pointer: fine)").matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    import("lenis").then(({ default: Lenis }) => {
      if (gone) return;
      const lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1, smoothWheel: true });
      window.__lenis = lenis;
      const off = lenis.on("virtual-scroll", wake);
      const leave = onFrame((now) => {
        lenis.raf(now);
        return lenis.isScrolling === "smooth";
      });
      stop = () => {
        off();
        leave();
        lenis.destroy();
        window.__lenis = undefined;
      };
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return null;
}
