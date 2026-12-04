// lib/phone.ts
// Normalises Indian mobile numbers for storage and formats them for display.

// Returns "+91XXXXXXXXXX" for valid input, "" for empty input,
// or null if the number is invalid.
export function normalizePhone(input: string): string | null {
  if (!input.trim()) return '' // phone is optional

  // Keep digits only, so spaces, dashes and the + sign all disappear
  let digits = input.replace(/\D/g, '')

  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2) // already had the +91 / 91 prefix
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1) // 0-prefixed local format, e.g. 098745 43210
  }

  // Indian mobile numbers are 10 digits and start with 6, 7, 8 or 9
  if (!/^[6-9]\d{9}$/.test(digits)) return null

  return `+91${digits}`
}

// Turns a stored number into "+91 98745 43210".
// Anything unrecognised is returned unchanged so old rows never break the UI.
export function formatPhone(stored?: string | null): string {
  if (!stored) return ''
  const digits = stored.replace(/\D/g, '')
  const local =
    digits.length === 12 && digits.startsWith('91') ? digits.slice(2)
    : digits.length === 10 ? digits
    : null
  if (!local) return stored
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`
}