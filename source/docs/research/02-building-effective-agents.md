# Referencia Operativa 02 · Flujos Simples vs. Orquestación

**Atribución pública:** Criterios operativos adaptados de [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic).

## Reglas operativas clave

1. **Simplicidad primero (YAGNI):** preferir flujo directo cuando una lectura puntual o un cambio determinista resuelven la tarea; no introducir orquestación ni rondas adicionales si no cambian una decisión material.
2. **Selección por incertidumbre:** cada control o skill (`etc-audit`, `jit-sparring`, `diff-challenge`) se activa solo ante una incertidumbre concreta que pueda cambiar la decisión actual, nunca en cadena fija.
3. **Separación entre autoría y verificación:** cuando el cambio afecta lógica o comportamiento, separar la implementación (Developer) del contraste independiente contra el requisito original (QA).
4. **Criterio de suficiencia:** detener el flujo en cuanto la evidencia baste para decidir o aceptar, sin reabrir trabajo ya validado.
