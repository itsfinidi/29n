// One request per visit, shared by the home, map and gallery. A failed request can be retried.
let index;
export function loadAnalysis() {
  return index ??= fetch("analisis/index.json", { cache: "no-cache" })
    .then((r) => r.ok ? r.json() : null)
    .catch(() => null)
    .then((data) => {
      if (!data) index = null;
      return data;
    });
}
