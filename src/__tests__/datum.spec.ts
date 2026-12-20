import { describe, it, expect } from 'vitest'

import { toIsoDatum } from '@/datum'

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

  it('should return null for days that do not exist', () => {
    expect(toIsoDatum('31.02.2026')).toBeNull()
    expect(toIsoDatum('01.13.2026')).toBeNull()
  })
})
