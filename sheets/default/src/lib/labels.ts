// The system's texts, which come with the first state: main.ts mounts the sheet once it has the
// entity, so these never give keys.

export const { t, label } = EP

/**
 * A text with its `{name}` placeholders filled in: `tf('Common.RollName', { name: 'Swords' })`.
 * A placeholder without a value stays as written.
 */
export function tf(key: string, values: Record<string, string | number>) {
  return t(key).replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match))
}
