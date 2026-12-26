// The images to share a member of the Cortes or a party: one drawing for every size (4:5, 9:16 and the 1200×630 of a
// shared link). The same template for everybody; a party's colour only marks the party. The chamber's photo goes
// whole and with its credit; without one, the initials. What they earn always with its year, its split and its source.
// The data comes from tools/tarjetas.py, in the page (compartir.js draws it when asked) and for the shared link's picture
// (painted there with this same code).
import { BRAND_FONT, brandReady, paintSignature } from "./brand.js?v=140e273fd6";

const SANS = '"Inter","Segoe UI",system-ui,sans-serif';
const INK = "#eef2f7", MUTED = "#93a3b8", FAINT = "#76879d", LINE = "rgba(160,185,215,.18)", PANEL = "#0f1c2c";
export const SIZES = { post: [1080, 1350], story: [1080, 1920], og: [1200, 630] };
const nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ".");

const text = (ctx, s, x, y, font, color, max) => { ctx.font = font; ctx.fillStyle = color; ctx.fillText(s, x, y, max); return ctx.measureText(s).width; };
const box = (ctx, x, y, w, h, r, fill, line) => {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke(); }
};
/** `s` in lines of at most `w`, at the largest size (from `max` down to `min`) that takes `lines` lines or fewer. */
function fit(ctx, s, w, lines, max, min, font) {
  for (let size = max; ; size -= 2) {
    ctx.font = font(size);
    const out = [];
    for (const word of s.split(" ")) {
      const last = out.at(-1);
      if (last && ctx.measureText(`${last} ${word}`).width <= w) out[out.length - 1] = `${last} ${word}`; else out.push(word);
    }
    if ((out.length <= lines && out.every((l) => ctx.measureText(l).width <= w)) || size <= min) return { size, lines: out };
  }
}
function ground(ctx, W, H, color) {
  const g = ctx.createRadialGradient(W * 0.75, H * 0.15, 0, W * 0.75, H * 0.15, Math.max(W, H));
  g.addColorStop(0, "#12233a"); g.addColorStop(1, "#07101a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = color; ctx.fillRect(0, 0, 14, H);
}
function portrait(ctx, d, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.clip();
  if (d.img) { // whole: the frame takes the photo's shape, nothing is cut
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(d.img, x, y, w, h);
  } else {
    ctx.fillStyle = d.color; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(8,17,28,.38)"; ctx.fillRect(x, y, w, h);
    ctx.textAlign = "center";
    text(ctx, d.iniciales, x + w / 2, y + h / 2 + w * 0.14, `800 ${w * 0.4}px ${BRAND_FONT}`, "#ffffff");
  }
  ctx.restore();
}
const frame = (d, h) => [d.img ? (h * d.img.naturalWidth) / d.img.naturalHeight : h * 0.75, h];

/** What they earn: the figure, its two parts as a bar and what it is. Returns its bottom. */
function salary(ctx, d, x, y, w, k = 1) {
  const s = d.sueldo, h = 372 * k;
  box(ctx, x, y, w, h, 22, PANEL, LINE);
  text(ctx, s.titulo.toUpperCase(), x + 36, y + 58 * k, `700 ${23 * k}px ${SANS}`, MUTED);
  const n = text(ctx, `${nf(s.anual)} €`, x + 34, y + 180 * k, `800 ${124 * k}px ${BRAND_FONT}`, "#ffffff");
  text(ctx, "sueldo y gastos", x + 34 + n + 24, y + 180 * k, `600 ${30 * k}px ${SANS}`, MUTED);
  const bx = x + 36, bw = w - 72, by = y + 216 * k, total = s.partes.reduce((a, p) => a + p[1], 0), greys = ["#dfe7f1", "#8fa2ba", "#5b6f89"];
  const bold = `700 ${23 * k}px ${SANS}`, thin = `500 ${23 * k}px ${SANS}`, wide = (t, f) => { ctx.font = f; return ctx.measureText(t).width; };
  const parts = s.partes.map(([name, v], i) => ({ name, v: `${nf(v)} €`, w: (bw * v) / total, c: greys[i] }));
  parts.forEach((p) => { p.need = wide(`${p.name}  `, thin) + wide(p.v, bold); });
  const tight = parts.some((p) => p.need + 20 > p.w); // a cargo's part can be narrower than its text: each with its square
  const room = (bw - parts.reduce((a, p) => a + p.need + 28, 0)) / Math.max(1, parts.length - 1);
  let at = bx, lx = bx;
  parts.forEach((p, i) => {
    ctx.fillStyle = p.c; ctx.fillRect(at, by, p.w - (i < parts.length - 1 ? 4 : 0), 16 * k);
    let tx = at;
    if (tight) { ctx.fillRect(lx, by + 38 * k, 16 * k, 16 * k); tx = lx + 28; lx += p.need + 28 + room; }
    text(ctx, p.name, tx, by + 54 * k, thin, MUTED);
    text(ctx, p.v, tx + wide(`${p.name}  `, thin), by + 54 * k, bold, INK);
    at += p.w;
  });
  text(ctx, s.nota, x + 36, y + 332 * k, `500 ${23 * k}px ${SANS}`, INK, w - 72);
  return y + h;
}
function foot(ctx, W, H, lines, bottom = 34) {
  lines.forEach((l, i) => text(ctx, l, 56, H - bottom - 26 * (lines.length - 1 - i), `400 19px ${SANS}`, FAINT, W - 420));
  paintSignature(ctx, "quevotamipueblo.com", W - 56, H - bottom, 25);
}

function persona(ctx, d, W, H) {
  const X = 56, w = W - 112, story = H > 1500;
  let y = story ? 270 : 84;
  text(ctx, d.camara.toUpperCase() + " · ELECCIONES GENERALES 29 NOV 2026", X, y, `700 23px ${SANS}`, MUTED, w);
  const f = fit(ctx, d.nombre, w, 2, story ? 116 : 104, 60, (z) => `800 ${z}px ${BRAND_FONT}`);
  y += f.size * 0.95 + 14;
  f.lines.forEach((l, k) => text(ctx, l, X - 3, y + k * f.size * 1.04, `800 ${f.size}px ${BRAND_FONT}`, INK));
  y += (f.lines.length - 1) * f.size * 1.04;
  const [pw, ph] = frame(d, (story ? 400 : 344) * (d.sueldo ? 1 : 1.35)), k = story ? 1.12 : 1, end = H - (story ? 250 : 40) - 26 * d.fuentes.length;
  const spare = Math.max(0, end - y - ph - (d.sueldo ? 372 * k : 0)), gap = Math.min(story ? 110 : 96, spare / 3);
  y += gap + 8;
  portrait(ctx, d, X, y, pw, ph);
  // beside the photo: party, place, votes
  const fx = X + pw + 44, fw = W - 56 - fx, rows = [["PARTIDO", d.partido, d.color], ...d.filas], rh = ph / rows.length;
  rows.forEach(([k, v, c], i) => {
    const ry = y + i * rh;
    if (i) { ctx.fillStyle = LINE; ctx.fillRect(fx, ry, fw, 2); }
    text(ctx, k, fx, ry + rh * 0.36, `700 20px ${SANS}`, MUTED);
    if (c) { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(fx, ry + rh * 0.55, 26, 26, 5); ctx.fill(); }
    const v1 = fit(ctx, v, fw - (c ? 40 : 0), 1, 40, 24, (z) => `700 ${z}px ${SANS}`);
    text(ctx, v, fx + (c ? 40 : 0), ry + rh * 0.55 + 25, `700 ${v1.size}px ${SANS}`, INK, fw - (c ? 40 : 0));
  });
  y += ph + gap - 8;
  if (d.sueldo) salary(ctx, d, X, y, w, k);
  foot(ctx, W, H, d.fuentes, story ? 250 : 40);
}

function personaOg(ctx, d, W, H) {
  const X = 64, [pw, ph] = frame(d, 300), nx = X + pw + 44, w = W - 56 - nx;
  portrait(ctx, d, X, 64, pw, ph);
  text(ctx, d.camara.toUpperCase(), nx, 88, `700 22px ${SANS}`, MUTED);
  const f = fit(ctx, d.nombre, w, 2, 76, 44, (z) => `800 ${z}px ${BRAND_FONT}`);
  f.lines.forEach((l, k) => text(ctx, l, nx - 2, 88 + 14 + f.size * (0.95 + k * 1.04), `800 ${f.size}px ${BRAND_FONT}`, INK));
  const y = 88 + 14 + f.size * (0.95 + (f.lines.length - 1) * 1.04) + 58;
  ctx.fillStyle = d.color; ctx.beginPath(); ctx.roundRect(nx, y - 24, 26, 26, 5); ctx.fill();
  text(ctx, `${d.partido} · ${d.lugar}`, nx + 40, y, `600 32px ${SANS}`, INK, w - 40);
  ctx.fillStyle = LINE; ctx.fillRect(X, 402, W - 56 - X, 2);
  if (d.sueldo) {
    const n = text(ctx, `${nf(d.sueldo.anual)} €`, X - 2, 508, `800 100px ${BRAND_FONT}`, "#ffffff"), nx2 = X + n + 24, nw = W - 56 - nx2;
    text(ctx, `al año en sueldo y gastos (${d.sueldo.anio})`, nx2, 470, `700 28px ${SANS}`, INK, nw);
    const nota = fit(ctx, d.sueldo.nota, nw, 1, 23, 17, (z) => `500 ${z}px ${SANS}`);
    text(ctx, d.sueldo.nota, nx2, 508, `500 ${nota.size}px ${SANS}`, MUTED, nw);
  } else {
    const [k, v] = d.filas.at(-1), z = fit(ctx, v, W - 56 - X, 1, 64, 30, (q) => `800 ${q}px ${BRAND_FONT}`).size;
    text(ctx, k, X, 444, `700 22px ${SANS}`, MUTED);
    text(ctx, v, X - 2, 508, `800 ${z}px ${BRAND_FONT}`, "#ffffff", W - 56 - X);
  }
  const from = d.sueldo ? d.fuentes.filter((l) => !l.startsWith("Votos")) : d.fuentes; // only of what it says
  from.forEach((l, i) => text(ctx, l, X, H - 40 - 25 * (from.length - 1 - i), `400 18px ${SANS}`, FAINT, W - 480));
  paintSignature(ctx, "quevotamipueblo.com", W - 56, H - 38, 25);
}

/** Its seats of a chamber's, with the majority if it is said. */
function seats(ctx, d, X, y, w, h, size) {
  const { n, de, texto, mayoria } = d.barra;
  ctx.fillStyle = "rgba(255,255,255,.09)"; ctx.fillRect(X, y, w, h);
  ctx.fillStyle = d.color; ctx.fillRect(X, y, Math.max(4, (w * n) / de), h);
  text(ctx, texto, X, y + h + size * 1.7, `600 ${size}px ${SANS}`, INK);
  if (!mayoria) return;
  ctx.fillStyle = "#ffffff"; ctx.fillRect(X + (w * mayoria) / de - 2, y - 10, 4, h + 20);
  ctx.textAlign = "right"; text(ctx, `${mayoria}, mayoría absoluta`, X + w, y + h + size * 1.7, `500 ${size}px ${SANS}`, MUTED); ctx.textAlign = "left";
}
function partido(ctx, d, W, H) {
  const X = 56, w = W - 112, story = H > 1500, bottom = story ? 250 : 40;
  let y = story ? 270 : 84;
  text(ctx, "CONGRESO Y SENADO · ELECCIONES GENERALES 29 NOV 2026", X, y, `700 23px ${SANS}`, MUTED, w);
  const f = fit(ctx, d.nombre, w, 2, 132, 54, (z) => `800 ${z}px ${BRAND_FONT}`);
  y += f.size * 0.92 + 26;
  f.lines.forEach((l, k) => text(ctx, l, X - 4, y + k * f.size, `800 ${f.size}px ${BRAND_FONT}`, INK));
  y += (f.lines.length - 1) * f.size + 54;
  if (d.completo) { text(ctx, d.completo, X, y, `500 30px ${SANS}`, MUTED, w); y += 50; }
  const rows = Math.ceil(d.cifras.length / 2), used = 168 * rows + 42 + 146 + 48 + Math.ceil(d.top.length / 2) * 66;
  const air = Math.max(0, Math.min(story ? 110 : 60, (H - bottom - 90 - y - used) / 3));
  if (story) y += air / 2;
  d.cifras.forEach(([v, k], i) => {
    const cw = (w - 20) / 2, cx = X + (i % 2) * (cw + 20), cy = y + Math.floor(i / 2) * 168;
    box(ctx, cx, cy, cw, 148, 20, PANEL, LINE);
    text(ctx, v, cx + 28, cy + 84, `800 70px ${BRAND_FONT}`, "#ffffff", cw - 56);
    text(ctx, k, cx + 30, cy + 122, `500 24px ${SANS}`, MUTED, cw - 60);
  });
  y += rows * 168 + 42 + air;
  seats(ctx, d, X, y, w, 34, 24);
  y += 146 + air;
  text(ctx, d.top_k.toUpperCase(), X, y, `700 21px ${SANS}`, MUTED);
  y += 48;
  d.top.forEach(([name, n, of], i) => {
    const cw = (w - 48) / 2, cx = X + (i % 2) * (cw + 48), cy = y + Math.floor(i / 2) * 66;
    text(ctx, name, cx, cy, `600 27px ${SANS}`, INK, cw - 130);
    ctx.textAlign = "right"; text(ctx, `${n} de ${of}`, cx + cw, cy, `700 27px ${SANS}`, INK); ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255,255,255,.09)"; ctx.fillRect(cx, cy + 14, cw, 8);
    ctx.fillStyle = d.color; ctx.fillRect(cx, cy + 14, (cw * n) / of, 8);
  });
  foot(ctx, W, H, d.fuentes, bottom);
}
function partidoOg(ctx, d, W, H) {
  const X = 64, w = W - 56 - X;
  text(ctx, "ELECCIONES GENERALES 29 NOV 2026", X, 88, `700 22px ${SANS}`, MUTED);
  const font = (z) => `800 ${z}px ${BRAND_FONT}`;
  let f = fit(ctx, d.nombre, w, 1, 112, 80, font);
  if (f.lines.length > 1) f = fit(ctx, d.nombre, w, 2, 74, 44, font); // over the figures' line in any case
  let y = 104 + f.size * 0.92;
  f.lines.forEach((l, k) => text(ctx, l, X - 3, y + k * f.size, `800 ${f.size}px ${BRAND_FONT}`, INK));
  y += (f.lines.length - 1) * f.size + 46;
  if (d.completo && f.lines.length === 1) text(ctx, d.completo, X, y, `500 28px ${SANS}`, MUTED, w);
  const cw = (w - 20 * (d.cifras.length - 1)) / d.cifras.length;
  d.cifras.forEach(([v, k], i) => {
    const cx = X + i * (cw + 20);
    ctx.fillStyle = LINE; ctx.fillRect(cx, 300, cw, 2);
    text(ctx, v, cx, 362, `800 52px ${BRAND_FONT}`, "#ffffff", cw);
    text(ctx, k, cx, 394, `500 22px ${SANS}`, MUTED, cw);
  });
  seats(ctx, d, X, 444, w, 26, 22);
  d.fuentes.slice(0, 2).forEach((l, i, a) => text(ctx, l, X, H - 40 - 25 * (a.length - 1 - i), `400 18px ${SANS}`, FAINT, W - 480));
  paintSignature(ctx, "quevotamipueblo.com", W - 56, H - 38, 25);
}

/** The canvas of a card: `d.tipo` «persona» or «partido», `size` a key of SIZES. */
export async function draw(d, size = "post") {
  await brandReady;
  if (d.foto) { const img = new Image(); img.src = d.foto; d = { ...d, img: await img.decode().then(() => img, () => null) }; }
  const [W, H] = SIZES[size], cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ground(ctx, W, H, d.color);
  (d.tipo === "partido" ? (size === "og" ? partidoOg : partido) : size === "og" ? personaOg : persona)(ctx, d, W, H);
  return cv;
}
