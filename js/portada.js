// «Mi pueblo»: the search box, «Usar mi ubicación», the town chosen last time and the ones around,
// from data/portada.json (tools/portada.py) alone. index.html decides before the first paint whether it shows
// (html[data-inicio=portada]: no shared link, no ?sim/?kiosk/?vertical) and asks version.json
// (window.qvmpNoche); here it gives way to the map during a count (the night), without its data or its code, and when
// a town, a street or the map is chosen.
//
// This is also what loads the map (main.js, which index.html does not link): at once when the map opens, and after the
// home is painted when the home does. Measured at 360x640 with 400 kbps and 400 ms of latency (gzip, as GitHub Pages):
// the search answers at 7.8 s this way, at 24 s with the map loading alongside (its 1.5 MB of gzipped data share the
// line); the map itself is not slower for it.
//
// History: the home's entry carries the state {inicio: "portada"}; choosing a town sets #m=<code>, a new entry (state
// null: the map) that main.js's readHash opens, so the phone's Back comes back here. main.js's writeHash keeps the state.
//
// The phone's tabs and both navigation menus are here too.
// The bar shows with html[data-noche=no] (style.css), which only this sets when a link opened the map: never during a
// count, nor in ?sim, ?kiosk and ?vertical (and on a wide screen version.json is not asked for it). «Mi pueblo» and
// «Mapa» push an entry of their own; «Congreso» and «Descubre» an entry #panel=congreso|descubre with the state
// {tab, load} (main.js's readHash opens it; one tab's entry replaces another's), and Back from them closes the panel.
// Its ✕ is Back too, so that no entry is left behind that shows the same map as the one before it.

const root = document.documentElement;
const surface = document.getElementById("map-surface");
if (surface) surface.inert = root.dataset.inicio === "portada";
const NARROW = matchMedia("(max-width: 899px)");
const RECORDING = ["sim", "kiosk", "vertical", "embed"].some((k) => new URLSearchParams(location.search).has(k));
let allowed = root.dataset.inicio === "portada"; // the home may show (a link opened the map: once «Mi pueblo» is chosen)
let gone = false; // the home gave way for good (a count, no data, no code)
let mapLoading = false;
function loadMap() {
  if (!mapLoading) { mapLoading = true; import("./main.js?v=498e473c68"); }
}

/** Show the home, or the map behind it (which then loads, if it had not yet). */
export function show(view) {
  root.dataset.inicio = view === "portada" && allowed ? "portada" : "mapa";
  if (surface) surface.inert = root.dataset.inicio === "portada";
  if (root.dataset.inicio === "mapa") loadMap();
}
if (!allowed) loadMap(); // before anything else: the map does not wait for the home's code
/** The home gives way for good: the map (a count, no data, no code). */
function giveWay() { allowed = false; gone = true; show("mapa"); }
// A real snapshot overrides a missing or stale version.json. The offline placeholder never emits this event.
document.addEventListener("qvmp:count", () => {
  root.dataset.noche = "si";
  stop.abort();
  giveWay();
}, { once: true });

