import webview from '@ohos.web.webview'
import common from '@ohos.app.ability.common'
import { NativeBridge, BRIDGE_METHODS } from '../host/Bridge'

@Entry
@Component
struct Index {
  controller: webview.WebviewController = new webview.WebviewController()
  @StorageProp('lingwu:endpoint') endpoint: string = ''
  @StorageProp('lingwu:hostReady') hostReady: boolean = false
  @StorageProp('lingwu:hostError') hostError: string = ''

  private bridge: NativeBridge = new NativeBridge(this.getUIContext().getHostContext() as common.UIAbilityContext)

  build() {
    Column() {
      if (this.hostError.length > 0) {
        this.RecoveryView()
      } else if (!this.hostReady || this.endpoint.length === 0) {
        this.BootView()
      } else {
        Web({ src: this.endpoint, controller: this.controller })
          .domStorageAccess(true)
          .fileAccess(false)
          .javaScriptAccess(true)
          .width('100%')
          .height('100%')
          .onControllerAttached(() => {
            this.controller.registerJavaScriptProxy(this.bridge, 'lingwuNative', BRIDGE_METHODS)
          })
          .onErrorReceive((event) => {
            if (event) {
              this.hostError = `页面加载失败：${event.error.getErrorInfo()}`
            }
          })
      }
    }
    .width('100%')
    .height('100%')
  }

  @Builder
  BootView() {
    Column({ space: 12 }) {
      LoadingProgress().width(48).height(48)
      Text('灵坞正在启动本地运行时…').fontSize(14).fontColor('#666666')
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
  }

  @Builder
  RecoveryView() {
    Column({ space: 16 }) {
      Text('运行时未能启动').fontSize(18).fontWeight(FontWeight.Medium)
      Column({ space: 4 }) {
        ForEach(this.errorLines(), (line: string) => {
          Text(line).fontSize(12).fontColor('#8A8A8A').fontFamily('monospace').textAlign(TextAlign.Start).width('100%')
        }, (line: string) => line)
      }
      .padding({ left: 32, right: 32 })
      .width('100%')
      Button('重试').onClick(() => {
        this.hostError = ''
      })
      Button('导出日志').backgroundColor('#F0F0F0').fontColor('#333333').onClick(() => {
        this.bridge.logWrite('error', `recovery: ${this.hostError}`)
      })
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
  }

  private errorLines(): string[] {
    const text: string = this.hostError.length > 0 ? this.hostError : '未知错误'
    return text.split('\n')
  }
}
