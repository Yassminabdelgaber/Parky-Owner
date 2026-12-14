const SIZE = 25;

function buildCells() {
  let seed = 11;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  const finderOn = (lr, lc) =>
    lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);

  const cells = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const inTL = r < 8 && c < 8;
      const inTR = r < 8 && c >= SIZE - 8;
      const inBL = r >= SIZE - 8 && c < 8;

      let on;
      if (inTL) on = r < 7 && c < 7 && finderOn(r, c);
      else if (inTR) on = r < 7 && c - (SIZE - 7) >= 0 && finderOn(r, c - (SIZE - 7));
      else if (inBL) on = c < 7 && r - (SIZE - 7) >= 0 && finderOn(r - (SIZE - 7), c);
      else on = rnd() > 0.52;

      if (on) cells.push([r, c]);
    }
  }
  return cells;
}

const CELLS = buildCells();

export default function QrPlaceholder({ size = 96 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="رمز QR تجريبي"
      fill="#1c0b11"
    >
      {CELLS.map(([r, c]) => (
        <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" />
      ))}
    </svg>
  );
}
