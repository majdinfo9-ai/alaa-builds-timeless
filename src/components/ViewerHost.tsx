import { Suspense, lazy } from "react";
import { useViewer } from "@/lib/viewer";

const Viewer = lazy(() => import("./Viewer"));

/** Loads the photo viewer the first time somebody opens a photo. */
export function ViewerHost() {
  const state = useViewer();
  if (!state) return null;
  return (
    <Suspense fallback={null}>
      <Viewer state={state} />
    </Suspense>
  );
}
