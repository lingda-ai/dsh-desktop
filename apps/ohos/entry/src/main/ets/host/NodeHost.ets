import libnode from 'libnode.so'
import hilog from '@ohos.hilog'

const DOMAIN: number = 0x0001
const TAG: string = 'Lingwu.Host'

export interface HostEndpoint {
  port: number
  url: string
  token: string
}

export interface ProbeCheck {
  name: string
  ok: boolean
  detail: string
}

export interface ProbeReport {
  ok: boolean
  home: string
  checks: ProbeCheck[]
}

/**
 * Owns the in-process Node runtime that carries the DeepSeek Harness host.
 * Port allocation, one-time token and health checking live in apps/node-host.
 */
export class NodeHost {
  private endpoint: HostEndpoint | undefined = undefined

  async probe(homeDir: string): Promise<ProbeReport> {
    const raw: string = await libnode.runProbe(JSON.stringify({ homeDir: homeDir }))
    return JSON.parse(raw) as ProbeReport
  }

  async start(homeDir: string): Promise<HostEndpoint> {
    if (this.endpoint !== undefined) {
      return this.endpoint
    }
    const raw: string = await libnode.startHost(JSON.stringify({ homeDir: homeDir }))
    const parsed: HostEndpoint = JSON.parse(raw) as HostEndpoint
    if (parsed.port <= 0 || parsed.token.length < 32) {
      throw new Error('host endpoint is invalid')
    }
    this.endpoint = parsed
    hilog.info(DOMAIN, TAG, `node runtime ${libnode.nodeVersion()}`)
    return parsed
  }

  async stop(): Promise<void> {
    if (this.endpoint === undefined) {
      return
    }
    await libnode.stopHost()
    this.endpoint = undefined
  }
}

/** Only the failing checks, one per line, for the recovery page. */
export function failedChecks(report: ProbeReport): string {
  const lines: string[] = []
  for (const check of report.checks) {
    if (!check.ok) {
      lines.push(`${check.name}: ${check.detail}`)
    }
  }
  return lines.join('\n')
}
