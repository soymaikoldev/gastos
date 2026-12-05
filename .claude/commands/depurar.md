---
description: Encontrar la causa raíz de un error antes de arreglarlo
argument-hint: [qué falla y cómo se nota]
---

Problema: $ARGUMENTS

**Regla: ningún arreglo sin causa raíz.** Sigue las 4 fases en orden:

1. **Investigar.** Lee el error completo (stack, línea y código). Reprodúcelo de forma confiable
   y anota los pasos exactos. Revisa qué cambió recientemente (`git log`, `git diff`, configuración).
2. **Comparar.** Busca algo parecido que sí funcione (en el proyecto o en la documentación) y
   lista las diferencias.
3. **Hipótesis.** Escribe UNA hipótesis ("falla porque X") y pruébala con el cambio más pequeño
   posible o con un log. Si no se confirma, pasa a otra; no acumules arreglos.
4. **Arreglar.** Primero una prueba que reproduzca el fallo; luego el arreglo; luego ejecuta
   la prueba y comprueba que pasa, y que lo demás sigue pasando.

Si ya van 3 intentos fallidos, para: el problema es de diseño, no de detalle. Explícaselo a Maikol
con lo que descartaste y propón opciones.

Al final, cuenta en 3 líneas: la causa, el arreglo y la evidencia.
