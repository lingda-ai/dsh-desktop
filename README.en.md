# DSH Desktop

A cross-platform desktop client for the DeepSeek Harness runtime — install and start working.

## What it is

DSH Desktop is the desktop host for DeepSeek Harness. Harness supplies the full agent runtime (models, tools, sessions, sandbox, scheduling, plugins); this desktop app packages it into something you can install and open: it launches a local Harness instance on startup, manages the port and process lifecycle, and drops you straight into the full interface.

- No separate Node.js or CLI install required.
- Data lives outside the install directory, so upgrades keep settings and sessions.
- The shell stays a shell: agent capability still comes from Harness and its plugins.

## Capabilities

### Install and run

Installing is the entire deployment. The app starts a local Harness instance, owns port allocation, process lifetime and shutdown cleanup.

### Model access

A built-in catalog of mainstream providers: pick a provider, paste an API key, and routes plus model lists are configured for you — no manual model IDs. OpenAI-compatible endpoints are supported. Keys are written only to the local credential store.

### Plugins

Harness's plugin model is preserved: models, tools, skills, sessions, sandbox, scheduling and UI are all replaceable or extensible as plugins. Browse, install, enable and disable plugins in the plugin center, or import locally developed ones.

### Sessions and workspaces

- Sessions, settings and credentials live in the local user data directory and survive upgrades.
- Choose a workspace directory; the agent reads and writes files and runs commands inside it.
- Permission policy governs sensitive operations, and the UI asks before anything that needs approval.

### Local data and security boundary

- Sessions and configuration stay in the local user data directory.
- Renderers run sandboxed with context isolation; no filesystem or native APIs are exposed to the page.
- External links open in the system browser.
- Agent file and command actions are constrained by permission policy. Install only plugins you trust.

### Platforms

| Platform | Distribution | Status |
|---|---|---|
| macOS Apple Silicon | Signed and notarized installer | Supported |
| macOS Intel | Signed and notarized installer | Supported |
| Windows x64 | Signed installer | Supported |
| Windows ARM64 | — | Not supported |
| Linux | — | Not supported |

Harness carries native dependencies for the target platform, so every installer is built on the matching OS and architecture.

## Development and architecture

See `docs/`:

- `docs/development.md` — local setup, verification, patch maintenance, native packaging
- `docs/architecture.md` — startup flow, persistent data, security boundary, recovery and updates

Before submitting changes run `npm test`, `npm run typecheck` and `npm run build`, and exercise the affected app flows by hand. Never put real API keys in issues, logs, screenshots or test data.

## License

MIT. Upstream code and third-party dependencies keep their own licenses; copyright and permission notices remain in `LICENSE` and `THIRD_PARTY_NOTICES.md`.
