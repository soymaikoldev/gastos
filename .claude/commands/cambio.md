---
description: Registrar y cotizar un pedido del cliente que no está en el alcance
argument-hint: [lo que pidió el cliente]
---

Pedido: $ARGUMENTS

1. Busca en `privado/docs/01-alcance.md` si ya está incluido.
   - **Si está incluido:** dilo, cita el requisito y no hagas orden de cambio.
   - **Si es ambiguo:** explica las dos lecturas y recomienda una. Decide Maikol.
2. Si no está incluido, crea `privado/docs/cambios/OC-00N.md` (el siguiente número) con:
   qué pidió el cliente (textual), qué implica, impacto en horas y en fecha de entrega,
   y qué requisito nuevo agregaría (CUANDO/ENTONCES).
3. Proyecto propio: sin PDF. Muestra la OC en el chat.
4. Anota en `privado/docs/estado.md` (OC-00N por aprobar).
5. **No construyas el cambio hasta que Maikol lo apruebe.** Cuando lo apruebe:
   agrega el requisito a `privado/docs/01-alcance.md` (marcado "OC-00N") y las tareas a `privado/docs/03-plan.md`.

Tono para el cliente: positivo ("con gusto lo agregamos, esto es lo que implica"), nunca de reclamo.
