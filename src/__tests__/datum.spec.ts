import { describe, it, expect } from 'vitest'

import { toIsoDatum, vergleicheDatum } from '@/datum'

describe('toIsoDatum', () => {
  it('should convert a German date', () => {
    expect(toIsoDatum('01.10.2026')).toBe('2026-10-01')
  })

  it('should accept days and months with one digit', () => {
    expect(toIsoDatum('1.6.2026')).toBe('2026-06-01')
  })

  it('should return null for text that is not a date', () => {
    expect(toIsoDatum('morgen')).toBeNull()
    expect(toIsoDatum('2026-10-01')).toBeNull()
    expect(toIsoDatum('')).toBeNull()
  })

  it('should ignore spaces around the date', () => {
    expect(toIsoDatum(' 01.10.2026 ')).toBe('2026-10-01')
  })

  it('should return null when there is other text around the date', () => {
    expect(toIsoDatum('ab 01.10.2026')).toBeNull()
    expect(toIsoDatum('01.10.2026 abends')).toBeNull()
  })

  it('should return null for days that do not exist', () => {
    expect(toIsoDatum('31.02.2026')).toBeNull()
    expect(toIsoDatum('01.13.2026')).toBeNull()
  })
})

describe('vergleicheDatum', () => {
  it('should put the earlier date first', () => {
    expect(vergleicheDatum('01.06.2026', '15.10.2026')).toBeLessThan(0)
    expect(vergleicheDatum('15.10.2026', '01.06.2026')).toBeGreaterThan(0)
  })

  it('should compare by year before month and day', () => {
    expect(vergleicheDatum('31.12.2026', '01.01.2027')).toBeLessThan(0)
  })

  it('should treat equal dates as equal', () => {
    expect(vergleicheDatum('1.6.2026', '01.06.2026')).toBe(0)
  })

  it('should put invalid dates last', () => {
    expect(vergleicheDatum('bald', '01.06.2026')).toBeGreaterThan(0)
    expect(vergleicheDatum('01.06.2026', 'bald')).toBeLessThan(0)
  })
})
