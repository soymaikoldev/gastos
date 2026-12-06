---
description: Verificar todo contra el alcance y preparar el manual de entrega
---

1. **Verificación final.** Por cada requisito R# de `privado/docs/01-alcance.md` (incluidas las OC aprobadas),
   ejecuta o describe paso a paso su escenario CUANDO/ENTONCES y anota el resultado:
   ✅ cumple, con evidencia / ❌ no cumple. Si hay algún ❌, para y dilo: no se entrega.
2. Revisa que no queden secretos en el repo, que `.env.example` esté al día y que las credenciales
   del cliente estén en un lugar seguro (no en git).
3. Escribe `privado/docs/manual.md` para el cliente, sin jerga: qué se entregó, cómo se usa,
   accesos (dónde están, no las contraseñas), cómo respaldar y restaurar, qué hacer si falla
   y a quién llamar.
4. Proyecto propio: sin acta ni PDF. Resume en el chat la lista de requisitos y su estado.
5. Actualiza `privado/docs/estado.md` (fase: entregado).
6. Propón cuándo revisar cómo va (por ejemplo en 3 o 4 semanas) y anota las ideas para `/cambio`.
