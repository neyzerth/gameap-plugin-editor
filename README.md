# Code Editor — GameAP plugin

A CodeMirror 6 editor for the GameAP file manager. It replaces the plain
`<textarea>` for config and code files through the panel's `fileEditors`
extension point, without patching the panel.

> Transparency note: this plugin was developed with AI assistance
> (Hermes Agent). The code was reviewed and tested by its author before
> release; the source is published in this repository.

## Requirements

- GameAP panel **v4.5.11 or newer** (the `fileEditors` plugin API).
- No host permissions; nothing else to install on the Panel or daemons.

## Features

- **Syntax highlighting** for JSON/JSON5/JSONC, YAML, TOML,
  properties/ini/cfg/cnf/conf/config/env, Shell, Lua, XML/plist, SQL,
  JavaScript/TypeScript, PowerShell, Batch (`.bat` / `.cmd`), Dockerfile and
  nginx.conf. Other matched text files open in the editor as plain text.
- **Content-aware config detection**: ambiguous extensions (`.properties`,
  `.ini`, `.cfg`, `.cnf`, `.conf`, `.config`, `.env`) are sniffed for JSON,
  YAML, TOML, nginx or a loose properties/INI mode, so a JSON file named
  `.properties` or a TOML-ish `.conf` is highlighted as what it really is.
- **Language selector** in the editor bar: shows the detected language
  (`Auto · TOML`, `Auto · Properties`, …) and lets the user override it
  (JSON/YAML/TOML/Properties-INI/Batch/Shell/… or plain text). Overrides
  reconfigure CodeMirror live and are remembered per file in `localStorage`.
- **Indentation**: Tab inserts four spaces, auto-indent, bracket matching and
  closing, code folding, undo/redo, search (`Ctrl+F`), go to line.
- **Save with `Ctrl/Cmd+S`** or the modal's own Save button; the write goes
  through the panel's file manager (`update-file`), with the user's session and
  permissions.
- **Keeps the file's line endings**: a CRLF file is saved back as CRLF.
- **Wrap toggle** in the editor bar (off by default: long lines scroll
  horizontally, as in a normal editor).
- **Light/dark theme** follows the panel (`html.dark` / `html.light`); dark
  uses one-dark, light uses the panel's `--gameap-*` tokens.
- **Unsaved indicator** (●) and `Saved` marker in the bar.
- **UI in English, Spanish and Russian** (follows the panel language; `en` / `es-MX` / `ru`).

## How it plugs into the panel

The plugin registers two `fileEditors` entries:

| Entry | Match | Where it appears |
|---|---|---|
| `codemirror` | extension list (JSON, YAML, TOML, properties/ini/cfg/conf, bat/cmd, sh, lua, xml, sql, js/ts, ps1, txt/log, …) | Context menu **Edit with Code editor** and double-click default for those files |
| `codemirror-names` | `^(Dockerfile\|dockerfile)$` | Same, for files without an extension |

Other file types keep the panel's own handling (image/video/PDF preview or the
basic text editor). The menu item is only shown with the `game-server-files`
ability.

**Config and Batch tokenizers**: the legacy CodeMirror `properties` mode emits
token names that one-dark does not style (keys and values ended up plain), so
ambiguous config files use a small custom tokenizer (`config.js`) with real
tags for keys, values, numbers, booleans, comments, sections and operators.
Batch files use a custom tokenizer too (`batch.js`), because
`@codemirror/legacy-modes` ships no batch mode.

The plugin is minimal on purpose:

- **No host permissions**: it does not request `files`, `manage_servers` or
  anything else. It never touches a node; saving is done by the panel's file
  manager with the logged-in user's token.
- The WASM only exposes `GetInfo`, `GetHTTPRoutes`/`HandleHTTPRequest` and
  `GetFrontendBundle`.
- The bundle served in `/plugins.js` is small (~7 kB) and wrapped in a single
  IIFE with one top-level export (`fileEditPlugin`). CodeMirror itself
  (~852 kB, ~252 kB gzip) is served from the plugin's own route
  `GET /api/plugins/d5fnhgognq5ek/editor-module` (requires login) and imported the
  first time a file is opened; the module is cached for the rest of the page
  lifetime. The wrap and build guards live in `frontend/scripts/`.
