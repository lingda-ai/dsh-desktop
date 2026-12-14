import net from 'node:net'

/** Allocate a free loopback port by binding to port 0 and releasing it. */
export function allocatePort(host = '127.0.0.1') {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.once('error', reject)
    server.listen(0, host, () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      server.close(() => {
        if (!port) reject(new Error('failed to allocate a loopback port'))
        else resolve(port)
      })
    })
  })
}
