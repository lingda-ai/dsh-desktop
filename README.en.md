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

The meta package adds five panels across four places in the UI. No extra window is needed.

![Where the plugin panels sit](docs/assets/plugin-panel-map.png)

> This is the desktop layout schematic, showing where each panel lands. In the `web` profile all five live in the right rail and can stay open as separate tabs.

| Location | Panel | What you see first |
|---|---|---|
| Sidebar | Ledger | Tokens, cost and cache-hit rate for this session; turns red as the budget runs out |
| Sidebar | Fuel | Remaining share of the day / week / month quota, and whether the downgrade fired |
| Main area | Skyport | One card: today's spend, budget left, whether the last change can be rolled back |
| Task detail | Blackbox | A timeline with the most expensive step highlighted; compare two sessions |
| Settings | Hangar | Snapshots with time and diff summary, one click to roll back |

With no plugins installed, DSH Desktop is a plain desktop host; the panels grow only after you install them, and disappear when you uninstall.

### Verified on a real machine

The screenshots below are not mock-ups: they come from a real install, a real session and real money on a Linux box. The host is the `web` profile of DeepSeek Harness `0.2.3-alpha.3`, the plugin is `@lingda-ai/dsh-plugin-skyport-kit@0.1.1`, the model `DeepSeek-V4.1-Flash`. The desktop app runs the same host and the same plugins.

The five entries in the right rail:

![Five panel entries in the right rail](docs/assets/panel-rail.png)

<table>
<tr>
<td width="50%"><img src="docs/assets/panel-ledger.png" width="360"><br><sub>Ledger: 2 calls, ¥0.0124, 11,776 cached tokens (50% of input), ¥0.0115 saved</sub></td>
<td width="50%"><img src="docs/assets/panel-skyport.png" width="360"><br><sub>Skyport: 5 sessions today, ¥0.0124, 0.2% of budget used, three stations online</sub></td>
</tr>
<tr>
<td><img src="docs/assets/panel-fuel.png" width="360"><br><sub>Fuel: ¥0.0488 used of ¥20.00, downgrade to v4-flash at the limit</sub></td>
<td><img src="docs/assets/panel-blackbox.png" width="360"><br><sub>Blackbox: per-step cost over 2 steps, ¥0.0119 on the priciest, structure only</sub></td>
</tr>
<tr>
<td><img src="docs/assets/panel-hangar.png" width="360"><br><sub>Hangar: a 54-file / 71.1KB snapshot, intact, with a copy-paste rollback command</sub></td>
<td><b>Full install and verification record</b><br><br>Four measured findings: <code>refs</code> holds the secret itself rather than a pointer; account auth is not the cause of the 401 (both routes coexist); panel entries sit in the right-rail tab strip; an unknown model in the price table yields spend without an amount.<br><br><a href="docs/verified-install.md">docs/verified-install.md</a></td>
</tr>
</table>

The ledger also registers a `ledger_query` tool, so a session can ask what it has spent — measured reply:

```
cost: 0.004270 CNY
tokens: input 2715 / output 322 / cacheRead 45568 / cacheWrite 0
```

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

## Community

- Questions and usage: [GitHub Discussions](https://github.com/lingda-ai/dsh-desktop/discussions) — searchable, and answers stay here instead of vanishing in a chat group.
- WeChat users (Chinese community): search the official account **林正深研 (WeChat ID: linzhengview)** and reply `群` to get the group invite. The QR code is a static code — it does not expire.
- Want to see what a real install looks like first: [verified install log](docs/verified-install.md).

## Development and architecture

See `docs/`:

- `docs/development.md` — local setup, verification, patch maintenance, native packaging
- `docs/architecture.md` — startup flow, persistent data, security boundary, recovery and updates

Before submitting changes run `npm test`, `npm run typecheck` and `npm run build`, and exercise the affected app flows by hand. Never put real API keys in issues, logs, screenshots or test data.

## License

MIT. Upstream code and third-party dependencies keep their own licenses; copyright and permission notices remain in `LICENSE` and `THIRD_PARTY_NOTICES.md`.
