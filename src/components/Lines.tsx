import type { CSSProperties, ReactNode } from "react";
import { useSeen } from "@/scene/engine";

/** A headline whose whole lines rise out of the ground once. Never splits a word. */
export function Lines({
  as: Tag = "h2",
  lines,
  className = "",
  id,
  now,
}: {
  /** For page titles: rises with the first paint instead of waiting to be scrolled to. */
  now?: boolean;
  as?: "h1" | "h2" | "h3" | "p";
  lines: ReactNode[];
  className?: string;
  id?: string;
}) {
  const ref = useSeen<HTMLHeadingElement>();
  return (
    <Tag ref={ref} id={id} className={`${now ? "rise-now" : "rise"} ${className}`}>
      {lines.map((line, i) => (
        <span key={i} className="mask">
          <span className="line" style={{ "--i": i } as CSSProperties}>
            {line}
            {i < lines.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}