- The plugin id is `d5fnhgognq5ek` (its plugins.gameap.dev Store id): it has to be a canonical base32 id, because the
  panel normalizes `/api/plugins/<id>/…` with
  `CompactPluginID(ParsePluginID(id))` before matching routes (an id like
  `editor` normalizes to another string and the route answers 404).

## Install

1. Panel → **Plugins** → upload `dist/editor.wasm`.
2. No permissions to grant; activate it.
3. Open a server → **Files** → double-click a `.toml`, `.json`, `.yaml`, etc.,
   or right-click → **Edit with Code editor**.

If the plugin is disabled or removed, the file manager falls back to its built-in
editor; nothing else changes.

## Configuration for releases

Two files at the repository root are the single source of truth and are
validated on every frontend build (`frontend/scripts/check-config.mjs`):

- `VERSION` — semver of the plugin; must match `frontend/package.json`. The
  Makefile bakes it into `GetInfo().Version` (`-ldflags -X main.version=…`) and
  Vite injects it into `PluginDefinition.version` and the on-demand module URL
  (`?v=<version>`).
- `PLUGIN_ID` — canonical base32 plugin id. The Makefile bakes it into
  `GetInfo().Id` and Vite injects it into `PluginDefinition.id` and the
  `/api/plugins/<id>/editor-module` route URL. The id is the 13-character
  Store id (`d5fnhgognq5ek`); keep `PLUGIN_ID` in sync with it before every
  version upload.

When bumping a release, update `VERSION` and `frontend/package.json` (e.g.
`npm version 1.0.0 --no-git-tag-version` inside `frontend/`), then rebuild.

## Development

The Go plugin SDK lives inside the panel repository and is not published as a
versioned module, so the build uses a local checkout (`.deps/gameap`):

```bash
make deps     # clone gameap at GAMEAP_VERSION (default: v4.5.11) into .deps/gameap
make test     # frontend unit tests (node --test)
make frontend # npm ci + vite build (wrapped plugin.js, on-demand editor.js, CSS)
make build    # dist/editor.wasm (Go 1.27+, wasip1)
make inspect  # list host imports and guest exports of the wasm
```

Frontend build details:

```bash
cd frontend
npm ci
npm test        # node --test tests/*.test.mjs
npm run build   # check-config → vite build → wrap-plugin → check-bundle → editor build
```

The second Vite config (`vite.editor.config.js`) builds the on-demand
CodeMirror module; it has no externals and no sibling chunks. The bundle shape
is enforced by `scripts/check-bundle.mjs` because GameAP concatenates every
plugin bundle into one `/plugins.js` module.

## Release

`.github/workflows/build.yml` runs tests and the wasm build on push/PR.
`.github/workflows/release.yml` publishes on a GitHub Release:

1. The release tag (`vX.Y.Z`) must match `VERSION`.
2. Builds and inspects the wasm; signs it if `GPG_SIGNING_KEY` is set.
3. Uploads the version to
   `https://plugins.gameap.dev/api/ci/plugins/$GAMEAP_PLUGIN_ID/versions`
   using the `GAMEAP_DEPLOY_TOKEN` secret, with `GAMEAP_PLUGIN_ID` as a
   repository variable and `min_gameap_version=4.5.11`.
4. Attaches `editor.wasm` (and the `.asc` signature when present) to the
   GitHub release.

Store listing copy, icon and the pre-publish checklist live in
[`docs/store-listing.md`](docs/store-listing.md) and [`assets/`](assets/).

## Notes and limits

- Built and verified against panel **v4.5.11**.
- The panel modal hands the editor files up to **1 MiB** (`MAX_EDIT_FILE_SIZE`);
  larger files skip the plugin editor (content type `text`). Supporting bigger
  files would need `contentType: 'none'` and loading the file through the
  file-manager API from the editor.
- The plugin is installed panel-wide (one admin action); per-user visibility
  follows the `game-server-files` ability.

## License

MIT — see [`LICENSE`](LICENSE). CodeMirror and its language packages are MIT;
see the `@codemirror/*` packages in `frontend/package.json`.
