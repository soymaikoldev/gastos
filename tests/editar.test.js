// R6 (OC-002 A): editar un gasto (datos falsos).
const test = require("node:test");
const assert = require("node:assert/strict");
const { abrirApp, githubFalso, hasta } = require("./app.js");

const CATS = ["comida", "antojos", "otros"].map(id => ({ id, label: id }));
const bodega = { id: "a", d: "2026-12-05", t: 1, amt: 2500, cur: "Bs", cat: "antojos", note: "Bodega", r: 1095 };

async function abrir(expenses = [bodega]) {
  const gh = githubFalso({ rate: 1081, quick: [], budget: 0, cats: CATS, expenses });
  const app = abrirApp(gh, { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  const campo = (id, v) => app(`document.querySelector("#${id}").value = ${JSON.stringify(v)}`);
  return { gh, app, campo };
}

test("cada gasto de la lista se puede tocar para editar", async () => {
  const { app } = await abrir();
  assert.match(app('document.querySelector("#app").innerHTML'), /data-edit="a"/);
});

test("cambio categoría, monto, nota y fecha: se guarda en GitHub sin duplicar", async () => {
  const { gh, app, campo } = await abrir();
  app(`abrirEditar("a")`);
  assert.equal(app('document.querySelector("#e-amt").value'), "2500", "la ventana trae el monto actual");
  campo("e-amt", "3200,50"); campo("e-note", "Almuerzo"); campo("e-date", "2026-12-04");
  app(`editCat = "comida"; guardarEdicion()`);
  await hasta(() => gh.doc.expenses[0].cat === "comida");
  assert.equal(gh.doc.expenses.length, 1);
  const e = gh.doc.expenses[0];
  assert.deepEqual([e.amt, e.note, e.d, e.r], [3200.5, "Almuerzo", "2026-12-04", 1095], "la tasa con que se anotó se mantiene");
  assert.ok(e.u > 0, "marca la hora de la edición (para la mezcla)");
});

test("monto vacío o en cero: no guarda", async () => {
  const { app, campo } = await abrir();
  app(`abrirEditar("a")`); campo("e-amt", "0");
  app(`guardarEdicion()`);
  assert.equal(app("data.expenses[0].amt"), 2500);
});
