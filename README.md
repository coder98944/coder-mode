# coder-mode (repositorio privado · `0.1.0-dev.8`)

> **Versión de desarrollo (`0.1.0-dev.8`, no promocionada).** Este repositorio mantiene únicamente la fuente editorial y los scripts de ensamblado/verificación; el paquete distribuible (`dist/` y el ZIP versionado) se genera desde esta fuente y se entrega como artefacto de release separado.

## Estructura del repositorio

- `source/` — fuente editorial única (`VERSION`, `README.md` distribuible, `docs/`, `scripts/preflight-install.mjs`, `skills/`).
- `scripts/build-dist.mjs` — genera `dist/coder-mode-<VERSION>/` con `MANIFEST.sha256` y `MANIFEST.sha256.sha256`.
- `scripts/verify-dist.mjs` — valida integridad, paridad `source/` ↔ `dist/`, YAML estricto, enlaces y portabilidad.
- `.gitignore` — excluye `dist/`, archivos `.zip`/`.sha256`, `node_modules/`, `.env*` y archivos temporales de sistema.

## Construcción y verificación local (Node.js `>=22.20.0`)

```powershell
node scripts/build-dist.mjs
node scripts/verify-dist.mjs
```

## Uso del artefacto distribuido

Para la primera instalación local desde el artefacto extraído o release ZIP (`skills@1.12.2`, Codex y Antigravity en `.agents/skills/`), sigue exactamente las instrucciones de [source/README.md](source/README.md) y [source/docs/operational-guide.md](source/docs/operational-guide.md) (`Set-Location -LiteralPath`, `scripts/preflight-install.mjs --project` y `skills add ... --project --skill "*" -a antigravity -a codex --no-config`).
