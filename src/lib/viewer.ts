import { useSyncExternalStore } from "react";
import type { Photo } from "./photos";

export type ViewerState = { photos: Photo[]; index: number; from: DOMRect | null };
let state: ViewerState | null = null;
let opener: HTMLElement | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function openViewer(photos: Photo[], index: number, from: HTMLElement) {
  if (index < 0) return;
  opener = from;
  state = { photos, index, from: from.getBoundingClientRect() };
  emit();
}
export function closeViewer() {
  state = null;
  emit();
  opener?.focus({ preventScroll: true });
  opener = null;
}
export const useViewer = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => null,
  );
