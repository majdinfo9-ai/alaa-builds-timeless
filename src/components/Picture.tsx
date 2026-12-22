import { photoAt, photoSet, type Photo } from "@/lib/photos";

type Props = {
  photo: Photo;
  sizes: string;
  className?: string;
  eager?: boolean;
  /** Leave empty when a neighbouring label already describes the photo. */
  alt?: string;
};

export function Picture({ photo, sizes, className, eager, alt = photo.alt }: Props) {
  return (
    <picture className="contents">
      {photo.ws.length > 0 && (
        <>
          <source type="image/avif" srcSet={photoSet(photo, "avif")} sizes={sizes} />
          <source type="image/webp" srcSet={photoSet(photo, "webp")} sizes={sizes} />
        </>
      )}
      <img
        src={photoAt(photo, 560)}
        alt={alt}
        width={photo.w}
        height={photo.h}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        draggable={false}
        className={className}
        style={{ backgroundColor: photo.c }}
      />
    </picture>
  );
}
