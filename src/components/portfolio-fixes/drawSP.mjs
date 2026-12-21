export const duration = 1450;
const TAU = Math.PI * 2;
const ink = "#f8f5ee",
  orange = "#ff782b";
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const mix = (a, b, u) => a + (b - a) * u;
const points = [];
// A compact oblique SP drawn as a dot matrix. The two letters share a baseline.
const shapes = [
  [
    "..###########",
    ".############",
    "#############",
    "####.........",
    "####.........",
    "####.........",
    "############.",
    ".############",
    "..###########",
    ".........####",
    ".........####",
    ".........####",
    "#############",
    "############.",
    "###########..",
  ],
  [
    "###########..",
    "############.",
    "#############",
    "####.....####",
    "####.....####",
    "####.....####",
    "####.....####",
    "#############",
    "############.",
    "###########..",
    "####.........",
    "####.........",
    "####.........",
    "####.........",
    "####.........",
  ],
];
let seed = 37;
const random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
for (let l = 0; l < 2; l++)
  shapes[l].forEach((row, y) =>
    [...row].forEach((v, x) => {
      if (v === "#")
        points.push({
          x: (x + l * 15 - 13.5 + (7 - y) * 0.16) * 8.1,
          y: (y - 7) * 8.1,
          l,
          a: random(),
          b: random(),
          c: random(),
          d: random(),
        });
    }),
  );
function dot(ctx, x, y, r, fill, opacity = 1) {
  if (opacity <= 0 || r <= 0) return;
  ctx.globalAlpha = opacity;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}
function light(ctx, x, y, r, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "#ff701b");
  g.addColorStop(0.36, "#ff590a66");
  g.addColorStop(1, "#ff510000");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function stroke(ctx, x, y, x1, y1, alpha, color = ink, w = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}
function label(ctx, value, x, y, size, color, face, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = face(size);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}
const mono = (size) =>
  "400 " + size + 'px "Shahad Mono", "DM Mono", ui-monospace, monospace';
const bold = (size) => "700 " + size + 'px "Space Grotesk", Arial, sans-serif';

/** Draw one frame. Coordinates use the canvas backing store, including its pixel ratio. */
export function drawShahadFrame(ctx, w, h, time) {
  const t = clamp(time / duration),
    unit = Math.min(w / 620, h / 505, Math.min(w, h) / 825 + 0.26);
  const cy = h * 0.5 - 66 * unit;
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w / 2, cy);
  ctx.scale(unit, unit);
  const width = w / unit;
  const settle = smooth((t - 0.1) / 0.56),
    release = smooth((t - 0.64) / 0.33);
  light(ctx, 16, -4, 308, 0.1 + 0.075 * Math.sin(t * Math.PI));
  // A topographic mesh recedes as the scattered points become a monogram.
  const spread = Math.min(width * 0.44, 472);
  function terrain(x, k) {
    const env = Math.exp(-2.1 * x * x);
    return (
      0.565 *
        ((k - 0.5) * (100 + 58 * env) +
          env *
            (54 * Math.sin(x * 5.8 + k * 2 + t * 2.1) -
              49 * Math.cos(x * 2.6 - k * 3.5 + t * 1.4) +
              18 * Math.sin(9 * x - 5 * k + t * 2))) -
      3
    );
  }
  if (settle < 1) {
    for (let row = 0; row <= 16; row++) {
      const k = row / 16;
      ctx.beginPath();
      for (let j = -64; j <= 64; j++) {
        let x = j / 64,
          y = terrain(x, k);
        if (j === -64) ctx.moveTo(x * spread, y);
        else ctx.lineTo(x * spread, y);
      }
      ctx.strokeStyle = row % 4 ? "#ff7738" : "#ffb475";
      ctx.lineWidth = row % 4 ? 0.65 : 1;
      ctx.globalAlpha = (row % 4 ? 0.16 : 0.38) * (1 - settle);
      ctx.stroke();
    }
  }
  // Thin alignment marks contract around the two letters.
  const bx = mix(spread + 4, 151, settle),
    by = mix(113, 88, settle);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      stroke(ctx, i * bx, j * by, i * (bx - 13), j * by, 0.76, orange, 1.4);
      stroke(ctx, i * bx, j * by, i * bx, j * (by - 13), 0.76, orange, 1.4);
    }
  for (const p of points) {
    const u = smooth(
      (t - 0.025 - 0.17 * p.d - 0.05 * p.a) / (0.376 + 0.056 * p.c),
    );
    const x0 = (p.a * 2 - 1) * spread,
      y0 = terrain(2 * p.a - 1, p.b);
    const bend = Math.sin(Math.PI * u) * (p.d - 0.5) * 56;
    const x = mix(x0, p.x, u),
      y = mix(y0, p.y, u) + bend;
    const r = mix(0.95 + p.c * 1.95, 3.39, u);
    if (p.c > 0.84 && u < 1) light(ctx, x, y, 16, 0.24 * (1 - u));
    dot(ctx, x, y, r, p.l ? orange : ink, mix(0.43 + 0.56 * p.c, 1, u));
  }
  ctx.font = bold(62);
  const left = ctx.measureText("Shahad").width,
    right = ctx.measureText("Pathan").width;
  const end = (left + right + 16) / 2 + 8;
  label(ctx, "Shahad", -8 - right / 2 - 5, 161, 62, ink, bold);
  label(ctx, "Pathan", 8 + left / 2 - 5, 161, 62, orange, bold);
  // The final data point lands as punctuation.
  const px = mix(121, end, release) + Math.sin(release * Math.PI) * 32;
  const py = mix(56, 178, release) - Math.sin(release * Math.PI) * 30;
  const on = smooth((t - 0.55) / 0.1);
  if (on > 0) {
    light(ctx, px, py, 34, on * (0.28 + 0.55 * Math.sin(release * Math.PI)));
    dot(ctx, px, py, 5.9 * on, orange);
  }
  label(ctx, "AI & DATA SCIENCE    /    GTU ’28", 0, 230, 19, "#c5c3bf", mono);
  ctx.restore();
}
