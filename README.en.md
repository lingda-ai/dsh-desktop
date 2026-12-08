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

## The lingda-ai plugin set

DSH Desktop is only a host; capabilities come from plugins. lingda-ai maintains an open-source set of cost, recovery and observability plugins for the DeepSeek Harness ecosystem, all listed in the DSH plugin directory and installable by package name from the plugin center.

| Plugin | Package | What it does |
|---|---|---|
| Ledger | `dsh-plugin-ledger` | Session cost ledger: per-session tokens, cost, cache-hit rate and a budget guard in the sidebar, plus a `ledger_query` tool for the agent |
| Quota | `dsh-plugin-quota` | Cycle budgets and circuit breaking: daily/weekly/monthly spend caps that notify or downgrade the model at the limit |
| Replay | `dsh-plugin-replay` | Black box for sessions: timeline, hotspot attribution and session comparison; records structure, not content |
| Vault | `dsh-plugin-vault` | Configuration backup and rollback: snapshot before installing plugins or editing a profile, revert with one command; credentials are never copied |
| Skyport | `dsh-plugin-skyport` | Cockpit: today's spend, remaining budget and whether the last change can still be rolled back, in one screen |
| Tower | `dsh-plugin-tower` | Task tower: visualize work items, dependencies and delivery flow |
| Hublink | `dsh-plugin-hublink` | LingPort collector: outbox, batched idempotent ingest, allowlist redaction, 0600 credentials |

To get the panels without installing each one, use the meta package:

```
dsh-plugin-skyport-kit
```

It installs Skyport, Replay, Quota, Vault and Ledger in one step. Tower and Hublink are deliberately outside the bundle: Tower is task management, and Hublink needs an explicit `hubUrl` and refuses to start without one.

### What you see after installing

The meta package adds five panels across four places in the UI. No extra window is needed:

```mermaid
flowchart LR
    subgraph S["Sidebar"]
        A["Ledger<br/>session tokens / cost / cache hit"]
        B["Quota<br/>today's budget left / breaker state"]
    end
    subgraph M["Main area"]
        C["Skyport cockpit<br/>spend · budget left · rollback available"]
    end
    subgraph T["Task detail"]
        D["Replay timeline<br/>step duration and hotspot attribution"]
    end
    subgraph G["Settings"]
        E["Vault<br/>snapshots and one-click rollback"]
    end
    A -.-> C
    B -.-> C
    E -.-> C
```

| Location | Panel | What you see first |
|---|---|---|
| Sidebar | Ledger | Session tokens, converted cost and cache-hit rate; turns amber near the budget |
| Sidebar | Quota | Remaining share of the daily / weekly / monthly cap, and whether the breaker has downgraded the model |
| Main area | Skyport | One overview card: spend, budget left, and whether the last change can still be rolled back |
| Task detail | Replay | A timeline marking the slowest steps; switch to compare two sessions |
| Settings | Vault | Snapshot list with time and change summary; one click to roll back |

Without any plugin, DSH Desktop is a clean desktop host. These areas appear only when plugins are installed, and uninstalling returns the UI to its original state.

Repositories live at `https://github.com/lingda-ai/<package>`, for example `https://github.com/lingda-ai/dsh-plugin-ledger`. Install steps, permission boundaries and the meta package are described in [docs/plugins.md](docs/plugins.md).

### Where plugins come from and where they land

- Plugins are decoupled from the desktop shell: the same plugin runs in DSH Desktop and in a plain CLI Harness.
- Plugins land in a profile under the local user data directory, never in the install directory, so desktop upgrades keep them.
- Install only plugins you trust. Plugins can read and write workspace files and run commands; Harness permission policy bounds what they can do.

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
