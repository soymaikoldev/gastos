---
description: Documentar un sistema existente sin documentación (código o infraestructura)
argument-hint: [ruta, repo o host a analizar]
---

Objetivo: $ARGUMENTS

Sirve para clientes que llegan con algo heredado. Entender y documentar **no es tocar**:
en esta fase no cambies nada, solo lee.

1. **Inventario.** Software: lenguajes, dependencias, cómo se ejecuta, base de datos y servicios
   externos. Infra: hosts, VMs/CTs, red, almacenamiento, respaldos existentes y quién tiene acceso.
2. **Cómo funciona hoy.** Recorre los 3 a 5 flujos principales de punta a punta, citando archivos o comandos.
3. **Riesgos encontrados**, ordenados por gravedad: secretos expuestos, sin respaldo,
   versiones sin soporte, un solo punto de falla, código muerto. Cada uno con su evidencia.
4. Escribe `privado/docs/forense.md` con todo lo anterior, más un resumen de 5 líneas para el cliente.
5. Propón los siguientes pasos como posibles trabajos cotizables (cada uno con su tamaño S/M/L).
   Esto suele convertirse en el siguiente `/descubrimiento`.
