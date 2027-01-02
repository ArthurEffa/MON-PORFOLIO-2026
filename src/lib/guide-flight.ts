import { alongside, arch, arrival, bow, climb, direct, leanTo, pointAt, seenFrom, type Line, type Point } from "./guide-path";
import { endEntrance, enterFromName, entranceOf } from "./guide-entrance";

// The star of the guide. It waits at a stop while the visitor reads, and flies to the next one when it comes into view,
// with a thin trail that fades behind it. It never follows the wheel.

// On a wide screen with a mouse, the guide comes over the capture by itself. Anywhere else, a button opens it.
export const comesByItself = () => window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1280px)").matches;

// How long the trail stays behind the star, in milliseconds, and how many pieces draw it.
const trail = { life: 1100, pieces: 26, width: 2.2 };
const nightBands = ".home-figures, .other-projects, .home-training, .closing";
const headerHeight = 72;
const halfStar = 22;
const small = 20 / 24;

type Flight = { line: Line; start: number; length: number; began: number; duration: number; isTurning: boolean; ended?: number; pieces: SVGPathElement[] };
type Stop = { element: HTMLElement; slot: HTMLElement | null };
type Guide = { land: (slot: HTMLElement) => void; leave: (slot: HTMLElement) => void };

let guide: Guide | undefined;
// A card opens: the star flies into its field. When it closes, the star stays on that project.
export const landOn = (slot: HTMLElement) => guide?.land(slot);
export const leaveSlot = (slot: HTMLElement) => guide?.leave(slot);

const isAfter = (element: HTMLElement) => element.dataset["side"] === "end";

// Where an element is laid out in the page, whatever is moving it at the moment.
function placeOf(element: HTMLElement, page: HTMLElement) {
  let [left, top] = [0, 0];
  for (let current: Element | null = element; current instanceof HTMLElement && current !== page; current = current.offsetParent) {
    left += current.offsetLeft;
    top += current.offsetTop;
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight };
}

