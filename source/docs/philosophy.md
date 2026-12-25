# Filosofía de Ingeniería — `coder-mode`

Este documento reúne los principios que fundamentan las skills de `skills/`. Vive separado de los `SKILL.md` por diseño: los humanos estudiamos y refinamos los fundamentos aquí; los agentes ejecutan instrucciones cortas y verificables en `skills/`.

---

## 1. Jerarquía de criterios de diseño (Pragmatic Programmer)

1. **Restricciones duras de hardware y entorno primero:** RAM, VRAM, CPU, latencia, modo offline o límites de runtime no se negocian. Ningún diseño "elegante" es aceptable si viola los límites físicos del sistema.
2. **ETC (*Easier To Change*) como meta-principio de desempate:** Ante dos opciones técnicamente correctas, gana la que hace más barato el próximo cambio probable. La pregunta clave no es *"¿es perfecto?"*, sino *"¿es fácil hacer el siguiente cambio sobre esta base?"*.
3. **DRY de conocimiento (no de sintaxis):** Cada pieza de conocimiento o regla de negocio debe tener una única fuente autoritativa. Prueba rápida: *si cambia esta regla, ¿cuántos archivos hay que editar?* (>1 = deuda real). Código parecido que cambia por razones distintas no debe abstraerse todavía (YAGNI).
4. **Ortogonalidad:** Independencia entre módulos (alta cohesión, bajo acoplamiento) para mantener pequeño el radio de explosión y permitir validar alternativas o pivotar sin desmontar el sistema.

---

## 2. Validación temprana y anti-perfeccionismo

* **Modelo Espiral (Boehm) y *Riskiest Assumption First*:** Reducir primero la incertidumbre más peligrosa con la comprobación más barata capaz de refutar la hipótesis.
* **Prototipado como aprendizaje (Filosofía Unix / Lean MVP):** Un prototipo existe para responder una pregunta y provocar un *"this is wrong, and here is why"* mientras aún es barato corregir. La trampa real no es escribir código rápido y sucio, sino el **apego al prototipo** cuando toca descartarlo y reescribir limpio.
* **Suficiencia (*Good Enough Software*, *Worse is Better*, YAGNI, KISS):** Priorizar simplicidad de implementación y valor entregado sobre completitud teórica; cortar refinamientos sin necesidad probada.
* **Aprendizaje sistémico sin culpa (*Blameless Post-mortem*):** Ante un error o pivote, identificar qué supuesto se asumió sin evidencia y qué ajuste mínimo previene repetirlo.

---

## 3. Disciplina de revisión en la era de agentes de IA

El estudio de Harvard sobre producción de software con IA (Chen & Stratton, 2026) modela el desarrollo como complementos perfectos entre escritura ($C$) y revisión ($R$): $Y = \frac{1}{n}\min\{C, R\}$. Aunque los agentes disparan la escritura de código, **la revisión ($A_R$) se convierte en el cuello de botella** cuando aumenta el volumen y la tasa de defectos ($\pi$).

Para atacar ambos frentes en lugar de generar ruido estilístico:

* **Valla de Chesterton (*Chesterton's Fence*):** Antes de declarar incorrecto o eliminar código preexistente (guards, fallbacks, invariantes), comprender qué problema o *edge case* original protegía.
* **Verificación vs. Validación (*falsa confianza*):** Distinguir si un test/mock solo confirma lo que el código hace (verificación) o si realmente valida el requisito y sus modos de fallo (validación). Nunca alterar una aserción, fixture o umbral solo para pasar una prueba.
* **Honestidad epistémica (*"This is wrong, and here is why"*):** Separar estrictamente **observado directamente en código**, **inferido del flujo** y **sin verificar**. Nunca confundir *no evaluado* con *sin impacto*.
