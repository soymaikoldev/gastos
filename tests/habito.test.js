// R8 (OC-002 C): ayuda con el hábito: aviso de "ayer" y racha (datos falsos; hoy = 05-12).
const test = require("node:test");
const assert = require("node:assert/strict");
const { abrirApp, githubFalso, hasta } = require("./app.js");

const g = (id, d) => ({ id, d, t: 1, amt: 100, cur: "Bs", cat: "antojos", note: "", r: 100 });

async function abrir(expenses, quick = []) {
  const gh = githubFalso({ rate: 100, quick, budget: 0, cats: [{ id: "antojos", label: "Antojos" }], expenses });
  const app = abrirApp(gh, { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  app.html = () => app('document.querySelector("#app").innerHTML').replace(/\s+/g, " ");
  return app;
}

test("ayer sin gastos: aparece el aviso con 'Anotar para ayer'", async () => {
  const app = await abrir([g("a", "2026-12-03")]);
  assert.match(app.html(), /Ayer no anotaste nada/);
  assert.match(app.html(), /id="para-ayer"/);
});

test("ayer con gastos, o sin ningún gasto todavía: no hay aviso", async () => {
  assert.doesNotMatch((await abrir([g("a", "2026-12-04")])).html(), /Ayer no anotaste/);
  assert.doesNotMatch((await abrir([])).html(), /Ayer no anotaste/);
});

test("'Anotar para ayer': el siguiente gasto queda con fecha de ayer, y solo ese", async () => {
  const app = await abrir([g("a", "2026-12-03")]);
  app(`anotarParaAyer(); amtStr = "500"; catSel = "antojos"; add();`);
  app(`amtStr = "700"; add();`);
  assert.equal(app("data.expenses.find(e => e.amt === 500).d"), "2026-12-04");
  assert.equal(app("data.expenses.find(e => e.amt === 700).d"), "2026-12-05");
  assert.doesNotMatch(app.html(), /Ayer no anotaste/, "ayer ya tiene gasto: el aviso se va");
});

test("también sirve con un rápido", async () => {
  const app = await abrir([g("a", "2026-12-03")], [{ id: "q", amt: 1000, cur: "Bs", cat: "antojos", note: "Saldo" }]);
  app(`anotarParaAyer(); quickAdd("q")`);
  assert.equal(app("data.expenses[0].d"), "2026-12-04");
});

test("cerrar el aviso con la ✕: no vuelve a salir para ese día", async () => {
  const app = await abrir([g("a", "2026-12-03")]);
  app(`cerrarAvisoAyer()`);
  assert.doesNotMatch(app.html(), /Ayer no anotaste/);
});

test("racha: días seguidos con gastos hasta hoy (o hasta ayer si hoy no hay nada)", async () => {
  assert.match((await abrir([g("a", "2026-12-05"), g("b", "2026-12-04"), g("c", "2026-12-03"), g("d", "2026-12-01")])).html(), /racha <b>3 días<\/b>/);
  assert.match((await abrir([g("b", "2026-12-04"), g("c", "2026-12-03")])).html(), /racha <b>2 días<\/b>/);
  assert.doesNotMatch((await abrir([g("a", "2026-12-05")])).html(), /racha/, "un solo día no es racha");
});