export function startGuide({ page, star, sky, onMove, onRest }: { page: HTMLElement; star: HTMLButtonElement; sky: SVGSVGElement; onMove: () => void; onRest: () => void }) {
  const isWide = comesByItself();
  const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stops: Stop[] = [...page.querySelectorAll<HTMLElement>("[data-stop]")]
    .map((element) => ({ element, slot: element.querySelector<HTMLElement>(".guide-field > span") }))
    .filter(({ element, slot }) => isWide || !slot || element.dataset["stop"] === "hero");
  let current: number | undefined;
  let point: Point = { x: 0, y: 0 };
  let size = 1;
  // The field the star is in, or is flying to.
  let slot: HTMLElement | undefined;
  let isParked = false;
  let isHeld = false;
  // The way in from the name, played by the browser.
  let isEntering = false;
  let flight: Flight | undefined;
  let flights: Flight[] = [];
  let bands: { top: number; bottom: number }[] = [];
  let captures: ReturnType<typeof placeOf>[] = [];
  let frame = 0;
  let waiting: ReturnType<typeof setTimeout> | undefined;
  let lastScroll = window.scrollY;
  let isGoingDown = true;

  const measure = () => {
    bands = [...page.querySelectorAll<HTMLElement>(nightBands)].map((band) => { const { top, height } = placeOf(band, page); return { top, bottom: top + height }; });
    captures = [...page.querySelectorAll<HTMLElement>(".shot-stage, .home-hero img, .case-cover")].map((capture) => placeOf(capture, page));
  };
  // What is under the star: a capture may be light or dark, and asks for a blue that shows on both.
  const groundAt = ({ x, y }: Point) =>
    captures.some(({ left, top, width, height }) => x >= left && x <= left + width && y >= top && y <= top + height) ? "capture"
    : bands.some(({ top, bottom }) => y >= top && y < bottom) ? "night" : "day";
  const pageTop = () => page.getBoundingClientRect().top;

  const middleOf = (element: HTMLElement): Point => {
    const { left, top, width, height } = placeOf(element, page);
    return { x: left + width / 2, y: top + height / 2 };
  };
  // In the margin before a title; on a small screen, where the margin is too narrow, just after its last word.
  const pointOf = ({ element, slot: field }: Stop): Point => {
    if (field) return middleOf(field);
    const words = document.createRange();
    words.selectNodeContents(element);
    const lines = [...words.getClientRects()];
    // After the name of a project too, where the room is free.
    const isBefore = isWide && !isAfter(element);
    const line = isBefore ? lines[0] : lines.at(-1);
    const shown = element.getBoundingClientRect();
    const { left, top } = placeOf(element, page);
    if (!line) return { x: left, y: top };
    if (isBefore) return { x: left - 30, y: top + (line.top + line.bottom) / 2 - shown.top + 2 };
    return { x: Math.min(left + line.right - shown.left + 30, page.clientWidth - 22), y: top + (line.top + line.bottom) / 2 - shown.top + 2 };
  };

  const show = () => {
    // Not a transform: reduced motion removes those, and the star still has to be in its place.
    star.style.translate = `${point.x - halfStar}px ${point.y - halfStar}px`;
    star.style.scale = `${size}`;
    star.dataset["ground"] = isParked ? "day" : groundAt(point);
  };
  // In a field, the star of the field takes over.
  const settle = () => {
    const isInField = slot !== undefined && !isParked;
    if (slot && !isParked) slot.dataset["here"] = "";
    star.dataset["state"] = isInField ? "away" : isParked ? "parked" : "waiting";
    show();
    if (star.dataset["state"] === "waiting") onRest();
  };
  // While it waits, it leans a little towards a mouse that comes near. Its button stays in place, easy to press.
  const drawing = star.querySelector("svg");
  const straighten = () => { if (drawing) drawing.style.translate = ""; };
  const lean = ({ clientX, clientY, pointerType }: PointerEvent) => {
    if (!drawing || pointerType !== "mouse" || (star.dataset["state"] !== "waiting" && star.dataset["state"] !== "parked")) return;
    const { left, top } = page.getBoundingClientRect();
    const { x, y } = leanTo(point, { x: clientX - left, y: clientY - top });
    drawing.style.translate = x || y ? `${x.toFixed(1)}px ${y.toFixed(1)}px` : "";
  };
  const takeOff = () => {
    straighten();
    isEntering = false;
    endEntrance();
    for (const field of page.querySelectorAll<HTMLElement>("[data-here]")) delete field.dataset["here"];
    isParked = false;
    star.dataset["state"] = "flying";
    onMove();
  };

  // Gentle at both ends; when it changes its mind on the way, it keeps its speed.
  const covered = ({ start, length, began, duration, isTurning, ended }: Flight, time: number) => {
    const part = Math.min(1, Math.max(0, (Math.min(time, ended ?? time) - began) / duration));
    return start + (length - start) * (isTurning ? Math.sin((part * Math.PI) / 2) : (1 - Math.cos(part * Math.PI)) / 2);
  };
  const drawTrail = (one: Flight, time: number) => {
    for (const [index, piece] of one.pieces.entries()) {
      const age = index / trail.pieces;
      const head = covered(one, time - age * trail.life);
      const tail = covered(one, time - ((index + 1) / trail.pieces) * trail.life);
      if (head - tail < 0.05) { piece.removeAttribute("d"); continue; }
      const steps = Math.max(1, Math.ceil((head - tail) / 3));
      const points = Array.from({ length: steps + 1 }, (_, step) => pointAt(one.line, tail + ((head - tail) * step) / steps));
      piece.setAttribute("d", points.map(({ x, y }, step) => `${step ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""));
      piece.setAttribute("stroke-width", (trail.width * (1 - age * 0.75)).toFixed(2));
      piece.setAttribute("opacity", (0.8 * (1 - age) ** 1.5).toFixed(3));
      piece.setAttribute("class", groundAt(points[0] ?? point));
    }
  };
  const draw = (time: number) => {
    if (flight) {
      const part = Math.min(1, Math.max(0, (time - flight.began) / flight.duration));
      point = pointAt(flight.line, covered(flight, time));
      const goal = slot ? small : 1;
      size += (goal - size) * part;
      if (part === 1) { flight = undefined; settle(); } else show();
    }
    for (const one of flights) drawTrail(one, time);
    flights = flights.filter((one) => {
      const isOver = time > (one.ended ?? one.began + one.duration) + trail.life;
      if (isOver) for (const piece of one.pieces) piece.remove();
      return !isOver;
    });
    frame = flights.length > 0 ? requestAnimationFrame(draw) : 0;
  };

  const place = (to: Point) => {
    flight = undefined;
    point = to;
    size = slot ? small : 1;
    settle();
  };
  const fly = (line: Line, to: Point, { shortest = 0, longest = 1200 } = {}) => {
    takeOff();
    if (isStill) return place(to);
    const now = performance.now();
    const isTurning = flight !== undefined;
    if (flight) flight.ended = now;
    const top = -pageTop();
    // Never a long way at full speed: the end of it is enough to see where the star comes from.
    const start = Math.max(seenFrom(line, top - 30, top + window.innerHeight + 30), line.length - 2000);
    const pieces = Array.from({ length: trail.pieces }, () => sky.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path")));
    flight = { line, start, length: line.length, began: now, duration: Math.max(shortest, Math.min(longest, 380 + (line.length - start) * 0.5)), isTurning, pieces };
    flights.push(flight);
    point = pointAt(line, start);
    show();
    if (!frame) frame = requestAnimationFrame(draw);
  };

  // The free columns: the left margin, and the one between the two columns of captures.
  const between = () => {
    const [one, two] = page.querySelectorAll<HTMLElement>(".home-projects .shots > li");
    if (!one || !two) return page.clientWidth / 2;
    const first = placeOf(one, page);
    return (first.left + first.width + placeOf(two, page).left) / 2;
  };
  const leftMargin = () => {
    const title = stops.find((stop) => !stop.slot);
    return title ? placeOf(title.element, page).left / 2 : 30;
  };
  // From a project to another, the shortest way that crosses no name.
  const betweenCards = (from: Point, to: Point): Line => {
    if (Math.abs(from.y - to.y) < 60) return arch(from, to);
    const areBothLeft = Math.max(from.x, to.x) < between();
    return alongside(from, areBothLeft ? leftMargin() : between(), to, { leave: 60, arrive: 70 });
  };

  const goTo = (index: number) => {
    const next = stops[index];
    if (!next) return;
    const to = pointOf(next);
    const [previous, wasParked] = [current === undefined ? undefined : stops[current], isParked];
    const wasFlying = flight !== undefined;
    slot = next.slot ?? undefined;
    // The left margin, beside the text of the opening.
    const { left } = placeOf(next.element, page);
    const column = left - Math.min(left / 2, 48);
    // Scrolling back up, it comes from below, as the page does.
    const isUp = current === undefined ? !isGoingDown : index < current;
    const isFar = !previous || Math.abs(index - (current ?? 0)) > 1;
    const line = !isWide ? (slot ? (isUp ? climb(to, column, 160, 60) : arrival(to, column - to.x, 120)) : isUp ? climb(to, page.clientWidth - 10, 160, 40) : arrival(to, Math.min(90, page.clientWidth - 16 - to.x), 56))
      : wasParked || (wasFlying && point.x > to.x + 60) ? alongside(point, leftMargin(), to, { leave: 50, arrive: 60 })
      : wasFlying ? bow(point, to)
      : previous && !isFar ? bow(pointOf(previous), to)
      : bow({ x: to.x, y: to.y + (isUp ? 520 : -420) }, to);
    current = index;
    star.dataset["side"] = next.element.dataset["side"] ?? "start";
    fly(line, to);
  };

  const wanted = () => {
    const top = pageTop();
    const height = window.innerHeight;
    // At the top, it stays in the opening, or beside the name of the project even if the first titles already show.
    const first = stops[0];
    if (window.scrollY < 60 && first && (isWide && first.slot || isAfter(first.element))) return 0;
    const seen = stops.map((stop) => (pointOf(stop).y + top));
    // The field of the opening is at the bottom of its screen: it counts as soon as it is whole.
    const isSeen = (y: number | undefined, index = current) => y !== undefined && y > headerHeight + 24 && y < (index !== undefined && stops[index]?.slot ? height - 24 : height * 0.8);
    const visible = seen.flatMap((y, index) => (isSeen(y, index) ? [index] : []));
    const now = current === undefined ? undefined : seen[current];
    const next = isGoingDown ? visible.at(-1) : visible[0];
    // It only leaves a title still in view for one that has really arrived.
    if (next === undefined || (isSeen(now) && (isGoingDown ? (seen[next] ?? 0) > height * 0.72 : (now ?? 0) < height * 0.72))) return current;
    return next;
  };
  const choose = () => {
    if (document.hidden || isHeld || isEntering || (slot && !isParked && current !== undefined && slot !== stops[current]?.slot)) return;
    const next = wanted();
    if (next !== undefined && next !== current) goTo(next);
  };
  // A quick scroll, or a jump from the menu, goes straight to where it ends.
  const scroll = () => {
    straighten();
    if (window.scrollY !== lastScroll) isGoingDown = window.scrollY > lastScroll;
    lastScroll = window.scrollY;
    clearTimeout(waiting);
    waiting = setTimeout(choose, 80);
  };

  guide = {
    land: (field) => {
      if (!isWide) return;
      const to = middleOf(field);
      const isSame = isParked && slot === field;
      const wasFlying = flight !== undefined;
      const isAbsent = isEntering || star.dataset["state"] === undefined;
      slot = field;
      if (isSame) { takeOff(); return place(to); }
      // From a title, down the margin and in; from another project, the shortest way.
      const isBeside = point.x < leftMargin() * 2;
      fly(isAbsent ? arrival(to, 160, 100) : wasFlying ? direct(point, to) : isBeside ? alongside(point, leftMargin(), to, { leave: 50, arrive: 70 }) : betweenCards(point, to), to, { longest: 800 });
    },
    leave: (field) => {
      if (slot !== field) return;
      if (flight) flight.ended = performance.now();
      flight = undefined;
      delete field.dataset["here"];
      isParked = true;
      point = middleOf(field);
      size = 1;
      settle();
      waiting = setTimeout(choose, 80);
    },
  };

  measure();
  page.dataset["guide"] = isWide ? "live" : "small";
  // Already on its way when the page was opened; it starts here when the visitor comes from another page.
  if (window.scrollY < 60 && !entranceOf(star)) enterFromName();
  const entrance = entranceOf(star);
  const field = stops[0];
  if (entrance && field?.slot && window.scrollY < 60) {
    isEntering = true;
    current = 0;
    slot = field.slot;
    void entrance.finished.then(() => {
      if (!isEntering) return;
      isEntering = false;
      const to = pointOf(field);
      if (to.y + pageTop() < window.innerHeight - 24) place(to);
      // The field is still below the screen: the star will come into it when the visitor gets there.
      else { current = undefined; slot = undefined; delete star.dataset["state"]; }
      endEntrance();
      choose();
    }, () => { isEntering = false; });
  } else {
    endEntrance();
    waiting = setTimeout(choose, isStill ? 0 : 300);
  }
  // The page changes height with its images, its fonts and the text of the contact section.
  const observer = new ResizeObserver(() => {
    measure();
    const stop = current === undefined ? undefined : stops[current];
    if (flight && stop && !slot) {
      // The title moved while the star was on its way: it changes course.
      const [to, end] = [pointOf(stop), pointAt(flight.line, flight.length)];
      if (Math.hypot(to.x - end.x, to.y - end.y) > 2) fly(direct(point, to), to, { longest: 700 });
    }
    if (flight || isParked || isEntering || (slot && slot !== stop?.slot)) return;
    if (stop) place(pointOf(stop));
  });
  observer.observe(page);
  window.addEventListener("scroll", scroll, { passive: true });
  if (isWide && !isStill) {
    window.addEventListener("pointermove", lean, { passive: true });
    document.documentElement.addEventListener("pointerleave", straighten);
  }
  // Opened in another tab: it waits to be looked at.
  document.addEventListener("visibilitychange", scroll);

  return {
    // Nothing moves while the visitor is talking to it.
    hold: (value: boolean) => { const wasHeld = isHeld; isHeld = value; if (wasHeld && !value) scroll(); },
    // At the end of a trip: goes and waits at this stop, or at the one in view. False when there is nowhere to wait.
    reach: (name: string) => {
      clearTimeout(waiting);
      const index = name ? stops.findIndex(({ element }) => element.dataset["stop"] === name) : (wanted() ?? -1);
      if (index < 0 || stops[index]?.slot) return false;
      isHeld = true;
      if (index !== current || isParked || isEntering) goTo(index);
      else if (!flight) settle();
      return true;
    },
    where: () => point,
    // The section it is waiting in, or none when it is left on a project.
    section: () => (isParked || current === undefined ? undefined : stops[current]?.element.dataset["stop"]),
    stop: () => {
      guide = undefined;
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", lean);
      document.documentElement.removeEventListener("pointerleave", straighten);
      straighten();
      document.removeEventListener("visibilitychange", scroll);
      observer.disconnect();
      clearTimeout(waiting);
      cancelAnimationFrame(frame);
      for (const field of page.querySelectorAll<HTMLElement>("[data-here]")) delete field.dataset["here"];
      delete page.dataset["guide"];
      isEntering = false;
      delete star.dataset["state"];
      sky.replaceChildren();
    },
  };
}
