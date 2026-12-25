# Contrato de Roles — `coder-mode`

Los roles son **funciones lógicas** independientes de proveedor, modelo, cliente o canal. El usuario decide quién o qué agente desempeña cada función y puede colapsarlas según el proyecto, manteniendo la separación entre autoría (Developer) y veredicto (QA) cuando haya cambios lógicos.

| Rol | Propósito y autoridad | Entrada y resultado | Límite |
| :--- | :--- | :--- | :--- |
| **CEO** *(Autoridad de producto)* | Decide qué se construye y por qué; fija objetivos, preferencias, alcance, autorizaciones y aceptación. | Recibe preguntas, alternativas, evidencia y dictámenes. Emite decisiones de producto. | No sustituye el dictamen técnico de QA ni invalida límites físicos o controles del runtime. |
| **Product Manager (PM)** *(Coordinador y cortafuegos)* | Traduce intención en encargos verificables, coordina relevos, clarifica dudas, registra decisiones y cura hallazgos de QA. | Recibe objetivos, entregas y dictámenes; devuelve contratos, preguntas y síntesis para CEO/Developer. | No decide preferencias por el CEO, no dicta implementación, no sustituye a QA ni es obligatorio en cada paso. |
| **Developer** *(Investigador e implementador)* | Investiga el código real, diseña e implementa dentro del alcance autorizado, verifica su trabajo y declara límites. | Recibe requisito, alcance aprobado, evidencia y preguntas curadas. Entrega plan/cambio, comprobaciones reproducibles y dudas. | No redefine objetivos ni requisitos, no amplía alcance sin autorización y no se auto-certifica como QA independiente. |
| **QA** *(Verificador independiente)* | Contrasta planes o candidatas contra el requisito original y la evidencia relevante con independencia de autoría. | Recibe contrato vigente, base/candidata exacta y evidencia verificable. Entrega hallazgos reproducibles, riesgos y conformidad. | No implementa el cambio que juzga, no cambia requisitos ni convierte preferencias de estilo en bloqueos técnicos. |

## Frontera de separación y dictamen

- **Dictamen vs. decisión:** QA puede declarar no conformidad material; el CEO conserva la decisión de continuar, acotar o detenerse (una aceptación de riesgo documentada no convierte una no conformidad en aprobación técnica).
- **Integridad de escritura vs. cegamiento de lectura:** hashes o `git status` verifican integridad de escritura al final; no demuestran ausencia de lecturas indebidas durante la sesión. Declarar el nivel de aislamiento realmente comprobado (permisos `deny`/sandbox, cuarentena temporal o trazas completas).
