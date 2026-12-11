import { useSyncExternalStore } from "react";

// MOBILE: true while the screen matches the media query, e.g. useMediaQuery("(max-width: 767px)")
export function useMediaQuery(query: string): boolean {
   return useSyncExternalStore(
      (onChange) => {
         const media = window.matchMedia(query);
         media.addEventListener("change", onChange);
         return () => media.removeEventListener("change", onChange);
      },
      () => window.matchMedia(query).matches,
      () => false,
   );
}
