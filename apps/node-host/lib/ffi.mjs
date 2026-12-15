export class PlatformCapabilityError extends Error {
  constructor(capability) {
    this.capability = capability
    super(`capability unavailable on HarmonyOS: ${capability}`)
    this.name = 'PlatformCapabilityError'
  }
}

/**
 * koffi / node-ffi style native calls are not available inside the HarmonyOS app sandbox.
 * Callers must branch on this instead of catching arbitrary load errors.
 */
export const FFI_AVAILABLE = false

export function requireFfi(feature = 'ffi') {
  throw new PlatformCapabilityError(feature)
}

export function describePlatformLimits() {
  return {
    ffi: FFI_AVAILABLE,
    ripgrep: false,
    office: false,
    cua: false,
    terminal: false
  }
}