// the home's data and the night, asked at once; its code (cerca.js, model.js: index.html preloads them) alongside
const stop = new AbortController(); // the night: the home's data would share the line with the map's
const json = (url) => fetch(url, { signal: stop.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
let data = null;
const homeData = () => (data ??= Promise.all([json("data/portada.json?v=498e473c68"), json("data/espacios.json?v=498e473c68")]));
if (allowed) homeData();
// the night: index.html asked it for the home; for a link that opened the map, asked here for the bar alone, so only
// on a phone (or once the window narrows)
function night(answer) {
  answer.then((n) => {
    root.dataset.noche = n ? "si" : "no"; // also over index.html's «no» of 3 s without an answer
    if (n && allowed) { stop.abort(); giveWay(); }
  });
}
const askNight = () => night(fetch(`data/version.json?t=${Math.floor(Date.now() / 30e3)}`, { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : null)).then((v) => !!v && (v.progress < 0.999 || !!v.test)).catch(() => false));
if (window.qvmpNoche) night(window.qvmpNoche);
else if (!RECORDING && NARROW.matches) askNight();
else if (!RECORDING) {
  NARROW.addEventListener("change", function narrowed(e) {
    if (!e.matches) return;
    NARROW.removeEventListener("change", narrowed);
    askNight();
  });
}
let nearest, norm, search, space, MSG; // cerca.js and model.js, once imported
// the «Ahora» strip of the home and of the Congress screen: on a phone, here, before the map's code arrives
if (allowed || (NARROW.matches && !RECORDING)) {
  import("./ahora.js?v=498e473c68").then(({ loadAhora, render }) => loadAhora().then((d) => {
    for (const id of ["p-ahora", "c-ahora"]) render(document.getElementById(id), d);
  })).catch(() => {});
}
const code = Promise.all([import("./cerca.js?v=498e473c68"), import("./model.js?v=498e473c68")]).then(([c, m]) => {
  ({ nearest, norm, search, MSG } = c);
  space = m.space;
  return m;
}).catch(() => null); // without them the home cannot work: the map (below)

const $ = (id) => document.getElementById(id);
const KEY = "qvmp.pueblo"; // the INE code of the last town chosen (main.js's select writes it)
const LINK_KEYS = ["m", "v", "z", "panel", "pacto", "mesa"];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** Thousands with a point, also in 4 digits («1.719 habitantes», as the towns' pages; es-ES's Intl leaves «1719»). */
const thousands = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const dec = (x) => (x / 10).toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pm = (x) => `${dec(x)} %`; // ‰ → «82,4 %»
/** A difference in ‰ as pages.points: «6,8 puntos menos». */
const points = (d) => `${dec(Math.abs(d))} ${d > 0 ? "puntos más" : "puntos menos"}`;
const slugify = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); // main.js's slugify, pages.slug

let D = null; // portada.json

// ------------------------------------------------------------------------------------------------- a town in words

const prov = (row) => D.prov[row[0].slice(0, 2)] || ["", ""];
const pageOf = (row) => `resultados/${prov(row)[1]}/${row[10] || slugify(row[1])}/`;
const party = (k) => D.p[k] || ["", "#8c8c8c"];
const firstOf = (row) => (row[9].length >= 2 ? party(row[9][0]) : null);

/** The summary of a town: name, province and population; its first three with % and a bar; the sentences of its page
 *  (tools/pages.py, summary): against 2023 and the turnout; the links to its page and to the map. */
function summary(row) {
  const [code, name, pop, , , t26, t23, w23, s23, top] = row;
  let html = `<h3 class="p-name">${esc(name)}<span>${esc(prov(row)[0])} · ${thousands(pop)} habitantes</span></h3>`;
  const rows = [];
  for (let k = 0; k + 1 < top.length && k < 6; k += 2) rows.push([party(top[k]), top[k + 1]]);
  html += rows.map(([[n, c], s]) => `<div class="p-row"><span class="n"><i style="background:${esc(c)}"></i>${esc(n)}</span><b>${pm(s)}</b>` +
    `<span class="pb"><i style="width:${Math.min(100, s / 10)}%;background:${esc(c)}"></i></span></div>`).join("");
  const out = [];
  const w = w23 >= 0 ? D.p23[w23] : null;
  if (rows.length) {
    // the same «espacio» (data/espacios.json, as the map): «EH Bildu» in 2023 is «EH BILDU» in 2026
    if (w) out.push(space(w, 2023) === space(rows[0][0][0], 2026) ? `También fue la más votada en 2023 (${pm(s23)}).` : `En las generales de 2023 la más votada había sido ${esc(w)} (${pm(s23)}).`);
    if (t26) {
      const d = t23 ? t26 - t23 : null;
      out.push(`Votó el ${pm(t26)} del censo` + (d == null ? "." : `, ${points(d)} que en 2023.`));
    }
  } else if (w) out.push(`En las generales de 2023, la candidatura más votada en ${esc(name)} fue ${esc(w)}, con el ${pm(s23)} de los votos.`);
  if (out.length) html += `<p class="p-says">${out.join(" ")}</p>`;
  return html + `<div class="p-go"><a href="${esc(pageOf(row))}">Página completa</a><a href="#m=${esc(code)}">En el mapa</a></div>`;
}

/** The towns around: name, first party and its %, each a link to it on the map. */
function showNear(title, list) {
  const box = $("p-near");
  box.hidden = !list.length;
  box.innerHTML = list.length ? `<h3>${esc(title)}<span>más votada</span></h3><ul>${list.map(({ row }) => {
    const f = firstOf(row);
    return `<li><a href="#m=${esc(row[0])}">${esc(row[1])}</a>` +
      (f ? `<span><i style="background:${esc(f[1])}"></i>${esc(f[0])} ${pm(row[9][1])}</span>` : "") + "</li>";
  }).join("")}</ul>` : "";
}
const neighbours = (row) => nearest(D.m, row[3], row[4], 7).filter((x) => x.row !== row).slice(0, 6);

/** «Tu pueblo»: the town given (just chosen in the search), or the one remembered from last time. */
function showMine(row = null) {
  if (!row) {
    if (!new URLSearchParams(location.search).has("pueblo")) return;
    let code = null;
    try { code = localStorage.getItem(KEY); } catch { /* blocked: no town remembered */ }
    row = code && D.m.find((r) => r[0] === code);
  }
  $("p-mine").hidden = !row;
  if (!row) return;
  $("p-mine").innerHTML = summary(row);
  showNear(`Cerca de ${row[1]}`, neighbours(row));
}

// ------------------------------------------------------------------------------------------------- the search

/** A town chosen in the search: its summary right here, without waiting for the map (2.3 MB: seconds on a slow line),
 *  remembered as «tu pueblo» for the next visit. Its «En el mapa» (#m=<code>) opens it on the map, the home behind
 *  Back. */
function pick(row) {
  try { localStorage.setItem(KEY, row[0]); } catch { /* blocked: shown now, not remembered */ }
  hits = [];
  $("p-results").hidden = true;
  $("p-search").value = row[1];
  $("p-search").blur(); // the phone's keyboard goes, the summary shows
  here.hidden = true; // one summary at a time (as the location does)
  status.textContent = "";
  showMine(row);
  $("p-mine").scrollIntoView({ block: "start" });
}

/** The map, on its own entry of the history ({inicio: "mapa"}): Back comes back to the home. */
function toMap() {
  history.pushState({ inicio: "mapa" }, "", "#v=winner");
  show("mapa");
  window.qvmp?.map.reset();
  dispatchEvent(new HashChangeEvent("hashchange"));
}

/** A street («Mayor 12, Zaragoza»): the map's search box, which knows the streets (main.js, sections.js). */
function street(q) {
  $("p-results").hidden = true;
  toMap();
  const go = () => {
    const box = $("search");
    box.value = q;
    box.dispatchEvent(new Event("input"));
    box.focus();
  };
  if (window.qvmp?.ready) go(); else document.addEventListener("qvmp:ready", go, { once: true });
}

let hits = [], hitAt = 0;
function find() {
  const q = $("p-search").value.trim(), box = $("p-results");
  hitAt = 0;
  if (norm(q).length < 2 || !D) { box.hidden = true; hits = []; return; }
  if (q.includes(",")) {
    hits = [];
    box.innerHTML = `<button type="button" class="street" data-street>Buscar «${esc(q)}» en el mapa</button>`;
  } else {
    hits = search(D.m, q, 8);
    box.innerHTML = hits.map((r, k) => `<button type="button" data-k="${k}">${esc(r[1])}<span> · ${esc(prov(r)[0])}</span></button>`).join("") ||
      `<p class="p-none">Ningún municipio se llama así. Para una calle: «calle y número, municipio».</p>`;
  }
  box.hidden = false;
}
$("p-search").addEventListener("input", find);
function submitSearch() {
  const q = $("p-search").value.trim();
  if (q.includes(",")) street(q);
  else if (hits.length) pick(hits[hitAt]);
  else $("p-search").focus();
}
$("p-submit")?.addEventListener("click", submitSearch);
$("p-search").addEventListener("keydown", (e) => {
  if (hits.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
    e.preventDefault();
    hitAt = (hitAt + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length;
    const box = $("p-results");
    box.hidden = false;
    const buttons = box.querySelectorAll("button");
    buttons.forEach((b, i) => b.classList.toggle("on", i === hitAt));
    buttons[hitAt].scrollIntoView({ block: "nearest" });
  }
  if (e.key === "Enter") submitSearch();
  if (e.key === "Escape") $("p-results").hidden = true;
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".p-find")) $("p-results").hidden = true;
});
$("p-results").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-street")) street($("p-search").value.trim());
  else pick(hits[+b.dataset.k]);
});

