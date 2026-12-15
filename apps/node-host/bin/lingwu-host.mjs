#!/usr/bin/env node
/**
 * lingwu-host: boots the Harness host for the ArkWeb shell.
 *
 *   lingwu-host.mjs --home=<dir>            start and print the endpoint JSON
 *   lingwu-host.mjs --probe [--json]        run self-checks, exit 0/1 (used on first device boot)
 */
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { startHost } from '../index.mjs'
import { waitForHealth } from '../lib/health.mjs'
import { pruneProfile } from '../lib/profile.mjs'
import { resolveBootProfile } from '../lib/onboarding.mjs'
import { describePlatformLimits } from '../lib/ffi.mjs'

const args = process.argv.slice(2)
const flag = (name) => args.some((arg) => arg === `--${name}`)
const value = (name, fallback = '') => {
  const hit = args.find((arg) => arg.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : fallback
}

const home = value('home', process.env.LINGWU_HOME || join(process.cwd(), '.lingwu-home'))
const probe = flag('probe')
const asJson = flag('json') || probe

async function runProbe() {
  const checks = []
  const record = (name, ok, detail) => checks.push({ name, ok, detail })

  try {
    mkdirSync(home, { recursive: true })
    record('home-writable', true, home)
  } catch (error) {
    record('home-writable', false, error instanceof Error ? error.message : String(error))
  }

  // Informational on desktop (no native build), critical on device (LINGWU_REQUIRE_NATIVE=1).
  const nativePresent = existsSync(join(home, '..', 'liblingwu_sqlite.so'))
  record('native-sqlite', process.env.LINGWU_REQUIRE_NATIVE === '1' ? nativePresent : true,
    nativePresent ? 'present' : 'absent (dev host)')
  record('profile-mode', true, resolveBootProfile({ profileExists: existsSync(join(home, 'profile.json')), appVersion: '1.0.0' }).mode)

  const pruned = pruneProfile({ name: 'lingwu', bundles: [{ name: '@deepseek-ai/dsh-skill-office', enabled: true }] })
  record('profile-prune', pruned.disabled.length === 1, pruned.disabled.join(',') || 'none')

  let host
  try {
    host = await startHost({ homeDir: home })
    record('host-listen', true, host.url)
    const health = await waitForHealth({ url: host.url, timeoutMs: 5000, intervalMs: 100 })
    record('host-health', health.ok, health.ok ? `${health.attempts} attempt(s)` : health.lastError)
  } catch (error) {
    record('host-listen', false, error instanceof Error ? error.message : String(error))
  } finally {
    if (host) await host.close()
  }

  const limits = describePlatformLimits()
  for (const [key, available] of Object.entries(limits)) {
    record(`limit-${key}`, true, available ? 'available' : 'unavailable (expected)')
  }

  const ok = checks.every((check) => check.ok)
  if (asJson) {
    process.stdout.write(`${JSON.stringify({ ok, home, checks }, null, 2)}\n`)
  } else {
    for (const check of checks) process.stdout.write(`${check.ok ? 'PASS' : 'FAIL'}  ${check.name}  ${check.detail}\n`)
    process.stdout.write(ok ? '\nprobe ok\n' : '\nprobe failed\n')
  }
  return ok ? 0 : 1
}

async function runHost() {
  const endpoint = await startHost({ homeDir: home })
  process.stdout.write(`${JSON.stringify({ port: endpoint.port, url: endpoint.url, token: endpoint.token })}\n`)

  const shutdown = async () => {
    await endpoint.close()
    process.exit(0)
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

const code = probe ? await runProbe() : (await runHost(), 0)
if (probe) process.exit(code)
