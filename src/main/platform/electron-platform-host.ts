import { app, BrowserWindow, clipboard, dialog, Notification, shell } from 'electron'
import { join } from 'node:path'
import type { PlatformHost } from '../../shared/platform/platform-host'

function currentWindow(): BrowserWindow | null {
  return BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0] ?? null
}

/** Electron implementation of the platform contract. Behaviour is unchanged from the pre-refactor main process. */
export function createElectronPlatformHost(): PlatformHost {
  return {
    kind: 'electron',

    async windowMinimize() {
      currentWindow()?.minimize()
    },
    async windowMaximize() {
      const win = currentWindow()
      if (!win) return
      if (win.isMaximized()) win.unmaximize()
      else win.maximize()
    },
    async windowClose() {
      currentWindow()?.close()
    },
    async windowSetTitle(title) {
      currentWindow()?.setTitle(title)
    },
    async windowIsMaximized() {
      return currentWindow()?.isMaximized() ?? false
    },

    async dialogPickDirectory() {
      const win = currentWindow()
      const result = win
        ? await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] })
        : await dialog.showOpenDialog({ properties: ['openDirectory', 'createDirectory'] })
      return result.canceled ? '' : (result.filePaths[0] ?? '')
    },
    async dialogPickFile() {
      const win = currentWindow()
      const options = { properties: ['openFile'] as const }
      const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
      return result.canceled ? '' : (result.filePaths[0] ?? '')
    },
    async dialogSaveFile(defaultName) {
      const win = currentWindow()
      const options = { defaultPath: defaultName }
      const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
      return result.canceled ? '' : (result.filePath ?? '')
    },

    async shellOpenExternal(url) {
      await shell.openExternal(url)
    },

    async clipboardReadText() {
      return clipboard.readText()
    },
    async clipboardWriteText(text) {
      clipboard.writeText(text)
    },

    pathHome() {
      return app.getPath('home')
    },
    pathDownloads() {
      return app.getPath('downloads')
    },

    async notify(title, body) {
      if (!Notification.isSupported()) return
      new Notification({ title, body }).show()
    },
    logWrite(level, message) {
      const sink = level === 'error' ? console.error : level === 'warn' ? console.warn : console.info
      sink(`[lingwu] ${message}`)
    },

    async updateCheck() {
      return app.getVersion()
    },
    async updateInstall() {
      // Desktop keeps the existing updater flow; HarmonyOS delegates installation to the app store.
    },

    async hostRestart() {
      app.relaunch()
      app.exit(0)
    },
    async appQuit() {
      app.quit()
    }
  }
}

export const electronPlatformPaths = {
  harnessHome: () => join(app.getPath('userData'), 'harness')
}
