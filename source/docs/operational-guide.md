# Guía Operativa Humana — `coder-mode` (0.1.0-dev.8)

> **Estado del artefacto:** Candidata portable de trabajo (`0.1.0-dev.8`), **no promocionada**. La compatibilidad real de descubrimiento e invocación por cliente y el ciclo de actualización/desinstalación quedan pendientes de verificación en runtime.

---

## 1. Qué incluye este paquete

- **`coder-mode`** (`skills/coder-mode/`): perfil invocable (`/coder-mode`) con criterio pragmático, contrato de roles, protocolo de relevo y referencias consultables bajo demanda.
- **Tríada independiente** (invocación manual, sin cadena fija):
  - `etc-audit` — auditoría estructural (*Hardware > DRY de conocimiento > Ortogonalidad > ETC*).
  - `jit-sparring` — *sparring* antes de editar código (*riesgo temprano, pros/contras, pivote honesto*).
  - `diff-challenge` — pre-revisión adversarial de solo lectura (*Chesterton's Fence*, *Verificación vs. Validación*).
- **Referencias consultables** (`skills/coder-mode/references/`): copias de solo lectura sincronizadas desde la fuente editorial (`philosophy.md`, `operational-guide.md`, `research/01..04.md`) más contratos de `roles.md` y `handoff-contract.md`.

---

## 2. Cómo operar con `coder-mode`

1. **Cero configuración obligatoria:** funciona sin crear `AGENTS.md`, `CLAUDE.md`, MCP ni tableros externos. Si el repositorio destino ya tiene `AGENTS.md` o `CLAUDE.md`, se leen y respetan de forma pasiva.
2. **Composición flexible de roles** (véase [roles.md](roles.md)):
   - **Equipo completo (4 funciones):** CEO + PM + Developer + QA independiente.
   - **Compacto (2–3 funciones):** humano asume CEO+PM; Developer y QA en contextos independientes.
   - **Directo:** humano + Developer para ajustes triviales/cosméticos, escalando a QA si hay impacto lógico o divergencias recurrentes.
3. **Selección por incertidumbre:** ninguna skill corre por rutina. Invoca `/coder-mode` para orientar o usa directamente `/jit-sparring`, `/diff-challenge` o `/etc-audit` cuando cambie una decisión concreta.
4. **QA independiente en cambios lógicos:** todo cambio que afecte lógica o comportamiento requiere contraste independiente en proporción al cambio; cambios puramente cosméticos o documentales usan validación proporcional.
5. **Relevos entre sesiones:** usa el contrato mínimo de 6 campos ([handoff-contract.md](handoff-contract.md)). Ante incertidumbre técnica con valor de comprensión, el PM cura preguntas ciegas sin filtrar la receta de QA; ante hechos deterministas ya reproducidos, usa relevo directo.

---

## 3. Primera instalación local segura

Antes de ejecutar `skills add` en un proyecto local (`skills@1.12.2`, Codex y Antigravity sobre `.agents/skills/`), sitúate en el proyecto comprobado y usa la **ruta absoluta** del mismo paquete (`--project` es booleano en `skills@1.12.2` y no recibe ruta):

```powershell
Set-Location -LiteralPath "<ruta-del-proyecto>" -ErrorAction Stop
node "<ruta-absoluta-del-paquete>\scripts\preflight-install.mjs" --project "<ruta-del-proyecto>"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
skills add "<ruta-absoluta-del-paquete>" --project --skill "*" -a antigravity -a codex --no-config
```

- Solo si el comprobador sale con código `0`, sin cambiar de directorio ni hacer cambios intermedios, ejecuta `skills add` con `--project` sin argumento (evita selección Global). No uses `-y` como garantía de seguridad.
- Ante cualquier colisión, detente y decide qué preservar; no borres ni renombres automáticamente. El comprobador no realiza transacciones atómicas ni cubre `update`/`remove`.

## 4. Límites declarados (sin verificar en esta versión)

- **No verificado offline:** descubrimiento real en clientes (Antigravity, OpenAI Codex, Claude Code, etc.), respeto efectivo de `disable-model-invocation: true` / `allow_implicit_invocation: false`, costo real de tokens, persistencia tras compactación, ni actualización/desinstalación segura con `skills` CLI (`update`/`remove`).
- **Frontera prompt vs. runtime:** las instrucciones de solo lectura o cegamiento de QA son guías; el aislamiento efectivo depende de permisos, sandboxes o cuarentena real del entorno anfitrión.
