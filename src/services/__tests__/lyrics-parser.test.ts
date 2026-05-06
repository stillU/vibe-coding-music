import { describe, it, expect } from 'vitest'
import { parseLRC } from '../lyrics-parser'

describe('parseLRC', () => {
  it('parses single line', () => {
    const lrc = '[00:12.34]Hello world'
    const result = parseLRC(lrc)
    expect(result).toEqual([{ time: 12.34, text: 'Hello world' }])
  })

  it('parses multiple lines sorted by time', () => {
    const lrc = `[00:05.00]Second line
[00:01.00]First line
[00:10.00]Third line`
    const result = parseLRC(lrc)
    expect(result[0].time).toBe(1)
    expect(result[1].time).toBe(5)
    expect(result[2].time).toBe(10)
  })

  it('parses multi-tag line (creates entry per tag)', () => {
    const lrc = '[01:23.45][02:34.56]Repeated text'
    const result = parseLRC(lrc)
    expect(result).toHaveLength(2)
    expect(result[0]).toEqual({ time: 83.45, text: 'Repeated text' })
    expect(result[1]).toEqual({ time: 154.56, text: 'Repeated text' })
  })

  it('skips metadata tags like [ti:] [ar:]', () => {
    const lrc = `[ti:Song Title]
[ar:Artist]
[00:30.00]Actual lyric`
    const result = parseLRC(lrc)
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({ time: 30, text: 'Actual lyric' })
  })

  it('returns empty array for empty input', () => {
    expect(parseLRC('')).toEqual([])
  })

  it('handles hours in timestamp [hh:mm:ss.xx]', () => {
    const lrc = '[01:00:00.00]One hour in'
    const result = parseLRC(lrc)
    expect(result[0].time).toBe(3600)
  })
})
