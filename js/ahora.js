// The «Ahora» strip: the next date that matters and the last piece of news, each with its source, from
// data/ahora.json (tools/ahora.py). Painted on the phone's home (#p-ahora), on the Congress screen (#c-ahora) and on
// the desktop (#ahora, in the header once the results are final). When there is no date ahead, or the list has not been
// refreshed for a while, it shows the countdown to the next election instead (a strip that says nothing is worse
// than one that counts). Every date goes by Madrid's calendar.

const DAY = 864e5;
const STALE_DAYS = 10; // a list not refreshed for longer than this is not trusted
const FACT_DAYS = 7; // a «hecho» older than this is no longer «lo último»
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** Madrid's calendar day of `d` as AAAA-MM-DD. */
function madridDay(d) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const g = (t) => p.find((x) => x.type === t).value;
  return `${g("year")}-${g("month")}-${g("day")}`;
}
/** AAAA-MM-DD → days since the epoch (calendar arithmetic, no time zones). */
const days = (s) => Date.parse(`${s}T00:00:00Z`) / DAY;

/** The link to the next election's page: the days left by Madrid's calendar, the same rules as countdown_text()
 *  (tools/elecciones2027.py) in a shorter form; never «Faltan 0» nor a negative count. */
export function nextElection(now = new Date()) {
  const n = Math.round(days("2027-05-23") - days(madridDay(now)));
  return n > 1 ? `Faltan ${n} días para el 23-M` : n === 1 ? "Falta 1 día para el 23-M" : n === 0 ? "Hoy se vota" : "Elecciones del 23-M";
}

let loading = null;
/** data/ahora.json (the day is its cache key), or null when it is missing or broken. Asked once per page. */
export function loadAhora() {
  return (loading ??= fetch(`data/ahora.json?t=${madridDay(new Date())}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => (d && Array.isArray(d.items) ? d : null))
    .catch(() => null));
}

/** The next date ahead, the last fact of the week, and whether the list cannot be trusted (nothing ahead, or old). */
export function pick(data, today) {
  const items = data?.items ?? [];
  const next = items.filter((i) => i.tipo === "cita" && i.fecha >= today).sort((a, b) => a.fecha.localeCompare(b.fecha))[0] ?? null;
  const last = items.filter((i) => i.tipo === "hecho" && days(today) - days(i.fecha) >= 0 && days(today) - days(i.fecha) <= FACT_DAYS)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))[0] ?? null;
  const stale = !next || !data.actualizado || days(today) - days(data.actualizado) > STALE_DAYS;
  return { next, last, stale };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const short = (s) => `${+s.slice(8)} ${MONTHS[+s.slice(5, 7) - 1]}`;
/** Only links the file may carry: https for the sources, «#…» or «/…» inside the site. */
const safe = (u, re) => (typeof u === "string" && re.test(u) ? u : null);

/** Fill `el` with the strip (or the countdown) and show it. */
export function render(el, data, now = new Date()) {
  const today = madridDay(now), { next, last, stale } = pick(data, today);
  el.classList.add("ahora");
  if (stale) {
    el.innerHTML = `<div class="ah-k">Próxima cita</div><a class="ah-count" href="elecciones-2027/">${esc(nextElection(now))}</a>`;
    el.hidden = false;
    return;
  }
  const own = safe(next.enlace, /^(#|\/(?![\/\\]))/);
  const text = `<b>${esc(short(next.fecha))}:</b> ${esc(next.texto)}`;
  const ago = last && (days(today) - days(last.fecha) === 0 ? "Hoy" : days(today) - days(last.fecha) === 1 ? "Ayer" : short(last.fecha));
  const agenda = data.items.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).map((i) => {
    const url = safe(i.url, /^https:\/\//);
    return `<li><span>${esc(short(i.fecha))}</span> ${esc(i.texto)} <em>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(i.fuente)}</a>` : esc(i.fuente)}</em></li>`;
  }).join("");
  el.innerHTML = `<div class="ah-k">Ahora · ${esc(short(today))}</div>`
    + `<div class="ah-next">${own ? `<a href="${esc(own)}">${text}</a>` : text}</div>`
    + `<div class="ah-foot">${last ? `<span class="ah-last">${esc(ago)}: ${esc(last.texto)}</span>` : "<span></span>"}`
    + `<button type="button" class="ah-more" aria-expanded="false">Agenda ›</button></div>`
    + `<ul class="ah-list" hidden>${agenda}</ul>`;
  const more = el.querySelector(".ah-more"), list = el.querySelector(".ah-list");
  more.addEventListener("click", () => {
    list.hidden = !list.hidden;
    more.setAttribute("aria-expanded", String(!list.hidden));
    more.textContent = list.hidden ? "Agenda ›" : "Agenda ‹";
    dispatchEvent(new Event("resize")); // the desktop's legend and card sit under the strip: they follow its height
  });
  el.hidden = false;
}
