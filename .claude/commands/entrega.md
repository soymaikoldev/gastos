---
description: Verificar todo contra el alcance y preparar el acta y el manual de entrega
---

1. **Verificación final.** Por cada requisito R# de `privado/docs/01-alcance.md` (incluidas las OC aprobadas),
   ejecuta o describe paso a paso su escenario CUANDO/ENTONCES y anota el resultado:
   ✅ cumple, con evidencia / ❌ no cumple. Si hay algún ❌, para y dilo: no se entrega.
2. Revisa que no queden secretos en el repo, que `.env.example` esté al día y que las credenciales
   del cliente estén en un lugar seguro (no en git).
3. Escribe `privado/docs/manual.md` para el cliente, sin jerga: qué se entregó, cómo se usa,
   accesos (dónde están, no las contraseñas), cómo respaldar y restaurar, qué hacer si falla
   y a quién llamar.
4. Copia `comercial/acta-entrega.html` a `comercial/acta-entrega-v1.html` y llénala con la lista
   de requisitos y su estado y el saldo pendiente. Genera el PDF con
   `powershell -File comercial/generar-pdf.ps1 comercial/acta-entrega-v1.html`.
5. Actualiza `privado/docs/estado.md` (fase: entregado; Dinero: saldo por cobrar).
6. Sugiere a Maikol: pedir un testimonio y proponer soporte mensual si aplica.
