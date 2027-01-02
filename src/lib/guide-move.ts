import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { comesByItself } from "./guide-flight";
import { decide, lastChoice, type Origin } from "./guide-memory";
import { findPlace } from "./guide-places";

// Takes the visitor somewhere on the page, only after a click. The page scrolls, then the conversation opens again there.
// The visitor can take over at any time: the trip stops, and nothing opens.

declare module "@tanstack/react-router" {
  interface HistoryState { guideFrom?: Origin }
}

// Whoever can open the conversation at a place: the opening, the star or the projects.
type Host = { has: (place: string) => boolean; open: (place: string, signal: AbortSignal) => void | Promise<void> };
const hosts = new Set<Host>();
const scrollKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab", "Escape"]);
let trip: AbortController | undefined;

export const isTravelling = () => trip !== undefined;

// While it goes back where the visitor was, the router must not place the page itself.
let isReturning = false;
export const isGoingBack = () => isReturning;
// The open conversation, if there is one: it closes before the page moves.
const talks = new Set<() => boolean>();
export function useLeaveTalk(leave: () => boolean) {
  const latest = useRef(leave);
  useEffect(() => { latest.current = leave; });
  useEffect(() => {
    const entry = () => latest.current();
    talks.add(entry);
    return () => { talks.delete(entry); };
  }, []);
}

export function useHost(host: Host) {
  const latest = useRef(host);
  useEffect(() => { latest.current = host; });
  useEffect(() => {
    const entry: Host = { has: (place) => latest.current.has(place), open: (place, signal) => latest.current.open(place, signal) };
    hosts.add(entry);
    return () => {
      hosts.delete(entry);
      trip?.abort();
    };
  }, []);
}

// The card may take a few frames to be there. On a phone, the field would bring up the keyboard by itself.
export function focusPanel(id: string, tries = 10) {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(`#guide-${id} ${comesByItself() ? "input" : ".guide-thread"}`);
    target?.focus({ preventScroll: true });
    if (tries > 0 && (!target || document.activeElement !== target)) focusPanel(id, tries - 1);
  });
}

// Where the page has to be: a title under the header, a project with room for its card.
function topFor(element: HTMLElement) {
  const header = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const { top, height } = element.getBoundingClientRect();
  const isCentred = element.dataset["project"] !== undefined && comesByItself();
  const above = isCentred ? Math.max(header + 16, header + (window.innerHeight - header - height) / 2) : header + (element.dataset["project"] ? 16 : 48);
  return Math.round(Math.max(0, Math.min(window.scrollY + top - above, document.documentElement.scrollHeight - window.innerHeight)));
}

// Resolves once the page no longer moves; true when it is where it was going.
const settled = (top: number, signal: AbortSignal) => new Promise<boolean>((resolve) => {
  let last = window.scrollY;
  let since = performance.now();
  // On a slow device, a quarter of a second can pass between two images: several still ones are needed too.
  let still = 0;
  const look = (now: number) => {
    if (signal.aborted) return resolve(false);
    if (window.scrollY !== last) { last = window.scrollY; since = now; still = 0; } else still++;
    const isThere = Math.abs(last - top) < 2;
    if (isThere || (now - since > 250 && still > 8)) return resolve(isThere);
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
});

// The title where the trip ends is marked for a moment. A project already has its card.
function markTitle(element: HTMLElement | null) {
  if (element?.dataset["stop"] === undefined) return;
  element.dataset["arrived"] = "";
  setTimeout(() => { delete element.dataset["arrived"]; }, 2600);
}

async function travel(place: string, y?: number, isOpening = true): Promise<boolean> {
  trip?.abort();
  const controller = new AbortController();
  const { signal } = controller;
  trip = controller;
  const takeOver = (event: Event) => {
    if (event instanceof KeyboardEvent && !scrollKeys.has(event.key)) return;
    controller.abort();
    window.scrollTo({ top: window.scrollY, behavior: "instant" });
  };
  for (const gesture of ["wheel", "touchstart", "pointerdown", "keydown"]) window.addEventListener(gesture, takeOver, { signal, passive: true });
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  const element = y === undefined ? findPlace(place) : null;
  const target = () => (element ? topFor(element) : Math.min(y ?? window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
  let isThere = false;
  // The page may change height on the way, with an image or the contact text: it is corrected once.
  for (let attempt = 0; attempt < 2 && !signal.aborted; attempt++) {
    const top = target();
    if (attempt > 0 && isThere && Math.abs(top - window.scrollY) < 30) break;
    window.scrollTo({ top, behavior });
    isThere = await settled(top, signal);
  }
  if (isThere && !signal.aborted) markTitle(element);
  if (isOpening && isThere && !signal.aborted) await [...hosts].find((host) => host.has(place))?.open(place, signal);
  const isDone = isThere && !signal.aborted;
  controller.abort();
  if (trip === controller) trip = undefined;
  return isDone;
}

// The choice is kept first: closing the card afterwards no longer drops the offer.
async function goTo(place: string, from: Origin, leaveMark: () => Promise<void>) {
  decide("left", from);
  await leaveMark();
  if (await travel(place)) decide("arrived");
}
async function goBack({ at, y }: Origin, isOpening = true) {
  const choice = lastChoice();
  if (choice === "arrived" || choice === "left") decide("back");
  await travel(at, y, isOpening);
}

// Each trip is a step in the history of the browser: its own "Back" button returns where the visitor was, as the link does.
export function useTrips() {
  const router = useRouter();
  return {
    go: (place: string, from: Origin) => goTo(place, from, () => router.navigate({ to: ".", search: true, state: (state) => ({ ...state, guideFrom: from }), resetScroll: false, viewTransition: false })),
    back: (from: Origin, onDepart: () => void) => {
      const mark = router.history.location.state.guideFrom;
      if (mark?.at === from.at && mark.y === from.y) return router.history.back();
      void goBack(from);
      onDepart();
    },
  };
}
export function useTripHistory() {
  const router = useRouter();
  useEffect(() => {
    let current = router.history.location;
    return router.history.subscribe(({ location, action }) => {
      const left = current;
      current = location;
      const from = left.state.guideFrom;
      if (action.type !== "BACK" || !from || left.pathname !== location.pathname) return;
      const wasTalking = [...talks].map((leave) => leave()).includes(true);
      isReturning = true;
      void goBack(from, wasTalking).finally(() => { isReturning = false; });
    });
  }, [router]);
}
