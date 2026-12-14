/**
 * Platform host contract shared by every desktop shell.
 * Electron (macOS / Windows / Linux) and ArkWeb (HarmonyOS) both implement this surface,
 * so feature code never imports electron or the native bridge directly.
 */
export interface PlatformHost {
  readonly kind: 'electron' | 'arkweb'

  windowMinimize(): Promise<void>
  windowMaximize(): Promise<void>
  windowClose(): Promise<void>
  windowSetTitle(title: string): Promise<void>
  windowIsMaximized(): Promise<boolean>

  dialogPickDirectory(): Promise<string>
  dialogPickFile(): Promise<string>
  dialogSaveFile(defaultName: string): Promise<string>

  shellOpenExternal(url: string): Promise<void>

  clipboardReadText(): Promise<string>
  clipboardWriteText(text: string): Promise<void>

  pathHome(): string
  pathDownloads(): string

  notify(title: string, body: string): Promise<void>
  logWrite(level: string, message: string): void

  updateCheck(): Promise<string>
  updateInstall(): Promise<void>

  hostRestart(): Promise<void>
  appQuit(): Promise<void>
}

export const PLATFORM_METHODS: ReadonlyArray<keyof PlatformHost> = [
  'windowMinimize',
  'windowMaximize',
  'windowClose',
  'windowSetTitle',
  'windowIsMaximized',
  'dialogPickDirectory',
  'dialogPickFile',
  'dialogSaveFile',
  'shellOpenExternal',
  'clipboardReadText',
  'clipboardWriteText',
  'pathHome',
  'pathDownloads',
  'notify',
  'logWrite',
  'updateCheck',
  'updateInstall',
  'hostRestart',
  'appQuit'
]
