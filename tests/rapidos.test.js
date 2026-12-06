// R10 (OC-002 E): rápidos con monto abierto (datos falsos).
const test = require("node:test");
const assert = require("node:assert/strict");
const { abrirApp, githubFalso, hasta } = require("./app.js");

async function abrir(quick = []) {
  const gh = githubFalso({ rate: 100, quick, budget: 0, cats: [{ id: "antojos", label: "Antojos" }, { id: "datos", label: "Datos" }], expenses: [] });
  const app = abrirApp(gh, { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  // los valores de la app viven en otro contexto: se copian como JSON para compararlos
  app.v = code => JSON.parse(app(`JSON.stringify(${code})`));
  return app;
}

test("guardar un rápido sin monto pero con categoría: queda como plantilla", async () => {
  const app = await abrir();
  app(`amtStr = "0"; catSel = "antojos"; document.querySelector("#note").value = "Bodega"; saveQuick();`);
  assert.deepEqual(app.v("data.quick.map(q => [q.amt, q.cat, q.note])"), [[0, "antojos", "Bodega"]]);
});

test("sin categoría no se guarda el rápido", async () => {
  const app = await abrir();
  app(`amtStr = "0"; catSel = null; saveQuick();`);
  assert.equal(app("data.quick.length"), 0);
});

test("tocar la plantilla no anota: deja categoría y nota puestas; monto + Anotar lo guarda", async () => {
  const app = await abrir([{ id: "b", amt: 0, cur: "Bs", cat: "antojos", note: "Bodega" }]);
  app(`catSel = "datos"; quickAdd("b")`);
  assert.equal(app("data.expenses.length"), 0, "todavía no anota");
  assert.equal(app("catSel"), "antojos");
  assert.equal(app('document.querySelector("#note").value'), "Bodega");
  app(`amtStr = "3200"; add()`);
  assert.deepEqual(app.v("[data.expenses.length, data.expenses[0].amt, data.expenses[0].cat, data.expenses[0].note]"), [1, 3200, "antojos", "Bodega"]);
});

test("un rápido con monto sigue anotando con un toque", async () => {
  const app = await abrir([{ id: "s", amt: 1000, cur: "Bs", cat: "datos", note: "Saldo" }]);
  app(`quickAdd("s")`);
  assert.deepEqual(app.v("[data.expenses.length, data.expenses[0].amt]"), [1, 1000]);
});

test("la plantilla se muestra sin cifra", async () => {
  const app = await abrir([{ id: "b", amt: 0, cur: "Bs", cat: "antojos", note: "Bodega" }]);
  const h = app('document.querySelector("#app").innerHTML').replace(/<[^>]+>/g, ""); // el texto que se ve
  assert.match(h, /Bodega · monto/);
  assert.doesNotMatch(h, /Bodega 0 Bs/);
});
