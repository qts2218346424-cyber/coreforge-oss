export const DEFAULT_SHARE_TITLE = 'CoreForge 研核笔记'
export const MAX_SHARE_SNIPPET_LEN = 80

export interface MobileSharePayload {
  title: string
  text: string
  url: string
}

export interface BuildSharePayloadInput {
  title?: string
  path?: string
  origin?: string
  noteSnippet?: string
}

export function isNativeShareSupported(
  nav?: { share?: unknown } | null,
): boolean {
  const target =
    nav === undefined
      ? typeof navigator !== 'undefined'
        ? (navigator as unknown as { share?: unknown })
        : null
      : nav
  return Boolean(target && typeof target.share === 'function')
}

export function buildMobileSharePayload(
  input: BuildSharePayloadInput,
): MobileSharePayload {
  const title = String(input.title ?? '').trim() || DEFAULT_SHARE_TITLE
  const snippetRaw = String(input.noteSnippet ?? '').trim().replace(/\s+/g, ' ')
  const text =
    snippetRaw.length > MAX_SHARE_SNIPPET_LEN
      ? `${snippetRaw.slice(0, MAX_SHARE_SNIPPET_LEN - 1)}…`
      : snippetRaw || `来自 ${title}`

  const rawPath = String(input.path ?? '').trim()
  let url = ''
  if (/^https?:\/\//i.test(rawPath)) {
    url = rawPath
  } else {
    const origin = String(input.origin ?? '').trim().replace(/\/+$/, '')
    const normPath = rawPath ? (rawPath.startsWith('/') ? rawPath : `/${rawPath}`) : '/'
    url = origin ? `${origin}${normPath}` : normPath
  }

  return { title, text, url }
}

export function formatClipboardShareText(payload: MobileSharePayload): string {
  const parts = [payload.title, payload.text, payload.url]
    .map((s) => String(s ?? '').trim())
    .filter(Boolean)
  return parts.join('\n')
}
