# Store listing — plugins.gameap.dev

Preparación para publicar **Code Editor** en https://plugins.gameap.dev
(guía oficial: https://blog.gameap.com/guides/publishing-plugins/).

## Campos del listing

| Campo | Valor |
|---|---|
| Name | `Code Editor` |
| Summary (≤500) | `Syntax-highlighted CodeMirror editor for the GameAP file manager: JSON, YAML, TOML, properties, scripts and batch files, with content-aware detection, language selector, search, wrap toggle, light/dark themes and line-ending preservation.` |
| Category | `Files` |
| Labels | `file-editor`, `tools` (los slugs vivos de la Store) |
| License | `MIT` |
| Source URL | `https://github.com/neyzerth/gameap-plugin-editor` |
| Repository URL | `https://github.com/neyzerth/gameap-plugin-editor` |
| Homepage URL | (opcional) |
| Icon | `assets/icon-512.png` (512×512; SVG fuente en `assets/icon.svg`) |

### Description (English)

```markdown
Code Editor replaces the GameAP file manager's plain text editor with
[CodeMirror 6](https://codemirror.net/) for configuration and source files,
without patching the panel.

## Features

- Syntax highlighting for JSON/JSON5/JSONC, YAML, TOML,
  properties/ini/cfg/cnf/conf/config/env, Shell, Lua, XML/plist, SQL,
  JavaScript/TypeScript, PowerShell, Batch (`.bat`/`.cmd`), Dockerfile and
  nginx.conf.
- Content-aware detection for ambiguous config extensions (`.properties`,
  `.ini`, `.cfg`, `.conf`, `.env`, …) and a language selector to override it,
  remembered per file.
- Line numbers, bracket matching and closing, auto-indent (4 spaces), code
  folding, undo/redo, search (`Ctrl+F`) and go to line.
- Save with `Ctrl/Cmd+S` or the editor's Save button; files are written through
  the panel's own file manager with your session and permissions.
- Keeps the file's line endings: a CRLF file is saved back as CRLF.
- Wrap toggle, unsaved indicator, and a light/dark theme that follows the panel.
- Opens on double click for matching files, or from the context menu
  ("Edit with Code editor"). Other file types keep the panel's previews and
  basic editor.

## Requirements and limits

- GameAP panel **4.5.11 or newer** (uses the `fileEditors` plugin API).
- Files up to **1 MiB** (the panel modal's edit limit) open in the editor.
- The plugin requests **no host permissions**: it does not touch nodes or
  server processes, and saving is done by the panel's file manager using the
  logged-in user's permissions.
- The UI is available in English and Spanish; the plugin code is MIT-licensed
  and built from source in the repository above.
- Transparency: this plugin was developed with AI assistance (Hermes
  Agent) and reviewed/tested by its author before release.
```

### Description (Russian — borrador)

```markdown
Code Editor заменяет стандартный текстовый редактор файлового менеджера
GameAP на [CodeMirror 6](https://codemirror.net/) для конфигурационных файлов
и исходного кода — без изменения самого панели.

## Возможности

- Подсветка синтаксиса для JSON/JSON5/JSONC, YAML, TOML,
  properties/ini/cfg/cnf/conf/config/env, Shell, Lua, XML/plist, SQL,
  JavaScript/TypeScript, PowerShell, Dockerfile и nginx.conf.
- Номера строк, сопоставление и автозакрытие скобок, автоотступ (4 пробела),
  сворачивание кода, отмена/повтор, поиск (`Ctrl+F`) и переход к строке.
- Сохранение через `Ctrl/Cmd+S` или кнопку «Сохранить»; запись выполняется
  файловым менеджером панели с вашими правами и сессией.
- Сохраняет переводы строк файла: файл с CRLF записывается обратно с CRLF.
- Переключатель переноса строк, индикатор несохранённых изменений и светлая/
  тёмная тема, следующая за темой панели.
- Открывается двойным кликом для подходящих файлов или через контекстное меню
  («Edit with Code editor»). Остальные типы файлов используют предпросмотр и
  базовый редактор панели.

## Требования и ограничения

- Панель GameAP **4.5.11 или новее** (используется API плагинов `fileEditors`).
- Файлы размером до **1 МиБ** (ограничение модального окна панели).
- Плагин не запрашивает разрешений хоста: он не обращается к узлам и
  процессам серверов, а сохранение выполняет файловый менеджер панели с
  правами текущего пользователя.
- Интерфейс на английском и испанском языках; код плагина под лицензией MIT
  и собирается из исходников в репозитории выше.
- Прозрачность: плагин разработан с помощью ИИ (Hermes Agent)
  и проверен автором перед публикацией.
```

## Primera versión (dashboard)

| Campo | Valor |
|---|---|
| Version | `1.0.0` |
| Plugin File | `dist/editor.wasm` (25 MB; límite de la Store: 100 MB) |
| Min GameAP Version | `4.5.11` |
| Stable Release | activado |
| Source archive | no hace falta si Source URL / Repository URL están llenos |
| Changelog | ver abajo |

```markdown
Initial public release.

- CodeMirror 6 editor for the GameAP file manager, registered through
  `fileEditors` (double-click default for config/code files and context menu).
- Syntax highlighting for JSON, YAML, TOML, properties, Shell, Lua, XML, SQL,
  JS/TS, PowerShell, Dockerfile and nginx.conf.
- Line-ending preservation (CRLF), search, wrap toggle, light/dark theme,
  unsaved indicator and Ctrl/Cmd+S save.
- CodeMirror is loaded on demand through the plugin's authenticated route, so
  `/plugins.js` stays small.
```

Capturas (hasta 10, JPG/PNG/WebP ≤5 MB; tomar del panel real, no del harness):

1. Editor abierto en un `.toml` (tema oscuro).
2. Editor abierto en un `.json` (tema claro).
3. Menú contextual de Files mostrando **Edit with Code editor**.
4. (Opcional) Barra del editor con el toggle de líneas / indicador de cambios.

## Antes de subir la primera versión

- [x] Crear el repositorio público en GitHub (p. ej. `neyzerth/gameap-plugin-editor`)
      e inicializar git (+ commit inicial; `.deps/`, `dist/`, `node_modules/` ya
      están en `.gitignore`). Habilitar Actions si es un fork.
- [x] Crear cuenta en plugins.gameap.dev (correo verificado) y aceptar las
      reglas de publicación (**Publish your plugin** → **Agree**).
- [x] **New Plugin** con los campos de arriba; subir el icono.
- [x] Copiar el **Plugin ID** (13 caracteres base32) que genera la Store y
      escribirlo en `PLUGIN_ID` (`d5fnhgognq5ek`, reemplaza al alias `fileedit`).
- [x] Subir `VERSION` a `1.0.0` y `frontend/package.json` a `1.0.0`
      (`npm version 1.0.0 --no-git-tag-version` dentro de `frontend/`).
- [ ] `make test && make build` — `check-config` valida el ID base32 canónico
      y la versión; `check-bundle` valida el wrap IIFE.
- [ ] **En el panel local**: desinstalar el plugin viejo `fileedit`
      (Code Editor, 0.1.0) antes de instalar el build con el ID de la Store:
      la tabla `plugins` tiene `UNIQUE(name)` y la instalación falla con
      «Internal Server Error» si queda el mismo nombre con otro id.
- [ ] Probar el wasm nuevo en el panel real (doble clic en `.toml`/`.json`,
      guardar, CRLF, tema claro/oscuro) y tomar las capturas.
- [ ] Subir la versión desde el dashboard (o desde CI con deploy token).
- [ ] **Submit for Review**; el rechazo llega solo por correo.
- [ ] Tras aprobación: pegar el enlace de la Store en el README.

## CI (opcional, tras la primera publicación manual)

- En la página del plugin: **Deploy Tokens** → **Create Token** (se muestra una
  sola vez; empieza con `gapd_`). Guardarlo como secreto
  `GAMEAP_DEPLOY_TOKEN` en GitHub.
- Variable de repositorio `GAMEAP_PLUGIN_ID` = ID de la Store.
- Opcional: secreto `GPG_SIGNING_KEY` (clave privada armored; publicar la
  pública en el README).
- El workflow `.github/workflows/release.yml` publica al publicar un GitHub
  Release: verifica que el tag `vX.Y.Z` coincida con `VERSION`, construye,
  firma si hay clave y hace `POST` a
  `https://plugins.gameap.dev/api/ci/plugins/$GAMEAP_PLUGIN_ID/versions`
  (sin barra final). En CI `is_stable` hay que pasarlo explícito (`true` para
  releases no prerelease) y `submit` por defecto es `true`.
