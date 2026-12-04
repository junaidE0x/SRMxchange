// lib/guide.ts
// Bump GUIDE_VERSION whenever the rules change; everyone is then asked to accept again.
export const GUIDE_KEY = 'srmx-guide-accepted'
export const GUIDE_VERSION = 'v1'

export function hasAcceptedGuide(): boolean {
  try {
    return localStorage.getItem(GUIDE_KEY) === GUIDE_VERSION
  } catch {
    return false // storage blocked (private mode etc.)
  }
}

export function acceptGuide() {
  try {
    localStorage.setItem(GUIDE_KEY, GUIDE_VERSION)
  } catch {}
}