// ------------------------------------------------------------------------------------------------- the location

const geo = $("p-geo"), status = geo.querySelector(".p-status"), here = geo.querySelector(".p-here");
function say(text, focus = true) {
  status.textContent = text;
  if (focus) $("p-search").focus();
}
geo.querySelector(".p-geo-btn").addEventListener("click", () => {
  here.hidden = true;
  if (!navigator.geolocation) return say(MSG.none);
  if (!D) return say("Un momento: aún se están cargando los municipios.", false);
  say("Buscando el municipio más cercano…", false);
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    // only here, in this browser: the position is neither kept nor sent anywhere
    const list = nearest(D.m, coords.latitude, coords.longitude, 7);
    if (!list.length) {
      showNear("", []);
      return say(MSG.abroad);
    }
    const row = list[0].row;
    say("", false);
    here.innerHTML = `<p class="p-ask">¿Estás en ${esc(row[1])}?</p>` + summary(row) +
      `<button type="button" class="p-other">No, buscar otro municipio</button>`;
    here.hidden = false;
    here.querySelector(".p-other").onclick = () => $("p-search").focus();
    $("p-mine").hidden = true; // one summary at a time
    showNear("Cerca de ti", list.slice(1));
  }, (err) => {
    say(err.code === err.PERMISSION_DENIED ? MSG.denied
      : MSG.failed);
  }, { timeout: 15000, maximumAge: 10 * 60e3 });
});

