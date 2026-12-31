import { useSuspenseQuery } from "@tanstack/react-query";
import { useRouterState, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/portfolio";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { siteText, type TextKey } from "@/lib/site-texts";

export function useLang(): Lang {
  const s = useSearch({ strict: false });
  return s.lang === "en" ? "en" : "fr";
}
// The fixed texts of the site, as saved in the administration.
export function useTexts() {
  const l = useLang();
  const { data } = useSuspenseQuery(portfolioQueryOptions());
  return (key: TextKey) => siteText(data.settings.texts, key, l);
}
export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

// The scroll that follows a click within the page is smooth; any other is immediate.
let gliding: ReturnType<typeof setTimeout> | undefined;
export function glide() {
  clearTimeout(gliding);
  document.documentElement.dataset["glide"] = "";
  gliding = setTimeout(() => { delete document.documentElement.dataset["glide"]; }, 1000);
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
};

// A project: its capture is uncovered, everything holds still for a moment, then the name comes out from under it
// and the logos land one after the other.
const uncover: Entrance = { frames: [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], duration: 700 };
const drop: Entrance = { frames: [{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "none" }], duration: 350 };

// A job: the first child lands, everything holds still for a moment, then the second comes out from its side:
// from above, from the left or from the right, as they are laid out.
const hold = 200;
const land: Entrance = { frames: [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], duration: 350 };
function comeFrom(first: Element, second: Element): Entrance {
  const from = first.getBoundingClientRect();
  const to = second.getBoundingClientRect();
  const start = from.bottom <= to.top + 1 ? "translateY(-10px)" : `translateX(${from.left < to.left ? -12 : 12}px)`;
  return { frames: [{ opacity: 0, transform: start }, { opacity: 1, transform: "none" }], duration: 500 };
}

// A skill: its line is drawn from the left, everything holds still for a moment, then the words appear in place.
const draw: Entrance = { frames: [{ transform: "scaleX(0)" }, { transform: "none" }], duration: 450 };
const show: Entrance = { frames: [{ opacity: 0 }, { opacity: 1 }], duration: 500 };

// What moves in a block, when each part starts, and the gap with the same part of the previous block.
type Part = { element: Element; entrance: Entrance; delay: number; gap: number; pseudo?: string };
function parts(block: Element): Part[] {
  const kind = block.getAttribute("data-reveal") ?? "";
  const [first, second] = block.children;
  if (kind === "follow" && first && second) return [{ element: first, entrance: land, delay: 0, gap: 0 }, { element: second, entrance: comeFrom(first, second), delay: land.duration + hold, gap: 30 }];
  if (kind === "caption" && first && second) return [{ element: first, entrance: uncover, delay: 0, gap: 40 }, { element: second, entrance: comeFrom(first, second), delay: uncover.duration + hold, gap: 40 }];
  if (kind === "line") {
    const words = [...block.children].map((element) => ({ element, entrance: show, delay: draw.duration + hold, gap: 40 }));
    return [{ element: block, entrance: draw, delay: 0, gap: 15, pseudo: "::before" }, ...words];
  }
  const [photo, controls] = first?.children ?? [];
  if (kind === "photos" && photo && controls && second) {
    // A training: as a project, its photo first, then the words come out from under it, with the lines of the slideshow.
    const next = uncover.duration + hold;
    return [{ element: photo, entrance: uncover, delay: 0, gap: 40 }, { element: controls, entrance: show, delay: next, gap: 40 }, { element: second, entrance: comeFrom(photo, second), delay: next, gap: 40 }];
  }
  const [name, logos] = second?.children ?? [];
  if (kind === "capture" && first && name && logos) {
    const next = uncover.duration + hold;
    const landing = [...logos.children].map((element, step) => ({ element, entrance: drop, delay: next + 120 + step * 40, gap: 40 }));
    return [{ element: first, entrance: uncover, delay: 0, gap: 40 }, { element: name, entrance: comeFrom(first, name), delay: next, gap: 40 }, ...landing];
  }
  const entrance = entrances[kind] ?? rise;
  return [{ element: block, entrance, delay: 0, gap: 40 }];
}

// The first photo of a training is loaded before it is uncovered, so it never pops in halfway. A slow one is not waited for long.
function ready(block: Element): Promise<unknown> | null {
  const photo = block.getAttribute("data-reveal") === "photos" ? block.querySelector("img") : null;
  if (!photo || photo.complete) return null;
  return Promise.race([photo.decode().catch(() => null), new Promise((resolve) => { setTimeout(resolve, 1500); })]);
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
        const play = () => {
          for (const { animation, delay, gap } of waiting.get(target) ?? []) {
            animation.effect?.updateTiming({ delay: delay + Math.min(index, 5) * gap });
            animation.play();
          }
        };
        const loading = ready(target);
        if (loading) void loading.then(play);
        else play();
      }
    }, { rootMargin: "0px 0px 10% 0px" });
    const limit = window.innerHeight;
    for (const block of document.querySelectorAll("[data-reveal]")) {
      if (block.getBoundingClientRect().top <= limit) continue;
      waiting.set(block, parts(block).map(({ element, entrance, delay, gap, pseudo }) => {
        const animation = element.animate(entrance.frames, { duration: entrance.duration, easing: easeSoft, fill: "backwards", pseudoElement: pseudo ?? null });
        animation.pause();
        return { animation, delay, gap };
      }));
      observer.observe(block);
    }
    return () => {
      observer.disconnect();
      for (const { animation } of [...waiting.values()].flat()) animation.cancel();
      waiting.clear();
    };
  }, [pathname]);
}
