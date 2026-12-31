export const entranceName = "guide-entrance";
export const wakePieces = 120;

// Each visit opens with the star leaving from behind the first letter of the name in the header, then drawing one wide
// curve through the left margin, and coming up into the field from below. It is written in the page itself, so that it starts with the opening without waiting for the rest of
// the code: everything it needs has to stay inside the function. The browser plays it alone, whatever the page is loading.
export function enterFromName() {
  const time = { start: 0, travel: 2000, trail: 1000 };
  const thickness = 2.2;
  const small = 20 / 24;
  const begin = () => {
    const page = document.querySelector<HTMLElement>("main.guided");
    const header = document.querySelector<HTMLElement>(".top-bar");
    const name = document.querySelector<HTMLElement>(".top-name");
    const slot = document.querySelector<HTMLElement>(".hero-guide .guide-field > span");
    const star = document.querySelector<HTMLElement>(".guide-traveller");
    const behind = document.querySelector<HTMLElement>(".guide-behind > span");
    if (!page || !header || !name || !slot || !star || !behind || window.scrollY > 60 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Everything is measured from the top left of the page.
    const [origin, bar, word] = [page.getBoundingClientRect(), header.getBoundingClientRect(), name.getBoundingClientRect()];
    const to = { x: slot.offsetWidth / 2, y: slot.offsetHeight / 2 };
    for (let current: Element | null = slot; current instanceof HTMLElement && current !== page; current = current.offsetParent) {
      to.x += current.offsetLeft;
      to.y += current.offsetTop;
    }
    const left = word.left - origin.left;
    const middle = (word.top + word.bottom) / 2 - origin.top;
    const column = left / 2;
    const out = bar.bottom - origin.top + 20;
    const half = middle + (to.y - middle) * 0.48;
    const curves = [
      [[left + 9, middle], [left - left * 0.18, middle + 34], [column, middle + (half - middle) * 0.45], [column, half]],
      [[column, half], [column, half + (to.y - half) * 0.55], [Math.min(left * 0.6, left - 36), to.y + 40], [to.x, to.y]],
    ];
    const points: { x: number; y: number; reached: number; weight: number }[] = [];
    let heading: number | undefined;
    for (const [a, b, c, d] of curves) {
      if (!a || !b || !c || !d) return;
      for (let step = points.length ? 1 : 0; step <= 160; step++) {
        const t = step / 160;
        const u = 1 - t;
        const along = (axis: 0 | 1) => u * u * u * (a[axis] ?? 0) + 3 * u * u * t * (b[axis] ?? 0) + 3 * u * t * t * (c[axis] ?? 0) + t * t * t * (d[axis] ?? 0);
        const [x, y, last] = [along(0), along(1), points.at(-1)];
        const stride = last ? Math.hypot(x - last.x, y - last.y) : 0;
        const angle = last ? Math.atan2(y - last.y, x - last.x) : undefined;
        const bend = angle === undefined || heading === undefined ? 0 : Math.abs(Math.atan2(Math.sin(angle - heading), Math.cos(angle - heading)));
        heading = angle;
        // The strokes are shorter where the way turns: the curve shows no corner.
        points.push({ x, y, reached: (last?.reached ?? 0) + stride, weight: (last?.weight ?? 0) + stride + bend * 80 });
      }
    }
    const length = points.at(-1)?.reached ?? 0;
    const pointAt = (distance: number) => {
      const index = Math.max(1, points.findIndex(({ reached }) => reached >= distance - 0.01));
      const [from, next] = [points[index - 1], points[index]];
      if (!from || !next) return to;
      const part = (distance - from.reached) / (next.reached - from.reached || 1);
      return { x: from.x + (next.x - from.x) * part, y: from.y + (next.y - from.y) * part };
    };

    const total = points.at(-1)?.weight ?? 0;
    const cutAt = (part: number) => (part >= 1 ? length : (points.find(({ weight }) => weight >= total * part)?.reached ?? length));
    // It leaves at once, with the title, and slows down gently to the field.
    const timeAt = (distance: number) => (Math.asin(Math.min(1, distance / length) ** (1 / 1.3)) * 2) / Math.PI;

    // Over the photo of a small screen, a lighter blue shows better.
    const photo = document.querySelector(".home-hero-photo")?.getBoundingClientRect();
    const isOnPhoto = ({ x, y }: { x: number; y: number }) => photo !== undefined && x > photo.left - origin.left && y > photo.top - origin.top && y < photo.bottom - origin.top;
    const [blue, light] = ["#1f45c4", "#a9d2ff"];

    // The star. The one in the header passes behind the letters, the one of the page takes over below.
    const shift = { x: bar.left - origin.left, y: bar.top - origin.top };
    const steps = Array.from({ length: 121 }, (_, step) => pointAt(length * Math.sin((step / 120) * (Math.PI / 2)) ** 1.3));
    const change = steps.findIndex(({ y }) => y > out) / 120;
    const fly = (element: HTMLElement, from: { x: number; y: number }, isBehind: boolean) => {
      const options = { duration: time.travel, delay: time.start, fill: "both", id: "guide-entrance" } as const;
      const flight = element.animate({ translate: steps.map(({ x, y }) => `${x - from.x - 22}px ${y - from.y - 22}px`), scale: [String(small), String(small)] }, options);
      const [first, second] = isBehind ? ["visible", "hidden"] : ["hidden", "visible"];
      element.animate([{ visibility: first, offset: 0 }, { visibility: first, offset: change, easing: "steps(1, start)" }, { visibility: second, offset: change + 0.001 }, { visibility: second, offset: 1 }], options);
      if (steps.some(isOnPhoto)) element.animate({ color: steps.map((step) => (isOnPhoto(step) ? light : blue)) }, options);
      if (isBehind) element.animate({ opacity: [0, 1] }, { ...options, duration: 200 });
      return flight;
    };
    const flight = fly(star, { x: 0, y: 0 }, false);
    fly(behind, shift, true);

    // The trail: short strokes along the way, each one lit when the star passes and fading behind it.
    for (const [layer, from, isBehind] of [[".guide-behind", shift, true], [".guide-wake", { x: 0, y: 0 }, false]] as const) {
      const pieces = document.querySelectorAll<HTMLElement>(`${layer} > i`);
      for (const [index, piece] of pieces.entries()) {
        const [start, end] = [cutAt(index / pieces.length), cutAt((index + 1) / pieces.length)];
        const [a, b] = [pointAt(start), pointAt(end)];
        if (a.y < out !== isBehind) continue;
        const place = `translate(${a.x - from.x}px, ${a.y - from.y - thickness / 2}px) rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`;
        const stretch = Math.hypot(b.x - a.x, b.y - a.y) + 0.5;
        if (isOnPhoto(a)) piece.animate({ backgroundColor: [light, light] }, { duration: time.start + time.travel + time.trail, id: "guide-entrance" });
        const passed = time.start + timeAt(end) * time.travel;
        piece.animate({ opacity: [0.8, 0.28, 0], transform: [`${place} scale(${stretch}, 1)`, `${place} scale(${stretch}, 0.3)`] }, { duration: time.trail, delay: passed, id: "guide-entrance" });
      }
    }

    // The page comes back further down after a refresh: nothing to show up there.
    const leave = () => {
      if (window.scrollY <= 60) return;
      window.removeEventListener("scroll", leave);
      if (Number(flight.currentTime) < time.start + 300) for (const animation of document.getAnimations()) if (animation.id === "guide-entrance") animation.cancel();
    };
    window.addEventListener("scroll", leave, { passive: true });
  };
  if (!document.hidden) return begin();
  document.addEventListener("visibilitychange", begin, { once: true });
}

const isEntrance = ({ id }: Animation) => id === entranceName;
export const entranceOf = (star: HTMLElement) => star.getAnimations().find(isEntrance);
export function endEntrance() {
  for (const animation of document.querySelectorAll(".guide-traveller, .guide-behind > span")) for (const one of animation.getAnimations()) if (isEntrance(one)) one.cancel();
}
