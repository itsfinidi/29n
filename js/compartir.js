// «Compartir», «Descargar imagen» and «Descargar para stories» on the pages of a member of the Cortes and of a party: the image
// is drawn here (tarjeta.js) from the page's data (<script id="tarjeta">, tools/tarjetas.py) when somebody goes for it.
const data = JSON.parse(document.getElementById("tarjeta").textContent);
const bar = document.querySelector(".compartir"), say = bar.querySelector("[role=status]");
const url = document.querySelector("link[rel=canonical]").href, made = {};

/** The image of a size as a file; made once. */
const file = (size) => (made[size] ||= import("./tarjeta.js?v=04c4a15310").then((m) => m.draw(data, size))
  .then((cv) => new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("canvas"))), "image/png")))
  .then((b) => new File([b], `${data.fichero}${size === "story" ? "-stories" : ""}.png`, { type: "image/png" }))
  .catch((e) => { delete made[size]; throw e; }));

const tell = (t) => { say.textContent = t; clearTimeout(tell.t); tell.t = setTimeout(() => { say.textContent = ""; }, 5000); };
function save(f) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(f); a.download = f.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function share() {
  const phone = navigator.share && matchMedia("(pointer: coarse)").matches; // on a computer, the link (as the map does)
  if (phone) {
    const f = await file("post").catch(() => null);
    const text = `${data.texto}\n${url}`;
    try {
      await navigator.share(f && navigator.canShare?.({ files: [f] }) ? { files: [f], text } : { title: data.nombre, text: data.texto, url });
      return;
    } catch (e) { if (e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(url); tell("Enlace copiado: al pegarlo sale la imagen"); } catch { prompt("Copia el enlace:", url); }
}
bar.querySelectorAll("button").forEach((b) => {
  const size = b.dataset.tarjeta || "post";
  // drawn as the finger goes down: a phone only shares right after the tap
  for (const e of ["pointerdown", "pointerenter", "focus"]) b.addEventListener(e, () => file(size).catch(() => {}), { once: true });
  b.addEventListener("click", async () => {
    if (!b.dataset.tarjeta) return share();
    b.disabled = true;
    try { save(await file(size)); tell("Imagen descargada"); } catch { tell("No se ha podido crear la imagen"); } finally { b.disabled = false; }
  });
});
