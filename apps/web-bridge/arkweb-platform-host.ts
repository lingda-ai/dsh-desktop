import { native } from './lingda-native'
import type { PlatformHost } from '../../../src/shared/platform/platform-host'

/** Anything the HarmonyOS shell cannot provide throws this so callers can degrade instead of crashing. */
export class PlatformCapabilityError extends Error {
  constructor(readonly capability: string) {
    super(`capability unavailable on HarmonyOS: ${capability}`)
    this.name = 'PlatformCapabilityError'
  }
}

/**
 * ArkWeb implementation of the platform contract.
 * Everything routes through the injected lingwuNative bridge; nothing imports electron.
 */
export function createArkWebPlatformHost(): PlatformHost {
  let maximized = false

  return {
    kind: 'arkweb',

    windowMinimize: () => native.windowMinimize(),
    windowMaximize: async () => {
      await native.windowMaximize()
      maximized = !maximized
    },
    windowClose: () => native.windowClose(),
    windowSetTitle: (title) => native.windowSetTitle(title),
    // HarmonyOS has no synchronous "is maximized" query; the shell tracks its own toggles.
    windowIsMaximized: async () => maximized,

    dialogPickDirectory: () => native.dialogPickDirectory(),
    dialogPickFile: () => native.dialogPickFile(),
    // The document picker only returns existing files, so save flows pass through it and rename afterwards.
    dialogSaveFile: async () => native.dialogPickFile(),

    shellOpenExternal: (url) => native.systemOpenExternal(url),

    clipboardReadText: () => native.clipboardReadText(),
    clipboardWriteText: (text) => native.clipboardWriteText(text),

    pathHome: () => native.pathGetHomeDir(),
    // Downloads live under the app sandbox on HarmonyOS; there is no shared Downloads directory.
    pathDownloads: () => `${native.pathGetHomeDir()}/Downloads`,

    notify: (title, body) => native.notifyPost(title, body),
    logWrite: (level, message) => native.logWrite(level, message),

    updateCheck: () => native.updateCheck(),
    // AppGallery owns install and rollout; the in-app layer only points the user there.
    updateInstall: async () => {
      throw new PlatformCapabilityError('updateInstall')
    },

    hostRestart: () => native.systemRestartHost(),
    appQuit: () => native.systemQuit()
  }
}
