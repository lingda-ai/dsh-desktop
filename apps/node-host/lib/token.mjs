import { randomBytes, timingSafeEqual } from 'node:crypto'

export const TOKEN_BYTES = 32
export const MIN_TOKEN_LENGTH = 32

/** One-time host token handed to ArkWeb; long enough to make guessing impractical. */
export function createToken(bytes = TOKEN_BYTES) {
  return randomBytes(bytes).toString('hex')
}

export function verifyToken(expected, given) {
  if (typeof expected !== 'string' || typeof given !== 'string') return false
  if (expected.length < MIN_TOKEN_LENGTH || given.length !== expected.length) return false
  const a = Buffer.from(expected)
  const b = Buffer.from(given)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
