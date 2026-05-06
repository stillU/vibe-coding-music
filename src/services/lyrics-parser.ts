import type { LyricLine } from '../types'

/**
 * Matches a single LRC timestamp tag with optional hours and centiseconds.
 *
 * Supports:
 *   [mm:ss.xx]
 *   [mm:ss.xxx]
 *   [hh:mm:ss.xx]
 *   [hh:mm:ss.xxx]
 *
 * Captured groups:
 *   1 — first numeric part (minutes, or hours when group 3 is present)
 *   2 — second numeric part (seconds, or minutes when group 3 is present)
 *   3 — optional third numeric part (seconds in hh:mm:ss format)        (may be undefined)
 *   4 — optional centiseconds/milliseconds fraction                      (may be undefined)
 */
const TAG_REGEX = /\[(\d{2,}):(\d{2})(?::(\d{2}))?(?:\.(\d{2,3}))?\]/

export function parseLRC(content: string): LyricLine[] {
  const lines: LyricLine[] = []
  const rawLines = content.split('\n')

  for (const raw of rawLines) {
    const trimmed = raw.trim()
    if (!trimmed) continue

    // Find all timestamp tags in the line (e.g. "[01:23.45][02:34.56]text")
    const matches = trimmed.match(new RegExp(TAG_REGEX.source, 'g'))
    if (!matches) continue

    // Extract lyric text by stripping all tags
    const text = trimmed.replace(new RegExp(TAG_REGEX.source, 'g'), '').trim()
    if (!text) continue

    for (const tag of matches) {
      const parsed = TAG_REGEX.exec(tag)
      if (!parsed) continue

      // When group 3 is defined the format is [hh:mm:ss.xx], otherwise [mm:ss.xx]
      const hasHours = parsed[3] !== undefined
      const hours = hasHours ? parseInt(parsed[1], 10) : 0
      const minutes = hasHours ? parseInt(parsed[2], 10) : parseInt(parsed[1], 10)
      const seconds = hasHours ? parseInt(parsed[3], 10) : parseInt(parsed[2], 10)
      const millis = parsed[4]
        ? parseInt(parsed[4].padEnd(3, '0'), 10) / 1000
        : 0
      const time = hours * 3600 + minutes * 60 + seconds + millis

      lines.push({ time, text })
    }
  }

  lines.sort((a, b) => a.time - b.time)
  return lines
}
