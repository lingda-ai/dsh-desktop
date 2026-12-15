import UIAbility from '@ohos.app.ability.UIAbility'
import window from '@ohos.window'
import hilog from '@ohos.hilog'
import { NodeHost, ProbeReport, failedChecks } from '../host/NodeHost'

const DOMAIN: number = 0x0001
const TAG: string = 'Lingwu'

export default class EntryAbility extends UIAbility {
  private nodeHost: NodeHost = new NodeHost()

  onCreate(): void {
    hilog.info(DOMAIN, TAG, 'onCreate')
    AppStorage.setOrCreate<boolean>('lingwu:hostReady', false)
  }

  async onWindowStageCreate(windowStage: window.WindowStage): Promise<void> {
    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        hilog.error(DOMAIN, TAG, `loadContent failed: ${err.code}`)
      }
    })

    const homeDir: string = `${this.context.filesDir}/lingwu-home`
    try {
      // Self-check first: a failed probe gives the recovery page a concrete reason instead of "启动失败".
      const report: ProbeReport = await this.nodeHost.probe(homeDir)
      if (!report.ok) {
        const reason: string = failedChecks(report)
        AppStorage.setOrCreate<string>('lingwu:hostError', reason.length > 0 ? reason : '运行时自检未通过')
        hilog.error(DOMAIN, TAG, `probe failed: ${reason}`)
        return
      }
      const endpoint = await this.nodeHost.start(homeDir)
      AppStorage.setOrCreate<string>('lingwu:endpoint', endpoint.url)
      AppStorage.setOrCreate<boolean>('lingwu:hostReady', true)
      hilog.info(DOMAIN, TAG, `host ready on ${endpoint.port}`)
    } catch (error) {
      const message: string = error instanceof Error ? error.message : String(error)
      AppStorage.setOrCreate<string>('lingwu:hostError', message)
      hilog.error(DOMAIN, TAG, `host boot failed: ${message}`)
    }
  }

  onWindowStageDestroy(): void {
    hilog.info(DOMAIN, TAG, 'onWindowStageDestroy')
  }

  async onDestroy(): Promise<void> {
    await this.nodeHost.stop()
    hilog.info(DOMAIN, TAG, 'onDestroy')
  }
}
