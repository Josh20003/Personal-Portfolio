export function safeLink(value, local = false) {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) return false
  try {
    const base = 'https://local.invalid'
    const url = new URL(value, base)
    if (url.username || url.password) return false
    if (local && value.startsWith('/') && !value.startsWith('//')) return url.origin === base
    return /^https:\/\//i.test(value) && url.protocol === 'https:' && !!url.hostname
  } catch {
    return false
  }
}
