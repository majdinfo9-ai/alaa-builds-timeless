import { Link } from "@tanstack/react-router";

/** 404 and errors: a closed door, a line of light, and a way back. */
export function ClosedDoor({
  title,
  text,
  onRetry,
}: {
  title: string;
  text: string;
  onRetry?: () => void;
}) {
  return (
    <section
      data-ground="indigo"
      className="grid min-h-[100svh] place-items-center bg-indigo px-5 pb-16 pt-24 text-center text-white"
    >
      <div>
        <svg viewBox="-76 -184 152 470" className="mx-auto h-[34svh] w-auto" aria-hidden="true">
          <rect x="-66.5" y="-174" width="133" height="436" fill="#2B2960" />
          <path
            d="M66.5 262H-66.5V-174H66.5"
            fill="none"
            stroke="#FFE7C4"
            strokeWidth="3"
            className="seam"
            pathLength="1"
          />
          <circle cx="-48" cy="60" r="5.5" fill="#E9C08A" />
        </svg>
        <h1 className="display-md mt-8">{title}</h1>
        <p className="mt-2 text-mist">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn btn-light">
              حاول مجدداً
            </button>
          )}
          <Link to="/" className={onRetry ? "btn btn-line" : "btn btn-light"}>
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    </section>
  );
}
