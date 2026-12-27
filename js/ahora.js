// The «Ahora» strip: the next date that matters and the last piece of news, each with its source, from
// data/ahora.json (tools/ahora.py). Painted on the phone's home (#p-ahora), on the Congress screen (#c-ahora) and on
// the desktop (#ahora, in the header once the results are final). When there is no date ahead, or the list has not been
// refreshed for a while, it shows the countdown to the next election instead (a strip that says nothing is worse
// than one that counts). «Agenda ›» opens the whole list in a side panel of its own (openAgenda), the same from the three
// strips. Every date goes by Madrid's calendar.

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

/** The whole list for the agenda: the dates ahead (the nearest first) and what has already happened, dates that have
 *  passed included (the latest first). */
export function split(items, today) {
  const ahead = (i) => i.tipo === "cita" && i.fecha >= today;
  return {
    next: items.filter(ahead).sort((a, b) => a.fecha.localeCompare(b.fecha)),
    past: items.filter((i) => !ahead(i)).sort((a, b) => b.fecha.localeCompare(a.fecha)),
  };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const short = (s) => `${+s.slice(8)} ${MONTHS[+s.slice(5, 7) - 1]}`;
/** Only links the file may carry: https for the sources, «#…» or «/…» inside the site. */
const safe = (u, re) => (typeof u === "string" && re.test(u) ? u : null);

const OWN = /^(#|\/(?![\/\\]))/;

/** The agenda: a side panel (a <dialog>: over the phone's home too, before the map's code arrives; the browser gives it
 *  the focus and closes it with Escape). One per page, filled each time it opens. */
export function openAgenda(data, now = new Date()) {
  const today = madridDay(now), { next, past } = split(data.items, today);
  let box = document.getElementById("agenda");
  if (!box) {
    box = document.createElement("dialog");
    box.id = "agenda";
    box.className = "agenda";
    box.setAttribute("aria-labelledby", "agenda-title");
    // the map's own keys («/», Escape) are not for this panel
    box.addEventListener("keydown", (e) => e.stopPropagation());
    // ✕, outside the panel (the click lands on the dialog itself, its inside is .ag-in), or a link inside the site
    box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".close, a[data-own]")) box.close(); });
    document.body.append(box);
  }
  const row = (i) => {
    const url = safe(i.url, /^https:\/\//), own = safe(i.enlace, OWN), n = days(i.fecha) - days(today);
    const when = n === 0 ? "Hoy" : n === 1 ? "Mañana" : n === -1 ? "Ayer" : "";
    return `<li><time datetime="${esc(i.fecha)}"><b>${esc(short(i.fecha))}</b>${when ? `<span>${when}</span>` : ""}</time>`
      + `<div><p>${own ? `<a href="${esc(own)}" data-own>${esc(i.texto)}</a>` : esc(i.texto)}</p>`
      + `<p class="ag-src">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(i.fuente)}</a>` : esc(i.fuente)}</p></div></li>`;
  };
  const part = (title, list) => (list.length ? `<h3>${title}</h3><ol>${list.map(row).join("")}</ol>` : "");
  box.innerHTML = `<div class="ag-in"><header><h2 id="agenda-title">Agenda</h2>`
    + `<button type="button" class="close" aria-label="Cerrar">✕</button></header>`
    + `<div class="ag-list" tabindex="-1">${part("Lo que viene", next)}${part("Lo último", past)}</div></div>`;
  box.showModal();
}

/** Fill `el` with the strip (or the countdown) and show it. */
export function render(el, data, now = new Date()) {
  const today = madridDay(now), { next, last, stale } = pick(data, today);
  if (el.id === "p-ahora" && document.querySelector(".atlasHero, #atlasLocal")) {
    const week = stale ? [] : split(data.items, today).next.filter(i => days(i.fecha) - days(today) < 7).slice(0, 3);
    el.className = "weekA";
    el.innerHTML = `<div class="atlasTitle"><h2>${week.length ? "Esta semana" : "Próxima cita"}</h2>` +
      `<button id="weekAgenda" class="ah-more" aria-haspopup="dialog">Agenda →</button></div>` +
      (week.map(i => {
        const href = safe(i.enlace, OWN) || safe(i.url, /^https:\/\//);
        const weekday = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][new Date(i.fecha + "T12:00Z").getUTCDay()];
        return `<a ${href ? `href="${esc(href)}"` : ""}><time datetime="${esc(i.fecha)}">${weekday}<b>${esc(i.fecha.slice(-2))}</b></time><span>${esc(i.texto)}</span></a>`;
      }).join("") || `<a class="ah-count" href="elecciones-2027/">23 de mayo de 2027 · ${esc(nextElection(now))}</a>`);
    el.querySelector("button").onclick = () => openAgenda(data || {items: []});
    el.hidden = false;
    return;
  }
  el.classList.add("ahora");
  if (stale) {
    el.innerHTML = `<div class="ah-k">Próxima cita</div><a class="ah-count" href="elecciones-2027/">${esc(nextElection(now))}</a>`;
    el.hidden = false;
    return;
  }
  const own = safe(next.enlace, OWN);
  const text = `<b>${esc(short(next.fecha))}:</b> ${esc(next.texto)}`;
  const ago = last && (days(today) - days(last.fecha) === 0 ? "Hoy" : days(today) - days(last.fecha) === 1 ? "Ayer" : short(last.fecha));
  el.innerHTML = `<div class="ah-k">Ahora · ${esc(short(today))}</div>`
    + `<div class="ah-next">${own ? `<a href="${esc(own)}">${text}</a>` : text}</div>`
    + `<div class="ah-foot">${last ? `<span class="ah-last">${esc(ago)}: ${esc(last.texto)}</span>` : "<span></span>"}`
    + `<button type="button" class="ah-more" aria-haspopup="dialog">Agenda ›</button></div>`;
  el.querySelector(".ah-more").addEventListener("click", () => openAgenda(data));
  el.hidden = false;
}
