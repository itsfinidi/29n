// Finding municipalities without the map: the nearest to a point and the search of the map's box. Pure (no DOM), for
// the phone's home (portada.js) and the desktop. A row is portada.json's: [code, name, population, lat, lon, …].

/** What both places (the phone's home and the desktop's search box) say when the location does not work. */
export const MSG = {
  none: "Este navegador no da la ubicación. Escribe el nombre de tu municipio.",
  abroad: "No encontramos ningún municipio cerca de tu ubicación: puede que estés fuera de España. Busca el tuyo por su nombre.",
  denied: "Sin permiso para usar tu ubicación. Escribe el nombre de tu municipio.",
  failed: "No se ha podido saber tu ubicación. Escribe el nombre de tu municipio.",
};

const R_KM = 6371;
const rad = (d) => (d * Math.PI) / 180;
/** No accents, lower case: «Ávila» and «avila» are the same key (main.js's norm). */
export const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** The great-circle distance in km (haversine). */
export function km(lat1, lon1, lat2, lon2) {
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** The k rows nearest to (lat, lon), nearest first, only those at maxKm or less: [{row, km}]. */
export function nearest(rows, lat, lon, k = 6, maxKm = 30) {
  const out = [];
  for (const row of rows) {
    const d = km(lat, lon, row[3], row[4]);
    if (d <= maxKm) out.push({ row, km: d });
  }
  return out.sort((a, b) => a.km - b.km).slice(0, k);
}

/** The rows whose name contains q, as main.js's muniHits: the exact name first, then those that start with it, then
 *  by population. Keys are built once per list of rows. */
const keys = new WeakMap();
export function search(rows, q, limit = 8) {
  q = norm(q.trim());
  if (!q) return [];
  let k = keys.get(rows);
  if (!k) keys.set(rows, (k = rows.map((r) => norm(r[1]))));
  const hits = [];
  rows.forEach((r, i) => { if (k[i].includes(q)) hits.push(i); });
  return hits.sort((a, b) => (k[b] === q) - (k[a] === q) || k[b].startsWith(q) - k[a].startsWith(q) || rows[b][2] - rows[a][2])
    .slice(0, limit).map((i) => rows[i]);
}
