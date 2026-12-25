# Contrato Mínimo y Protocolo de Relevo — `coder-mode`

## 1. Contrato portable de 6 campos

Funciona en Markdown copiable, archivo local, issue o tablero externo (una única fuente de verdad por encargo):

1. **Objetivo y polaridad explícita:** `Fallo reportado / necesidad -> Comportamiento esperado`.
2. **Estado exacto de entrada:** ruta, rama, commit, diff, versión o hashes aplicables.
3. **Observación y evidencia disponible:** hechos reproducibles y referencias legibles (sin volcar historiales completos).
4. **Permisos y límites de alcance:** modo (`solo lectura` / `verificar` / `editar en alcance`), archivos protegidos y qué no reabrir.
5. **Decisión abierta o pregunta concreta:** incertidumbre a resolver o consulta explícita al CEO si es preferencia de producto.
6. **Criterio de salida (suficiencia):** evidencia observable y superficie que bastan para detenerse y entregar.

## 2. Selector de modo y válvula anti-estancamiento

1. **Incertidumbre técnica o valor de aprendizaje** → **Pregunta ciega** anclada a requisito, polaridad y superficie real.
2. **Defecto determinista ya reproducido** → **Relevo directo** (hecho + esperado + comprobación reproducible).
3. **1.ª ronda sin progreso material** → Prohibido repetir la misma pregunta amplia; focalizar escenario exacto, cambiar superficie de validación o pasar a relevo directo / escalamiento al CEO.
4. **Preferencia de producto indecidible** → **Consulta concreta al CEO** antes de implementar.

## 3. Reglas de curación del relevo ciego (cortafuegos PM)

- **Sí pasa al Developer:** requisito congelado, polaridad, escenario observable donde falta o falla algo, límites de alcance y superficie esperada de verificación.
- **Se retira / cuarentena mientras dura la ronda:** informe bruto de QA, veredicto dogmático, código o parche sugerido, y enlaces a informes privados de QA. El informe completo permanece disponible para CEO y PM/custodio.
