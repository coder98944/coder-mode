# coder-mode (artefacto portable `0.1.0-dev.8`)

> **Versión de trabajo no promocionada.** Paquete portable autocontenido generado desde una única fuente editorial. No incluye lógica de instalación/actualización propia ni declara compatibilidad verificada en runtime con clientes.

## Contenido distribuible

- `VERSION` — versión de trabajo (`0.1.0-dev.8`).
- `skills/coder-mode/` — perfil invocable `/coder-mode` con `references/` consultables bajo demanda (`roles.md`, `handoff-contract.md`, `philosophy.md`, `operational-guide.md`, `research/01..04.md`).
- `skills/etc-audit/`, `skills/jit-sparring/`, `skills/diff-challenge/` — las 3 skills originales intactas con `disable-model-invocation: true` y `agents/openai.yaml` (`allow_implicit_invocation: false`).
- `scripts/preflight-install.mjs` — comprobador de solo lectura previo a una primera instalación local (`skills@1.12.2`, Codex y Antigravity, `.agents/skills/` compartida).
- `MANIFEST.sha256` — inventario y huella SHA-256 de **todos** los archivos distribuibles del paquete (excepto `MANIFEST.sha256` y `MANIFEST.sha256.sha256`).
- `MANIFEST.sha256.sha256` — huella SHA-256 externa de `MANIFEST.sha256`.

## Primera instalación local segura (paso obligatorio)

Antes de ejecutar `skills add` en un proyecto local (alcance probado: `skills@1.12.2`, Codex y Antigravity en `.agents/skills/`), sitúate dentro del proyecto comprobado y usa la **ruta absoluta** del mismo paquete (`--project` es booleano en `skills@1.12.2` y no recibe ruta):

```powershell
Set-Location -LiteralPath "<ruta-del-proyecto>" -ErrorAction Stop
node "<ruta-absoluta-del-paquete>\scripts\preflight-install.mjs" --project "<ruta-del-proyecto>"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
skills add "<ruta-absoluta-del-paquete>" --project --skill "*" -a antigravity -a codex --no-config
```

- **Solo si el comprobador devuelve código `0`**, sin cambiar de directorio ni modificar archivos entre la comprobación y el comando, lanza `skills add` con `--project` sin argumento (fija el alcance local para evitar que `skills@1.12.2` ofrezca o preseleccione Global).
- **Si devuelve error (colisión o ruta ambigua):** detente y decide qué preservar manualmente; no uses `-y` como mecanismo de seguridad ni sobrescribas ni renombres automáticamente.
- Este comprobador detecta colisiones previas a la primera instalación; **no** garantiza protección frente a cambios concurrentes ni cubre `skills update` o `skills remove` (diferidos).

## Guía rápida y límites

- Consulta [operational-guide.md](skills/coder-mode/references/operational-guide.md) para el modo de uso humano, composición de roles y límites.
- **Pendiente de verificación en runtime:** descubrimiento e invocación real por cliente, actualización/desinstalación segura (`skills update` / `remove`), colisiones en actualización y persistencia entre conversaciones no están verificados en este paquete offline.