// ------------------------------------------------------------------------------------------------- the latest articles

async function posts() {
  if ($("storiesA")) return; // the blog generator already included the cover
  try {
    const d = await import("./analisis.js?v=498e473c68").then((m) => m.loadAnalysis());
    if (d?.boletin) document.querySelectorAll("[data-newsletter]").forEach((el) => el.hidden = false);
    const list = (d?.posts || []).slice(0, 2);
    if (!list.length) return;
    $("p-posts").innerHTML = list.map((p) => `<a class="p-post" href="analisis/${esc(p.slug)}/">` +
      `<img src="${esc(p.thumb)}" alt="" loading="lazy" onerror="this.remove()"><span><b>${esc(p.title)}</b><span>${esc(p.date_text)}</span></span></a>`).join("");
    $("p-posts").hidden = false;
  } catch { /* no articles: the block stays hidden */ }
}

// ------------------------------------------------------------------------------------------------- start

/** The home, on screen: the map behind closes its card and its panel, and the home shows the town chosen there. */
function home() {
  window.qvmp?.deselect?.();
  window.qvmp?.closePanels?.();
  if (D && here.hidden) showMine();
}
addEventListener("popstate", (e) => {
  if (e.state?.sections) return openSections(e.state.sections);
  if (sections?.open || afterMenu) {
    sections.close();
    const go = afterMenu;
    afterMenu = null;
    return go?.();
  }
  show(e.state?.inicio === "portada" ? "portada" : "mapa");
  if (root.dataset.inicio === "portada") return home(); // back from a town
  // back from «Congreso» or «Descubre» (or any entry without a panel of its own): the panel closes
  const h = new URLSearchParams(location.hash.slice(1));
  if (!["panel", "pacto", "mesa"].some((k) => h.has(k))) window.qvmp?.closePanels?.();
});
// a shared link typed or followed while the home is on (some browsers give no popstate for a hash): the map
addEventListener("hashchange", () => {
  const h = new URLSearchParams(location.hash.slice(1));
  if (LINK_KEYS.some((k) => h.has(k))) show("mapa");
});

let started = false;
/** The home's data, then its blocks; at once, or when «Mi pueblo» is chosen after a link opened the map. */
function start() {
  if (started) return;
  started = true;
  Promise.all([homeData(), code]).then(([[d, spaces], model]) => {
    if (!d?.m?.length || !spaces || !model) return giveWay();
    model.setSpaces(spaces);
    D = d;
    showMine();
    find(); // what was typed before the data arrived
    // painted: now the rest, which would have shared the line with portada.json
    requestAnimationFrame(() => setTimeout(() => { loadMap(); posts(); }));
  });
}
if (allowed) {
  history.replaceState({ inicio: "portada" }, "");
  start();
}

// ------------------------------------------------------------------------------------------------- the tabs

const PANELS = { congreso: ["drawer", "pact", "mesa"], descubre: ["discover", "rank", "size", "age", "thread"] };
const isOpen = (id) => !$(id).hidden;
function currentTab() {
  if (root.dataset.inicio === "portada") return "pueblo";
  return Object.keys(PANELS).find((t) => PANELS[t].some(isOpen)) || "mapa";
}

