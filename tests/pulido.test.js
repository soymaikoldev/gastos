// OC-003 M7–M11: pulido de interfaz (datos falsos; hoy = 05-12).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { abrirApp, githubFalso, hasta } = require("./app.js");

const g = (id, d, cat = "antojos", amt = 100) => ({ id, d, t: 1, amt, cur: "Bs", cat, note: "", r: 100 });
const doc = (expenses, extra = {}) => ({ rate: 100, quick: [], budget: 0, cats: [{ id: "antojos", label: "Antojos" }], expenses, ...extra });
const plano = s => s.replace(/\s+/g, " ");

test("M7: primera vez sin conexión, el botón dice 'Reintentar' y reintenta (no pide el token)", async () => {
  const gh = githubFalso(doc([g("a", "2026-12-05")]));
  const real = gh.fetch; let caido = true;
  gh.fetch = (...a) => (caido ? Promise.reject(new TypeError("Failed to fetch")) : real(...a));
  const app = abrirApp(gh, { hoy: "2026-12-05" });
  await hasta(() => app('$("#gate").hidden === false && $("#gate-msg").textContent.includes("Sin conexión")'));
  assert.equal(app('$("#gate-btn").textContent'), "Reintentar");
  caido = false;
  app('$("#gate-btn").onclick()');
  await hasta(() => app("data !== null"));
  assert.equal(app('$("#tok").open'), false, "no abrió la ventana del token");
});

test("M7: sin token, el botón sigue siendo 'Conectarme' y pide el token", async () => {
  const app = abrirApp(githubFalso(doc([])), { hoy: "2026-12-05" });
  app('ls.del("hub.token"); token = null; load()');
  assert.equal(app('$("#gate-btn").textContent'), "Conectarme");
});

test("M8: un pago de deuda en la lista dice que no suma al día", async () => {
  const app = abrirApp(githubFalso(doc([g("a", "2026-12-05"), g("b", "2026-12-05", "deudas", 5000)])), { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  app("verHistorial()");
  const h = plano(app('$("#h-body").innerHTML'));
  assert.equal((h.match(/no suma al día/g) || []).length, 1, "solo la fila de la deuda lleva la marca");
});

test("M10: al abrir el historial el foco va al título, no al botón ‹", async () => {
  const app = abrirApp(githubFalso(doc([g("a", "2026-12-05")])), { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  app('$("#h-title").focus = () => { document.activeElement = $("#h-title"); }; verHistorial()');
  assert.equal(app('document.activeElement === $("#h-title")'), true);
});

test("M11: categorías, rápidos y filas se alcanzan con teclado y tienen nombre", async () => {
  const app = abrirApp(githubFalso(doc([g("a", "2026-12-05")], { quick: [{ id: "q1", amt: 1000, cur: "Bs", cat: "antojos", note: "Saldo" }] })), { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  const h = plano(app('document.querySelector("#app").innerHTML'));
  for (const [que, re] of [["categoría", /<span class="cat[^"]*"[^>]*>/g], ["rápido", /<span class="q"[^>]*>/g], ["fila", /<div class="row"[^>]*>/g]]) {
    const tags = h.match(re) || [];
    assert.ok(tags.length, "hay " + que);
    for (const t of tags) assert.match(t, /role="button"[^>]*tabindex="0"|tabindex="0"[^>]*role="button"/, que + " sin teclado: " + t);
  }
  assert.match(h, /<div class="row"[^>]*aria-label="Editar: Antojos/);
});

test("M11: todos los campos tienen etiqueta o aria-label", async () => {
  const app = abrirApp(githubFalso(doc([g("a", "2026-12-05")], { budget: 200 })), { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  const html = app('document.querySelector("#app").innerHTML') + fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const t of html.match(/<input\b[^>]*>/g)) {
    const id = (t.match(/id="([^"]+)"/) || [])[1];
    const conLabel = id && new RegExp(`<label[^>]*for="${id}"`).test(html);
    assert.ok(/aria-label="/.test(t) || conLabel, "campo sin nombre: " + t.slice(0, 80));
  }
});

test("M9: el nombre de un rápido largo se corta con '…' (CSS)", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  assert.match(css, /\.q-lab\{[^}]*text-overflow:ellipsis/);
});
