/**
 * Front-end shim: the only place allowed to touch the native host bridge.
 * Web UI code depends on this module, never on the injected object directly.
 */
export interface LingwuNative {
  windowMinimize(): Promise<void>
  windowMaximize(): Promise<void>
  windowClose(): Promise<void>
  windowSetTitle(title: string): Promise<void>
  dialogPickDirectory(): Promise<string>
  dialogPickFile(): Promise<string>
  systemOpenExternal(url: string): Promise<void>
  systemRestartHost(): Promise<void>
  systemQuit(): Promise<void>
  notifyPost(title: string, body: string): Promise<void>
  clipboardReadText(): Promise<string>
  clipboardWriteText(text: string): Promise<void>
  pathGetHomeDir(): string
  logWrite(level: string, message: string): void
  updateCheck(): Promise<string>
}

type RawBridge = Partial<LingwuNative>

function raw(): RawBridge | undefined {
  const candidate = (globalThis as Record<string, unknown>)['lingwuNative']
  return candidate && typeof candidate === 'object' ? (candidate as RawBridge) : undefined
}

const unsupported = (method: string) => Promise.reject(new Error(`native bridge unavailable: ${method}`))

export function createNative(): LingwuNative {
  return {
    windowMinimize: () => raw()?.windowMinimize?.() ?? unsupported('windowMinimize'),
    windowMaximize: () => raw()?.windowMaximize?.() ?? unsupported('windowMaximize'),
    windowClose: () => raw()?.windowClose?.() ?? unsupported('windowClose'),
    windowSetTitle: (title) => raw()?.windowSetTitle?.(title) ?? unsupported('windowSetTitle'),
    dialogPickDirectory: () => raw()?.dialogPickDirectory?.() ?? Promise.resolve(''),
    dialogPickFile: () => raw()?.dialogPickFile?.() ?? Promise.resolve(''),
    systemOpenExternal: (url) => raw()?.systemOpenExternal?.(url) ?? unsupported('systemOpenExternal'),
    systemRestartHost: () => raw()?.systemRestartHost?.() ?? unsupported('systemRestartHost'),
    systemQuit: () => raw()?.systemQuit?.() ?? unsupported('systemQuit'),
    notifyPost: (title, body) => raw()?.notifyPost?.(title, body) ?? Promise.resolve(),
    clipboardReadText: () => raw()?.clipboardReadText?.() ?? Promise.resolve(''),
    clipboardWriteText: (text) => raw()?.clipboardWriteText?.(text) ?? Promise.resolve(),
    pathGetHomeDir: () => raw()?.pathGetHomeDir?.() ?? '',
    logWrite: (level, message) => {
      const bridge = raw()
      if (bridge?.logWrite) bridge.logWrite(level, message)
      else console.info(`[lingwu:${level}] ${message}`)
    },
    updateCheck: () => raw()?.updateCheck?.() ?? Promise.resolve('dev')
  }
}

export const native: LingwuNative = createNative()
