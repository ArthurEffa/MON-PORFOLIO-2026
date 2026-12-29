// A four-pointed star, the sign used for AI, with sides curved towards its center.
function star(x: number, y: number, r: number) {
  const near = r * 0.12;
  const far = r * 0.38;
  return `M${x} ${y - r}C${x + near} ${y - far} ${x + far} ${y - near} ${x + r} ${y}C${x + far} ${y + near} ${x + near} ${y + far} ${x} ${y + r}C${x - near} ${y + far} ${x - far} ${y + near} ${x - r} ${y}C${x - far} ${y - near} ${x - near} ${y - far} ${x} ${y - r}Z`;
}

const stars = star(170, 470, 480) + star(570, 130, 125);

// Behind the opening text; the shapes run past the edges on purpose.
export function AiWatermark() {
  return (
    <div className="ai-watermark" aria-hidden="true">
      <svg viewBox="0 0 662 828" preserveAspectRatio="xMinYMid slice"><path d={stars} /></svg>
    </div>
  );
}
