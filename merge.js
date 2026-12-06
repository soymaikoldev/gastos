/* Mis Gastos — mezcla la copia del teléfono con la de GitHub sin perder gastos.
   base:   ids de gastos que había en la última descarga (null si no se sabe)
   local:  lo que tiene la app ahora
   remote: lo que hay en GitHub ahora
   Regla: GitHub + lo que agregó el teléfono − lo que borró el teléfono;
   si un gasto está en los dos, gana la edición más reciente (campo u).
   La configuración (tasa, rápidos, techo, categorías) se toma del teléfono. */
function mergeData(base, local, remote) {
  const known = base ? new Set(base) : null;
  const localIds = new Set(local.expenses.map(e => e.id));
  const out = new Map();
  for (const e of remote.expenses) {
    const borradoAqui = known && known.has(e.id) && !localIds.has(e.id);
    if (!borradoAqui) out.set(e.id, e);
  }
  for (const e of local.expenses) {
    const borradoAlla = known && known.has(e.id) && !out.has(e.id);
    if (borradoAlla) continue;
    const otro = out.get(e.id);
    // si está en los dos lados, gana la edición más reciente (u); empate → GitHub
    if (!otro || (e.u || 0) > (otro.u || 0)) out.set(e.id, e);
  }
  const expenses = [...out.values()].map(e => ({ ...e }))
    .sort((a, b) => (a.d === b.d ? (b.t || 0) - (a.t || 0) : a.d < b.d ? 1 : -1));
  return { ...JSON.parse(JSON.stringify(local)), expenses };
}
if (typeof module !== "undefined") module.exports = { mergeData };
