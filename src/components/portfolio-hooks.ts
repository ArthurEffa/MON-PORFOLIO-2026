import { useRouterState, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import type { Lang } from "@/lib/portfolio";

export function useLang(): Lang {
  const s = useSearch({ strict: false });
  return s.lang === "en" ? "en" : "fr";
}
export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

// Rows that open one at a time. The row that was tapped stays under the finger while the other one closes.
export function useOpenRow(first: string | undefined) {
  const [openId, setOpenId] = useState(first);
  const toggle = (id: string, button: HTMLElement) => {
    const before = button.getBoundingClientRect().top;
    flushSync(() => setOpenId((current) => (current === id ? undefined : id)));
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: "instant" });
  };
  return { openId, toggle };
}

// The section in the middle of the screen, so that the menu can point at it.
export function useCurrentSection(ids: readonly string[]) {
  const pathname = useRouterState({ select: (state) => state.resolvedLocation?.pathname });
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    setCurrent(undefined);
    if (pathname !== "/") return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) setCurrent((id) => (isIntersecting ? target.id : id === target.id ? undefined : id));
    }, { rootMargin: "-55% 0px -45% 0px" });
    for (const id of ids) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [pathname, ids]);
  return current;
}

const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
type Entrance = { frames: Keyframe[]; duration: number; delay: number };
const rise: Entrance = { frames: [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], duration: 700, delay: 0 };
const entrances: Record<string, Entrance> = {
  image: { frames: [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], duration: 900, delay: 0 },
  bar: { frames: [{ transform: "scaleX(0)" }, { transform: "none" }], duration: 1200, delay: 250 },
};

// Blocks below the fold arrive as they are reached. They stay visible in the markup, so
// nothing is lost when scripts fail or while the page is still hydrating.
export function useReveal() {
  const pathname = useRouterState({ select: (state) => state.resolvedLocation?.pathname });
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const limit = window.innerHeight;
    const observer = new IntersectionObserver((entries) => {
      const arriving = entries.filter((entry) => entry.isIntersecting);
      for (const [index, entry] of arriving.entries()) {
        observer.unobserve(entry.target);
        const entrance = entrances[entry.target.getAttribute("data-reveal") ?? ""] ?? rise;
        entry.target.animate(entrance.frames, {
          duration: entrance.duration,
          delay: entrance.delay + Math.min(index, 5) * 70,
          easing: easeOut,
          fill: "backwards",
        });
      }
    });
    for (const block of document.querySelectorAll("[data-reveal]")) {
      if (block.getBoundingClientRect().top > limit) observer.observe(block);
    }
    return () => observer.disconnect();
  }, [pathname]);
}
