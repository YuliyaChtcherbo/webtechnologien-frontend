import type { Travel } from '@/types'
import { toIsoDatum } from '@/datum'

/** Prüft die Eingaben einer Reise. Gibt eine Fehlermeldung zurück oder '', wenn alles stimmt. */
export function pruefeReise(travel: Travel): string {
  if (!travel.ziel.trim()) return 'Bitte ein Ziel eingeben.'

  const start = toIsoDatum(travel.startDatum)
  const ende = toIsoDatum(travel.endDatum)
  if (!start || !ende) return 'Bitte gültige Daten im Format TT.MM.JJJJ eingeben.'
  if (ende < start) return 'Das Ende darf nicht vor dem Start liegen.'

  return ''
}
