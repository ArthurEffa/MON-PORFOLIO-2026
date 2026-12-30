import { useRouterState, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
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

// Gentle start, gentle end: the same curve as --ease-soft in motion.css.
const easeSoft = "cubic-bezier(0.37, 0, 0.63, 1)";
type Entrance = { frames: Keyframe[]; duration: number };
const rise: Entrance = { frames: [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], duration: 800 };
const entrances: Record<string, Entrance> = {
  image: { frames: [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], duration: 1000 },
  fade: { frames: [{ opacity: 0 }, { opacity: 1 }], duration: 800 },
  // The children land one after the other, once the text beside them has started.
  each: { frames: [{ opacity: 0, transform: "translateY(10px) scale(0.9)" }, { opacity: 1, transform: "none" }], duration: 450 },
};

// Blocks below the fold wait on their first frame and play just before they enter the screen, so a quick scroll does not land on an empty page.
// They are visible in the markup, so nothing is lost when scripts fail.
export function useReveal() {
  const pathname = useRouterState({ select: (state) => state.resolvedLocation?.pathname });
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = new Map<Element, Animation[]>();
    const observer = new IntersectionObserver((entries) => {
      const arriving = entries.filter((entry) => entry.isIntersecting);
      for (const [index, { target }] of arriving.entries()) {
        observer.unobserve(target);
        const animations = waiting.get(target) ?? [];
        const lead = Math.min(index, 5) * 40 + (animations.length > 1 ? 200 : 0);
        for (const [step, animation] of animations.entries()) {
          animation.effect?.updateTiming({ delay: lead + step * 50 });
          animation.play();
        }
      }
    }, { rootMargin: "0px 0px 10% 0px" });
    const limit = window.innerHeight;
    for (const block of document.querySelectorAll("[data-reveal]")) {
      if (block.getBoundingClientRect().top <= limit) continue;
      const kind = block.getAttribute("data-reveal") ?? "";
      const { frames, duration } = entrances[kind] ?? rise;
      waiting.set(block, (kind === "each" ? [...block.children] : [block]).map((element) => {
        const animation = element.animate(frames, { duration, easing: easeSoft, fill: "backwards" });
        animation.pause();
        return animation;
      }));
      observer.observe(block);
    }
    return () => {
      observer.disconnect();
      for (const animation of [...waiting.values()].flat()) animation.cancel();
    };
  }, [pathname]);
}
