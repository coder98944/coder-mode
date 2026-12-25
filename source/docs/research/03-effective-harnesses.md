# Referencia Operativa 03 · Continuidad entre Sesiones y Estado Recuperable

**Atribución pública:** Patrones operativos adaptados de [Effective Harnesses for Long-Running Agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) (Anthropic).

## Reglas operativas clave

1. **Contrato mínimo portable de relevo:** al cambiar de sesión o rol, transferir únicamente estado verificable (objetivo/polaridad, estado exacto o versión/hashes, observación reproducible, permisos/límites, pregunta abierta y criterio de salida) en lugar de volcar historiales completos.
2. **Progreso incremental y verificable:** avanzar en pasos pequeños y reversibles, registrando qué quedó observado directamente, qué es inferido y qué permanece sin verificar.
3. **Validación *end-to-end* en superficie real:** comprobar el resultado en la superficie pertinente al cambio (no solo en mocks aislados) antes de dar por cerrada la entrega.
4. **Independencia de transporte:** el contrato portable funciona en Markdown copiable, archivo local o cualquier gestor externo sin imponer un tablero ni herramienta fija.
