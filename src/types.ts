export type Travel = {
  id?: number
  ziel: string
  startDatum: string
  endDatum: string
  status: boolean
  owner?: string
  ownerName?: string
  oeffentlich?: boolean
  bewertung?: Bewertung | null
}

// Werte der Filter über der Liste, '' bedeutet: alle anzeigen
export type SichtbarkeitFilter = '' | 'privat' | 'oeffentlich'
export type StatusFilter = '' | 'geplant' | 'erledigt'

// Sterne (1 bis 5) je Kategorie
export type Bewertung = {
  essen: number
  sehenswuerdigkeiten: number
  preisLeistung: number
  unterkunft: number
  atmosphaere: number
}
