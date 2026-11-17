// Small text helpers for the sheet's displays.

/** Parts that have a value, joined: `['Swords', '', 2]` → `Swords • 2`. */
export function joined(parts: unknown[], separator = ' • '): string {
  return parts.filter((part) => part !== undefined && part !== null && part !== '' && part !== false).join(separator)
}

/** A value in brackets, or nothing: `str` → `(STR)` with `upper`. */
export function bracketed(value: unknown, upper = false): string {
  if (value === undefined || value === null || value === '') {
    return ''
  }
  const text = String(value)
  return `(${upper ? text.toUpperCase() : text})`
}
