/**
 * Wandelt ein Datum wie "01.10.2026" oder "1.10.2026" in "2026-10-01" um.
 * So liefert es auch ein Datumsfeld (<input type="date">), und beide lassen sich als Text vergleichen.
 * Gibt null zurück, wenn der Text kein Datum ist oder es den Tag nicht gibt (z. B. 31.02.2026).
 */
export function toIsoDatum(datum: string): string | null {
  const teile = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(datum.trim())
  if (!teile) return null

  const [, tag = '', monat = '', jahr = ''] = teile
  const geprueft = new Date(Date.UTC(Number(jahr), Number(monat) - 1, Number(tag)))
  if (
    geprueft.getUTCFullYear() !== Number(jahr) ||
    geprueft.getUTCMonth() !== Number(monat) - 1 ||
    geprueft.getUTCDate() !== Number(tag)
  ) {
    return null
  }

  return `${jahr}-${monat.padStart(2, '0')}-${tag.padStart(2, '0')}`
}

/**
 * Vergleicht zwei Daten wie "01.10.2026" für sort(): das frühere kommt zuerst.
 * Ungültige Daten kommen ans Ende, weil man sie nicht einordnen kann.
 */
export function vergleicheDatum(a: string, b: string): number {
  const isoA = toIsoDatum(a)
  const isoB = toIsoDatum(b)
  if (isoA === isoB) return 0
  if (isoA === null) return 1
  if (isoB === null) return -1
  return isoA < isoB ? -1 : 1
}
