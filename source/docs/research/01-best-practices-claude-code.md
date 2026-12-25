# Referencia Operativa 01 · Controles de Entorno y Economía de Contexto

**Atribución pública:** Principios operativos adaptados de [Best Practices for Claude Code](https://code.claude.com/docs/en/best-practices) (Anthropic).

## Reglas operativas clave

1. **Prompt vs. controles determinísticos del runtime:** una instrucción textual («solo lectura», «no ver informe QA») es una guía no determinística. Cuando una restricción no admite excepciones, debe exigirse mediante permisos reales, sandboxes, reglas `deny` o aislamiento de workspace del entorno anfitrión.
2. **Economía de contexto:** no pre-cargar documentos ni historiales extensos por rutina. Consultar archivos bajo demanda y mantener las instrucciones permanentes breves y accionables.
3. **Encargos breves y verificables:** especificar objetivo, polaridad (`fallo reportado -> comportamiento esperado`), límites de alcance y criterio de salida observable.
4. **Cheques ejecutables y superficie real:** preferir comprobaciones reproducibles frente a suposiciones; no confundir tests sintéticos verdes o mocks complacientes con validación del requisito real (véase [philosophy.md](../philosophy.md)).
5. **Respeto pasivo del arnés anfitrión:** leer y respetar `AGENTS.md` / `CLAUDE.md` si existen en el repositorio destino, sin exigir ni crear archivos de configuración por defecto.
