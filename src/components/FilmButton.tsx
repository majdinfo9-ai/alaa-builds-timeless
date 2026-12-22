import { useEffect, useRef, useState } from "react";

/** The full brand film, with sound. Nothing is downloaded until it is asked for. */
export function FilmButton({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden="true">
          <path d="M0 0l14 8-14 8z" />
        </svg>
        شاهد الفيلم
      </button>
      {open && (
        <dialog
          ref={dialog}
          className="viewer"
          aria-label="فيلم آلاء البناء"
          onClose={() => setOpen(false)}
        >
          <div className="grid h-full grid-rows-[1fr_auto]">
            {/* The film has music and on-screen words, no speech. */}
            <video
              src="/film.mp4"
              controls
              autoPlay
              playsInline
              className="h-full max-h-[calc(100dvh-5.5rem)] w-full object-contain"
            />
            <div className="viewer-bar relative justify-end">
              <button type="button" onClick={() => dialog.current?.close()}>
                إغلاق
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
