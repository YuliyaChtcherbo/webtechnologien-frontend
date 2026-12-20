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
