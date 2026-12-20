export type Travel = {
  id?: number
  ziel: string
  startDatum: string
  endDatum: string
  status: boolean
  owner?: string
  ownerName?: string
  oeffentlich?: boolean
}

// Werte der Filter über der Liste, '' bedeutet: alle anzeigen
export type SichtbarkeitFilter = '' | 'privat' | 'oeffentlich'
export type StatusFilter = '' | 'geplant' | 'erledigt'
