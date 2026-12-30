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

// The first child lands, everything holds still for a moment, then the second comes out from its side:
// from above, from the left or from the right, as they are laid out.
const hold = 200;
const land: Entrance = { frames: [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], duration: 350 };
function comeFrom(first: Element, second: Element): Entrance {
  const from = first.getBoundingClientRect();
  const to = second.getBoundingClientRect();
  const start = from.bottom <= to.top + 1 ? "translateY(-10px)" : `translateX(${from.left < to.left ? -12 : 12}px)`;
  return { frames: [{ opacity: 0, transform: start }, { opacity: 1, transform: "none" }], duration: 500 };
}

// What moves in a block, when each part starts, and the gap with the same part of the previous block.
type Part = { element: Element; entrance: Entrance; delay: number; gap: number };
function parts(block: Element): Part[] {
  const kind = block.getAttribute("data-reveal") ?? "";
  const [first, second] = block.children;
  if (kind === "follow" && first && second) return [{ element: first, entrance: land, delay: 0, gap: 0 }, { element: second, entrance: comeFrom(first, second), delay: land.duration + hold, gap: 30 }];
  const entrance = entrances[kind] ?? rise;
  if (kind === "each") return [...block.children].map((element, step) => ({ element, entrance, delay: 200 + step * 50, gap: 40 }));
  return [{ element: block, entrance, delay: 0, gap: 40 }];
}

// Blocks below the fold wait on their first frame and play just before they enter the screen, so a quick scroll does not land on an empty page.
// They are visible in the markup, so nothing is lost when scripts fail.
export function useReveal() {
  const pathname = useRouterState({ select: (state) => state.resolvedLocation?.pathname });
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = new Map<Element, { animation: Animation; delay: number; gap: number }[]>();
    const observer = new IntersectionObserver((entries) => {
      const arriving = entries.filter((entry) => entry.isIntersecting);
      for (const [index, { target }] of arriving.entries()) {
        observer.unobserve(target);
        for (const { animation, delay, gap } of waiting.get(target) ?? []) {
          animation.effect?.updateTiming({ delay: delay + Math.min(index, 5) * gap });
          animation.play();
        }
      }
    }, { rootMargin: "0px 0px 10% 0px" });
    const limit = window.innerHeight;
    for (const block of document.querySelectorAll("[data-reveal]")) {
      if (block.getBoundingClientRect().top <= limit) continue;
      waiting.set(block, parts(block).map(({ element, entrance, delay, gap }) => {
        const animation = element.animate(entrance.frames, { duration: entrance.duration, easing: easeSoft, fill: "backwards" });
        animation.pause();
        return { animation, delay, gap };
      }));
      observer.observe(block);
    }
    return () => {
      observer.disconnect();
      for (const { animation } of [...waiting.values()].flat()) animation.cancel();
    };
  }, [pathname]);
}
