// Prueba de punta a punta del guardado (datos falsos; arranque en tests/app.js). Correr con: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { abrirApp, githubFalso, hasta, g, inicial, ids } = require("./app.js");

test("app abierta con copia vieja: lo que agregó la PC no se pierde al anotar en el teléfono", async () => {
  const gh = githubFalso(inicial());
  const app = abrirApp(gh);
  await hasta(() => app("data !== null && data.expenses.length === 2"));
  gh.escribirDesdeOtroLado(d => d.expenses.unshift(g("pc", "2026-12-04")));   // Claude carga algo desde la PC
  app(`amtStr = "500"; catSel = "antojos"; add();`);                         // Maikol anota en el teléfono
  await hasta(() => gh.doc.expenses.length >= 4 || gh.conflictos >= 3);
  await hasta(() => !app("saving"));
  assert.ok(gh.conflictos >= 1, "debió haber un conflicto");
  assert.equal(gh.doc.expenses.length, 4, "en GitHub: " + ids(gh.doc).join(","));
  assert.ok(gh.doc.expenses.some(e => e.id === "pc"), "se perdió el gasto de la PC");
  assert.equal(app("data.expenses.length"), 4, "la pantalla también muestra los 4");
});

test("borré en el teléfono mientras la PC agregaba: sigue borrado y aparece lo de la PC", async () => {
  const gh = githubFalso(inicial());
  const app = abrirApp(gh);
  await hasta(() => app("data !== null && data.expenses.length === 2"));
  gh.escribirDesdeOtroLado(d => d.expenses.unshift(g("pc", "2026-12-04")));
  app(`del("b");`);
  await hasta(() => gh.sha !== "s2" || gh.conflictos >= 3);
  await hasta(() => !app("saving"));
  assert.deepEqual(ids(gh.doc), ["a", "pc"]);
});
