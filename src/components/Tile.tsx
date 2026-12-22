import type { CSSProperties } from "react";
import type { Photo } from "@/lib/photos";
import { openViewer } from "@/lib/viewer";
import { Picture } from "./Picture";

export function Tile({
  photos,
  index,
  sizes,
  className = "",
  style,
  eager,
}: {
  eager?: boolean;
  photos: Photo[];
  index: number;
  sizes: string;
  className?: string;
  style?: CSSProperties;
}) {
  const photo = photos[index];
  return (
    <button
      type="button"
      className={`tile ${className}`}
      style={style}
      aria-label={`افتح الصورة: ${photo.alt}`}
      onClick={(e) => openViewer(photos, index, e.currentTarget)}
    >
      <Picture photo={photo} sizes={sizes} eager={eager} alt="" />
    </button>
  );
}
