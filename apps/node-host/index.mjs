/**
 * Host runtime entry: allocate a loopback port, mint a one-time token,
 * serve the bridge handshake, and report readiness to the ArkTS shell.
 *
 * This file runs on the in-process libnode runtime; it has no Electron dependency.
 */
import http from 'node:http'
import { allocatePort } from './lib/port.mjs'
import { createToken, verifyToken } from './lib/token.mjs'
import { HEALTH_PATH } from './lib/health.mjs'
import { pruneProfile } from './lib/profile.mjs'

export const HOST_HEADER = 'x-lingwu-token'

export async function startHost(options = {}) {
  const { homeDir = '.', host = '127.0.0.1', port: requestedPort = 0, token: presetToken } = options
  const port = requestedPort || (await allocatePort(host))
  const token = presetToken || createToken()

  const server = http.createServer((req, res) => {
    const url = req.url || '/'
    if (url.startsWith(HEALTH_PATH)) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ status: 'ok', pid: process.pid, home: homeDir }))
      return
    }
    if (!verifyToken(token, String(req.headers[HOST_HEADER] || ''))) {
      res.writeHead(401, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ error: 'unauthorized' }))
      return
    }
    res.writeHead(404, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ error: 'not found' }))
  })

  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, host, resolve)
  })

  const address = server.address()
  const actualPort = typeof address === 'object' && address ? address.port : port

  return {
    port: actualPort,
    token,
    url: `http://${host}:${actualPort}`,
    homeDir,
    close: () => new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())))
  }
}

export function prepareProfile(profile) {
  return pruneProfile(profile)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const homeDir = process.argv[2] || process.env.LINGWU_HOME || '.'
  startHost({ homeDir }).then((endpoint) => {
    process.stdout.write(`${JSON.stringify({ port: endpoint.port, url: endpoint.url, token: endpoint.token })}\n`)
  })
}
