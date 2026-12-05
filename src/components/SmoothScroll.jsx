import { useEffect, useRef } from "react";
import { LenisContext } from "../context/LenisContext";

/**
 * Native hardware-compositor scroll controller.
 * Avoids main-thread wheel hijacking so desktop trackpads, mice, and mobile touch
 * scroll at native display refresh rates (120Hz / 60Hz) without JS frame drops,
 * while preserving the scrollTo / stop / start API consumed across the app.
 */
export default function SmoothScroll({ children }) {
  const scrollControllerRef = useRef(null);

  useEffect(() => {
    const controller = {
      scrollTo(target, options = {}) {
        const { immediate = false, offset = 0 } = options;
        const prefersReduced =
          typeof window !== "undefined" &&
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        const behavior = immediate || prefersReduced ? "auto" : "smooth";

        if (typeof target === "number") {
          window.scrollTo({ top: Math.max(0, target + offset), left: 0, behavior });
          return;
        }

        if (typeof target === "string") {
          const el = document.querySelector(target);
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY + offset;
            window.scrollTo({ top: Math.max(0, top), left: 0, behavior });
          }
          return;
        }

        if (target && typeof target.getBoundingClientRect === "function") {
          const top = target.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top: Math.max(0, top), left: 0, behavior });
        }
      },
      stop() {
        document.documentElement.style.overflow = "hidden";
      },
      start() {
        document.documentElement.style.overflow = "";
      },
    };

    scrollControllerRef.current = controller;

    return () => {
      document.documentElement.style.overflow = "";
      scrollControllerRef.current = null;
    };
  }, []);

  return (
    <LenisContext.Provider value={scrollControllerRef}>
      {children}
    </LenisContext.Provider>
  );
}
