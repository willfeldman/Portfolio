// "Hi, I'm Will." in marker, one path per stroke, in the order a hand would write them.
const strokes = [
  "M32 22C28 82 27 152 33 212", "M132 16C126 80 128 150 135 214", "M32 122C62 112 102 110 132 114",
  "M192 98C187 142 189 182 195 212", "M186 42C188 40 191 42 189 45",
  "M246 200C254 208 250 226 234 242",
  "M356 24C351 90 352 152 357 210", "M322 30C346 22 370 20 392 23", "M323 211C347 206 372 206 394 208",
  "M434 18C443 30 439 50 424 64",
  "M468 104C472 142 472 182 474 214", "M473 146C486 108 528 92 535 134C539 164 536 190 539 212", "M537 148C552 108 595 94 602 136C607 166 603 190 608 210",
  "M14 284C28 350 44 416 64 466C84 418 104 368 123 330C140 372 158 424 179 468C196 424 214 366 224 304",
  "M290 352C285 394 287 434 294 462", "M284 294C286 292 289 294 287 297",
  "M348 262C343 334 343 404 352 462", "M410 256C405 332 405 404 414 460",
  "M464 454C466 452 469 454 467 457",
];
const lengths = [190, 200, 100, 115, 8, 60, 188, 72, 72, 52, 110, 190, 190, 640, 112, 8, 202, 206, 8];
const total = lengths.reduce((a, b) => a + b + 30, 0);
let at = 0;
const timing = lengths.map((l) => {
  const delay = (at / total) * 1.5;
  at += l + 30;
  return { "--at": `${delay.toFixed(2)}s`, "--for": `${((l / total) * 1.5 + 0.08).toFixed(2)}s` } as React.CSSProperties;
});

export function Lettering() {
  return (
    <svg className="hello" viewBox="0 0 632 545" aria-hidden="true">
      <pattern id="hello-hatch" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-42)">
        <path d="M0 3.5H11" stroke="var(--yellow)" strokeWidth="5" />
      </pattern>
      <g className="hello-shade">
        {strokes.map((d, i) => (
          <path key={d} d={d} pathLength={1} style={timing[i]} />
        ))}
      </g>
      <g className="hello-ink">
        {strokes.map((d, i) => (
          <path key={d} d={d} pathLength={1} style={timing[i]} />
        ))}
      </g>
      <path className="hello-line" pathLength={1} d="M14 526C132 500 330 492 486 506C400 510 262 520 176 538" />
    </svg>
  );
}
