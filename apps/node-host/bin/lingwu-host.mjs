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
import { runProbe } from '../lib/probe.mjs'

const args = process.argv.slice(2)
const flag = (name) => args.some((arg) => arg === `--${name}`)
const value = (name, fallback = '') => {
  const hit = args.find((arg) => arg.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : fallback
}

const home = value('home', process.env.LINGWU_HOME || join(process.cwd(), '.lingwu-home'))
const probe = flag('probe')
const asJson = flag('json') || probe

async function probeCommand() {
  const report = await runProbe({
    home,
    requireNative: process.env.LINGWU_REQUIRE_NATIVE === '1',
    ensureDir: async (dir) => mkdirSync(dir, { recursive: true }),
    exists: existsSync,
    startHost,
    waitForHealth,
    pruneProfile,
    resolveBootProfile,
    limits: describePlatformLimits()
  })

  if (asJson) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
  } else {
    for (const check of report.checks) process.stdout.write(`${check.ok ? 'PASS' : 'FAIL'}  ${check.name}  ${check.detail}\n`)
    process.stdout.write(report.ok ? '\nprobe ok\n' : '\nprobe failed\n')
  }
  return report.ok ? 0 : 1
}

async function hostCommand() {
  const endpoint = await startHost({ homeDir: home })
  process.stdout.write(`${JSON.stringify({ port: endpoint.port, url: endpoint.url, token: endpoint.token })}\n`)

  const shutdown = async () => {
    await endpoint.close()
    process.exit(0)
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

if (probe) {
  process.exit(await probeCommand())
} else {
  await hostCommand()
}
