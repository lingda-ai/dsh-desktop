import libnode from 'libnode.so'
import hilog from '@ohos.hilog'

const DOMAIN: number = 0x0001
const TAG: string = 'Lingwu.Host'

export interface HostEndpoint {
  port: number
  url: string
  token: string
}

/**
 * Owns the in-process Node runtime that carries the DeepSeek Harness host.
 * Port allocation, one-time token and health checking live in apps/node-host.
 */
export class NodeHost {
  private endpoint: HostEndpoint | undefined = undefined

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
