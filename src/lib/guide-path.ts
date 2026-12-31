// The curves the guide follows from one stop to the next: long gentle turns, never through a text.
export type Point = { x: number; y: number };
type Curve = readonly [Point, Point, Point, Point];
// A curve cut into short steps, with the distance covered at each of them.
export type Line = { points: readonly Point[]; reached: readonly number[]; length: number };

const at = (x: number, y: number): Point => ({ x, y });
const soft = 0.6;

function lineOf(curves: readonly Curve[]): Line {
  const points: Point[] = [];
  const reached: number[] = [];
  let length = 0;
  let last: Point | undefined;
  for (const [a, b, c, d] of curves) {
    const steps = Math.max(8, Math.ceil(Math.hypot(d.x - a.x, d.y - a.y) / 5));
    for (let step = last ? 1 : 0; step <= steps; step++) {
      const t = step / steps;
      const u = 1 - t;
      const [p, q, r, s] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      const point = at(p * a.x + q * b.x + r * c.x + s * d.x, p * a.y + q * b.y + r * c.y + s * d.y);
      if (last) length += Math.hypot(point.x - last.x, point.y - last.y);
      points.push(point);
      reached.push(length);
      last = point;
    }
  }
  return { points, reached, length };
}

export function pointAt({ points, reached, length }: Line, distance: number): Point {
  const wanted = Math.min(length, Math.max(0, distance));
  const index = Math.max(1, reached.findIndex((value) => value >= wanted));
  const [from, to] = [points[index - 1], points[index]];
  if (!from || !to) return points[0] ?? at(0, 0);
  const start = reached[index - 1] ?? 0;
  const part = (wanted - start) / ((reached[index] ?? start) - start || 1);
  return at(from.x + (to.x - from.x) * part, from.y + (to.y - from.y) * part);
}

// Leaves sideways and turns down (or up), and the other way round.
const turnAway = (from: Point, x: number, y: number): Curve => [from, at(from.x + (x - from.x) * soft, from.y), at(x, y - (y - from.y) * soft), at(x, y)];
const turnTo = (x: number, y: number, to: Point): Curve => [at(x, y), at(x, y + (to.y - y) * soft), at(to.x + (x - to.x) * soft, to.y), to];
const straight = (x: number, from: number, to: number): Curve => [at(x, from), at(x, from + (to - from) / 3), at(x, to - (to - from) / 3), at(x, to)];

// Out to the side, along a free column, and back into the next place.
export function alongside(from: Point, column: number, to: Point, { leave = 44, arrive = 130 } = {}): Line {
  const way = Math.sign(to.y - from.y) || 1;
  const room = Math.abs(to.y - from.y);
  const [first, second] = room < leave + arrive ? [from.y + (way * room) / 2, from.y + (way * room) / 2] : [from.y + way * leave, to.y - way * arrive];
  return lineOf([turnAway(from, column, first), straight(column, first, second), turnTo(column, second, to)]);
}

// Both on the left of the page: one round curve through the left margin, never further than needed.
export function bow(from: Point, to: Point): Line {
  const nearest = Math.min(from.x, to.x);
  const control = nearest - Math.max(0, Math.min(130, (nearest - 14) / 0.75));
  const third = (to.y - from.y) / 3;
  return lineOf([[from, at(control, from.y + third), at(control, to.y - third), to]]);
}

// Two places at the same height: a low arch over what is between them.
export const arch = (from: Point, to: Point): Line => {
  const part = (to.x - from.x) * 0.28;
  return lineOf([[from, at(from.x + part, from.y - 84), at(to.x - part, to.y - 84), to]]);
};

// The last part only: when the start is far away, or on a small screen.
export const arrival = (to: Point, width: number, height: number): Line => lineOf([turnTo(to.x + width, to.y - height, to)]);

// Back up the page: from below, along a free column, and into its place from the side.
export const climb = (to: Point, column: number, run: number, turn: number): Line => lineOf([straight(column, to.y + run, to.y + turn), turnTo(column, to.y + turn, to)]);

export const direct = (from: Point, to: Point): Line => lineOf([[from, at(from.x + (to.x - from.x) * 0.5, from.y), at(to.x - (to.x - from.x) * 0.5, to.y), to]]);

// How far the star leans towards the mouse: more as it comes near, never past it, and not at all from far away.
const reach = { around: 120, most: 6 };
export function leanTo(star: Point, mouse: Point): Point {
  const [x, y] = [mouse.x - star.x, mouse.y - star.y];
  const distance = Math.hypot(x, y);
  if (distance === 0 || distance >= reach.around) return at(0, 0);
  const length = Math.min(distance / 2, reach.most * (1 - distance / reach.around));
  return at((x / distance) * length, (y / distance) * length);
}

// Where to start so that the visitor sees the whole flight: at the edge of the screen when the line begins outside it.
export function seenFrom({ points, reached }: Line, top: number, bottom: number): number {
  const isSeen = (point: Point) => point.y >= top && point.y <= bottom;
  const last = points.at(-1);
  if (!last || !isSeen(last)) return 0;
  const index = points.findLastIndex((point) => !isSeen(point));
  return index < 0 ? 0 : (reached[index] ?? 0);
}
