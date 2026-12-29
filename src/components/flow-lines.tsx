import { useEffect, useRef, useState } from "react";

type Point = [number, number];
type Drawing = { width: number; height: number; paths: string[]; nodes: Point[] };
const corner = 24;
const air = 34;

// Joins the points with straight lines and rounded turns.
function route(points: Point[]): string {
  return points.reduce((path, [x, y], index) => {
    const before = points[index - 1];
    const after = points[index + 1];
    if (!before) return `M${x} ${y}`;
    if (!after) return `${path}L${x} ${y}`;
    const entering = Math.hypot(x - before[0], y - before[1]);
    const leaving = Math.hypot(after[0] - x, after[1] - y);
    const radius = Math.min(corner, entering / 2, leaving / 2);
    const from = [x + ((before[0] - x) / entering) * radius, y + ((before[1] - y) / entering) * radius];
    const to = [x + ((after[0] - x) / leaving) * radius, y + ((after[1] - y) / leaving) * radius];
    return `${path}L${from[0]} ${from[1]}Q${x} ${y} ${to[0]} ${to[1]}`;
  }, "");
}

// The lines run from edge to edge, behind the photo, through the space the text leaves free.
function draw(hero: HTMLElement): Drawing | undefined {
  const frame = hero.getBoundingClientRect();
  const photo = hero.querySelector("figure")?.getBoundingClientRect();
  const range = document.createRange();
  const boxes = [...hero.querySelectorAll("h1, p, .button")].flatMap((element) => {
    if (element.matches(".button")) return [element.getBoundingClientRect()];
    range.selectNodeContents(element);
    return [...range.getClientRects()];
  });
  if (!photo || boxes.length === 0) return undefined;
  const { width, height } = frame;
  const top = Math.min(...boxes.map((box) => box.top)) - frame.top - air;
  const bottom = Math.max(...boxes.map((box) => box.bottom)) - frame.top + air;
  const right = Math.max(...boxes.map((box) => box.right)) - frame.left + air;
  const edge = photo.left - frame.left;
  const under = width + 40;
  const below = height + 40;
  const paths: string[] = [];
  const nodes: Point[] = [];
  const free = edge - right;
  const inner = right + free * 0.3;
  const outer = right + free * 0.72;
  const low = height - bottom;
  if (top > 40) {
    paths.push(route([[-40, top * 0.72], [edge * 0.3, top * 0.72], [edge * 0.3, top * 0.3], [free > 50 ? outer : under, top * 0.3], ...(free > 50 ? ([[outer, height * 0.4], [under, height * 0.4]] satisfies Point[]) : [])]));
    paths.push(route([[edge * 0.16, -40], [edge * 0.16, top * 0.32], [-40, top * 0.32]]));
    nodes.push([edge * 0.3, top * 0.51]);
    if (free > 50) nodes.push([outer, height * 0.26]);
  }
  if (low > 40) {
    paths.push(route([[-40, bottom + low * 0.3], [edge * 0.42, bottom + low * 0.3], [edge * 0.42, bottom + low * 0.68], [under, bottom + low * 0.68]]));
    paths.push(route([[edge * 0.2, below], [edge * 0.2, bottom + low * 0.62], [-40, bottom + low * 0.62]]));
    nodes.push([edge * 0.42, bottom + low * 0.49]);
    if (free > 50) {
      paths.push(route([[under, height * 0.6], [inner, height * 0.6], [inner, bottom + low * 0.3], [edge * 0.6, bottom + low * 0.3], [edge * 0.6, below]]));
      nodes.push([inner, height * 0.7]);
    }
  }
  return { width, height, paths, nodes };
}

export function FlowLines() {
  const layer = useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = useState<Drawing>();
  useEffect(() => {
    const hero = layer.current?.parentElement;
    if (!hero) return;
    let active = true;
    const update = () => {
      if (active) setDrawing(draw(hero));
    };
    const watcher = new ResizeObserver(update);
    // The text is measured once the fonts are in and its entrance is over.
    const entrance = hero.getAnimations({ subtree: true }).map((animation) => animation.finished);
    void Promise.allSettled([document.fonts.ready, ...entrance]).then(() => {
      if (!active) return;
      watcher.observe(hero);
      for (const element of hero.querySelectorAll("h1, p")) watcher.observe(element);
    });
    return () => {
      active = false;
      watcher.disconnect();
    };
  }, []);
  return (
    <div ref={layer} className="flow-lines" aria-hidden="true">
      {drawing && (
        <svg viewBox={`0 0 ${drawing.width} ${drawing.height}`}>
          {drawing.paths.map((d) => <path key={d} d={d} />)}
          {drawing.nodes.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={5} />)}
        </svg>
      )}
    </div>
  );
}
