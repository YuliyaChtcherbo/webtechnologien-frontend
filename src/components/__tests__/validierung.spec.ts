import { describe, it, expect } from 'vitest'

import { pruefeReise } from '@/validierung'
import type { Travel } from '@/types'

describe('pruefeReise', () => {
  const wien: Travel = {
    ziel: 'Wien',
    startDatum: '01.02.2027',
    endDatum: '05.02.2027',
    status: false,
  }

  it('should accept a valid travel, also for a single day', () => {
    expect(pruefeReise(wien)).toBe('')
    expect(pruefeReise({ ...wien, endDatum: wien.startDatum })).toBe('')
  })

  it('should reject a missing destination', () => {
    expect(pruefeReise({ ...wien, ziel: '  ' })).toBe('Bitte ein Ziel eingeben.')
  })

  it('should reject invalid dates', () => {
    const meldung = 'Bitte gültige Daten im Format TT.MM.JJJJ eingeben.'
    expect(pruefeReise({ ...wien, startDatum: 'bald' })).toBe(meldung)
    expect(pruefeReise({ ...wien, endDatum: '31.02.2027' })).toBe(meldung)
  })

  it('should reject an end before the start', () => {
    expect(pruefeReise({ ...wien, endDatum: '31.01.2027' })).toBe(
      'Das Ende darf nicht vor dem Start liegen.',
    )
  })
})
