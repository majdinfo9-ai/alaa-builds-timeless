import { MARK_LEFT, MARK_RIGHT, type Pt } from "@/scene/geometry";
import { NAME_PATHS, TAG_PATH } from "@/scene/wordmark";

export const points = (pts: readonly Pt[]) => pts.map((p) => p.join(",")).join(" ");

export function Mark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="-203.5 -338 406.5 676.5"
      fill="currentColor"
      className={className}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <polygon points={points(MARK_LEFT)} />
      <polygon points={points(MARK_RIGHT)} />
    </svg>
  );
}

/** Horizontal logo. The tagline is dropped at header size, where it would be unreadable. */
export function Lockup({ className, tag = true }: { className?: string; tag?: boolean }) {
  return (
    <svg
      viewBox={tag ? "480 700 664 194" : "484 700 660 194"}
      fill="currentColor"
      className={className}
      role="img"
      aria-label={tag ? "آلاء البناء للمقاولات العامة والنجارة" : "آلاء البناء"}
    >
      <g transform={tag ? undefined : "translate(0 34)"}>
        {NAME_PATHS.map((d) => (
          <path key={d.slice(0, 24)} d={d} />
        ))}
      </g>
      {tag && <path d={TAG_PATH} />}
      <g transform="translate(1087 797) scale(.2757)">
        <polygon points={points(MARK_LEFT)} />
        <polygon points={points(MARK_RIGHT)} />
      </g>
    </svg>
  );
}