/** «Mi pueblo»: return to the editorial home, except during a count or recording. */
function mine() {
  if (new URLSearchParams(location.search).has("pueblo")) {
    location.assign("/");
    return;
  }
  if (!RECORDING && !gone && root.dataset.noche !== "si" &&
      (allowed || root.dataset.noche === "no" || document.body.classList.contains("final"))) {
    if (root.dataset.inicio !== "portada") history.pushState({ inicio: "portada" }, "", location.pathname + location.search);
    allowed = true;
    // On a direct desktop link the map itself already checked the count.
    if (document.body.classList.contains("final")) root.dataset.noche ??= "no";
    start();
    show("portada");
    $("portada").scrollTop = 0;
    document.querySelector("#portada .atlasLogo, #p-search")?.focus({ preventScroll: true });
    return home();
  }
  let code = null;
  try { code = localStorage.getItem(KEY); } catch { /* blocked: no town remembered */ }
  if (code) location.hash = `m=${code}`;
  else {
    show("mapa");
    const go = () => $("search").focus();
    if (window.qvmp?.ready) go(); else document.addEventListener("qvmp:ready", go, { once: true });
  }
}
// the entries of «Congreso» and «Descubre» carry this page's mark: after a reload, their ✕ is not a Back out of the site
const LOAD = Math.random().toString(36).slice(2);
const onTab = () => !!history.state?.tab && history.state.load === LOAD;
const anyOpen = () => Object.values(PANELS).flat().some(isOpen);
function goTab(t) {
  if (t === "pueblo") return mine();
  if (t === "mapa") {
    if (root.dataset.inicio === "portada") toMap();
    else if (onTab() && anyOpen() && !history.state.home) history.back(); // the map before the tab's entry
    else {
      // opened from the home: its entry becomes the map's (Back still goes home)
      if (onTab()) history.replaceState({ inicio: "mapa" }, "", location.pathname + location.search);
      window.qvmp?.closePanels?.(true);
    }
    return;
  }
  if (isOpen(PANELS[t][0])) return;
  const home = onTab() ? history.state.home : root.dataset.inicio === "portada";
  const entry = [{ tab: t, load: LOAD, home }, "", `#panel=${t}`];
  if (onTab()) history.replaceState(...entry); else history.pushState(...entry);
  show("mapa");
  dispatchEvent(new HashChangeEvent("hashchange")); // main.js's readHash: the drawer, or Descubre (and here: the map)
}
// ✕ on a panel a tab opened: Back, to the entry before it (the panel's own handler would leave the tab's entry behind)
document.addEventListener("click", (e) => {
  if (!e.target.closest?.(".drawer > .close") || !onTab()) return;
  e.stopPropagation();
  history.back();
}, true);
// The menu has its own entry. Back closes it without leaving a town or panel.
const sections = $("sections");
let afterMenu = null;
function openSections(name) {
  const courts = name === "cortes";
  $("sections-title").textContent = courts ? "Cortes" : "Todas las secciones";
  sections.querySelectorAll("section").forEach((s) => s.hidden = courts && !s.classList.contains("cortes"));
  sections.showModal();
  sections.scrollTop = 0;
}
function closeSections(link) {
  // Remove the menu entry before following a link, so Back returns to the view underneath.
  afterMenu = () => {
    if (link?.dataset.tab) goTab(link.dataset.tab);
    else if (link) location.assign(link.href);
  };
  sections.close();
  history.back();
}
sections?.addEventListener("keydown", (e) => e.stopPropagation());
sections?.addEventListener("cancel", (e) => { e.preventDefault(); closeSections(); });
sections?.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  const link = e.target.closest("a");
  if (!link && e.target !== sections && !e.target.closest("button")) return;
  e.preventDefault();
  closeSections(link);
});
document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-menu]");
  if (trigger && sections) {
    history.pushState({ ...history.state, sections: trigger.dataset.menu }, "");
    openSections(trigger.dataset.menu);
    return;
  }
  const a = e.target.closest(":is(#tabbar, .site-nav, #portada) [data-tab]");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  goTab(a.dataset.tab);
});

const tabs = [...$("tabbar").querySelectorAll("[data-tab]")];
function mark() {
  const t = currentTab();
  for (const b of tabs) if (b.dataset.tab === (t === "pueblo" ? "pueblo" : "mapa")) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
}
const watch = new MutationObserver(mark);
watch.observe(root, { attributes: true, attributeFilter: ["data-inicio"] });
for (const id of Object.values(PANELS).flat()) watch.observe($(id), { attributes: true, attributeFilter: ["hidden"] });
mark();
