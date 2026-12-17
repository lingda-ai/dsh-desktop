import window from '@ohos.window'
import picker from '@ohos.file.picker'
import pasteboard from '@ohos.pasteboard'
import notificationManager from '@ohos.notificationManager'
import common from '@ohos.app.ability.common'
import bundleManager from '@ohos.bundle.bundleManager'
import hilog from '@ohos.hilog'

const DOMAIN: number = 0x0001
const TAG: string = 'Lingwu.Bridge'

/** Flat surface exposed to the Web UI as window.lingwuNative. Keep in sync with contract/native-api.json. */
export const BRIDGE_METHODS: string[] = [
  'windowMinimize',
  'windowMaximize',
  'windowClose',
  'windowSetTitle',
  'dialogPickDirectory',
  'dialogPickFile',
  'systemOpenExternal',
  'systemRestartHost',
  'systemQuit',
  'notifyPost',
  'clipboardReadText',
  'clipboardWriteText',
  'pathGetHomeDir',
  'logWrite',
  'updateCheck'
]

export class NativeBridge {
  private context: common.UIAbilityContext

  constructor(context: common.UIAbilityContext) {
    this.context = context
  }

  async windowMinimize(): Promise<void> {
    const win = await window.getLastWindow(this.context)
    await win.minimize()
  }

  async windowMaximize(): Promise<void> {
    const win = await window.getLastWindow(this.context)
    await win.maximize()
  }

  async windowClose(): Promise<void> {
    const win = await window.getLastWindow(this.context)
    await win.destroy()
  }

  async windowSetTitle(title: string): Promise<void> {
    // API 12 的 @ohos.window 没有 setWindowTitle；窗口标题由 module.json5 的 label 决定，
    // 这里只记录一次，便于 Web 侧统一调用而不必分支。
    hilog.info(DOMAIN, TAG, `title requested: ${title}`)
  }

  async dialogPickDirectory(): Promise<string> {
    const view = new picker.DocumentViewPicker(this.context)
    const options = new picker.DocumentSelectOptions()
    options.fileSuffixFilters = []
    const uris: string[] = await view.select(options)
    return uris.length > 0 ? uris[0] : ''
  }

  async dialogPickFile(): Promise<string> {
    return this.dialogPickDirectory()
  }

  async systemOpenExternal(url: string): Promise<void> {
    await this.context.openLink(url)
  }

  async systemRestartHost(): Promise<void> {
    hilog.info(DOMAIN, TAG, 'restart requested by web ui')
  }

  async systemQuit(): Promise<void> {
    this.context.terminateSelf()
  }

  async notifyPost(title: string, body: string): Promise<void> {
    try {
      await notificationManager.publish({
        id: Date.now() % 100000,
        content: {
          notificationContentType: notificationManager.ContentType.NOTIFICATION_CONTENT_BASIC_TEXT,
          normal: { title: title, text: body, additionalText: '' }
        }
      })
    } catch (error) {
      // Notifications are best-effort: a denied permission must not break a tool run.
      const message: string = error instanceof Error ? error.message : String(error)
      hilog.warn(DOMAIN, TAG, `notification skipped: ${message}`)
    }
  }

  async clipboardReadText(): Promise<string> {
    try {
      const data = await pasteboard.getSystemPasteboard().getData()
      return data.getPrimaryText()
    } catch (error) {
      const message: string = error instanceof Error ? error.message : String(error)
      hilog.warn(DOMAIN, TAG, `clipboard read failed: ${message}`)
      return ''
    }
  }

  async clipboardWriteText(text: string): Promise<void> {
    const data = pasteboard.createData(pasteboard.MIMETYPE_TEXT_PLAIN, text)
    await pasteboard.getSystemPasteboard().setData(data)
  }

  pathGetHomeDir(): string {
    return `${this.context.filesDir}/lingwu-home`
  }

  logWrite(level: string, message: string): void {
    if (level === 'error') {
      hilog.error(DOMAIN, TAG, message)
      return
    }
    hilog.info(DOMAIN, TAG, message)
  }

  async updateCheck(): Promise<string> {
    const info = bundleManager.getBundleInfoForSelfSync(bundleManager.BundleFlag.GET_BUNDLE_INFO_DEFAULT)
    return info.versionName
  }
}
