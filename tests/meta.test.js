// R9 (OC-002 D): meta del apartamento (datos falsos; tasa 100 → 6000 Bs = $60).
const test = require("node:test");
const assert = require("node:assert/strict");
const { abrirApp, githubFalso, hasta } = require("./app.js");

const g = (id, cat, amt, d = "2026-12-03") => ({ id, d, t: 1, amt, cur: "Bs", cat, note: "", r: 100 });
const META = { name: "Apartamento", total: 10000, saved: 2500, monthly: 300 };

async function abrir(goal, expenses = [g("b", "antojos", 6000), g("s", "datos", 1000)]) {
  const gh = githubFalso({ rate: 100, quick: [], budget: 0, goal, cats: [{ id: "antojos", label: "Antojos" }, { id: "datos", label: "Datos" }], expenses });
  const app = abrirApp(gh, { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  app.html = () => app('document.querySelector("#app").innerHTML').replace(/\s+/g, " ");
  app.gh = gh;
  return app;
}

test("sin meta: invita a crearla", async () => {
  const app = await abrir(undefined);
  assert.match(app.html(), /id="meta-crear"/);
});

test("con meta: avance 25 % y el gasto traducido a días de ahorro ($60 ÷ $10 por día = 6 días)", async () => {
  const h = (await abrir(META)).html();
  assert.match(h, /Apartamento/);
  assert.match(h, /\$2,500\.00 de \$10,000\.00/);
  assert.match(h, /25%/);
  assert.match(h, /Antojos de este mes = <b>6 días<\/b> de ahorro/);
});

test("los pagos de deudas no cuentan como 'la categoría con más gasto'", async () => {
  const h = (await abrir(META, [g("b", "antojos", 6000), g("i", "deudas", 90000)])).html();
  assert.match(h, /Antojos de este mes = <b>6 días<\/b>/);
});

test("sin ahorro mensual: no inventa días", async () => {
  assert.doesNotMatch((await abrir({ ...META, monthly: 0 })).html(), /días<\/b> de ahorro/);
});

test("crear la meta desde la ventana: se guarda en GitHub", async () => {
  const app = await abrir(undefined);
  app("abrirMeta()");
  for (const [id, v] of [["m-name", "Apartamento"], ["m-total", "10.000"], ["m-saved", "2500"], ["m-monthly", "300"]]) app(`document.querySelector("#${id}").value = "${v}"`);
  app("guardarMeta()");
  await hasta(() => app.gh.doc.goal);
  assert.deepEqual(app.gh.doc.goal, META);
});

test("meta sin monto: no se guarda", async () => {
  const app = await abrir(undefined);
  app("abrirMeta()");
  app(`document.querySelector("#m-name").value = "Apto"; document.querySelector("#m-total").value = ""`);
  app("guardarMeta()");
  assert.equal(app("data.goal"), undefined);
});

test("abrir la meta y guardar sin tocar nada no cambia los montos (aunque tengan decimales)", async () => {
  const app = await abrir({ name: "Apartamento", total: 10000, saved: 2500.5, monthly: 300 });
  app("abrirMeta(); guardarMeta()");
  assert.equal(app("data.goal.saved"), 2500.5);
  assert.equal(app("data.goal.total"), 10000);
});
