import { describe, it, expect, vi, beforeEach } from 'vitest'

import { shallowMount, flushPromises, type VueWrapper } from '@vue/test-utils'
import DynamicForm from '@/components/DynamicForm.vue'
import TravelForm from '@/components/TravelForm.vue'
import TravelFilter from '@/components/TravelFilter.vue'
import TravelCard from '@/components/TravelCard.vue'
import type { Travel } from '@/types'
import axios from 'axios'
import { useAuth } from '@okta/okta-vue'

vi.mock('axios')
vi.mock('@okta/okta-vue')

describe('DynamicForm', () => {
  const emptyResponse: Travel[] = []
  // Je eine Reise für jede Kombination aus Sichtbarkeit und Status, Rom gehört jemand anderem
  const fourItemResponse: Travel[] = [
    {
      id: 1,
      ziel: 'Berlin',
      startDatum: '01.10.2026',
      endDatum: '15.10.2026',
      status: false,
      oeffentlich: false,
      owner: 'eda@example.com',
      ownerName: 'Eda',
    },
    {
      id: 2,
      ziel: 'Rom',
      startDatum: '03.11.2026',
      endDatum: '10.11.2026',
      status: false,
      oeffentlich: true,
      owner: 'yuliya@example.com',
      ownerName: 'Yuliya',
    },
    {
      id: 3,
      ziel: 'Paris',
      startDatum: '01.06.2026',
      endDatum: '05.06.2026',
      status: true,
      oeffentlich: true,
      owner: 'eda@example.com',
      ownerName: 'Eda',
    },
    {
      id: 4,
      ziel: 'Oslo',
      startDatum: '01.07.2026',
      endDatum: '05.07.2026',
      status: true,
      oeffentlich: false,
      owner: 'eda@example.com',
      ownerName: 'Eda',
    },
  ]

  // Eda ist bei Okta eingeloggt
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.resetAllMocks()
    vi.mocked(useAuth).mockReturnValue({
      getUser: async () => ({ email: 'eda@example.com', name: 'Eda' }),
    } as unknown as ReturnType<typeof useAuth>)
  })

  // Lädt die Reisen aus dem Backend und wartet, bis sie angezeigt werden
  async function mountWith(data: Travel[]) {
    vi.mocked(axios, true).get.mockResolvedValue({ data })
    const wrapper = shallowMount(DynamicForm)
    await flushPromises()
    return wrapper
  }

  // Die Ziele der angezeigten Reise-Karten
  function ziele(wrapper: VueWrapper) {
    return wrapper.findAllComponents(TravelCard).map((card) => card.props('travel').ziel)
  }

  // Stellt die Filter so ein, als hätte man sie in TravelFilter ausgewählt
  async function filter(wrapper: VueWrapper, sichtbarkeit: string, status: string) {
    const travelFilter = wrapper.findComponent(TravelFilter)
    travelFilter.vm.$emit('update:sichtbarkeit', sichtbarkeit)
    travelFilter.vm.$emit('update:status', status)
    await flushPromises()
    return ziele(wrapper)
  }

  it('should load the travels of the user logged in with okta', async () => {
    await mountWith(emptyResponse)

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/travellings'), {
      params: { owner: 'eda@example.com' },
    })
  })

  it('should render a card for every item from the backend, sorted by date', async () => {
    const wrapper = await mountWith(fourItemResponse)

    // Paris (Juni), Oslo (Juli), Berlin (Oktober), Rom (November)
    expect(ziele(wrapper)).toEqual(['Paris', 'Oslo', 'Berlin', 'Rom'])
  })

  it('should sort items with the same start by their end', async () => {
    const kurz: Travel = {
      ...fourItemResponse[0]!,
      id: 6,
      ziel: 'Kurztrip',
      endDatum: '03.10.2026',
    }
    const wrapper = await mountWith([fourItemResponse[0]!, kurz])

    // beide beginnen am 01.10.2026, der Kurztrip endet früher
    expect(ziele(wrapper)).toEqual(['Kurztrip', 'Berlin'])
  })

  it('should put items without a valid date last', async () => {
    const ohneDatum: Travel = {
      ...fourItemResponse[0]!,
      id: 5,
      ziel: 'Irgendwann',
      startDatum: 'bald',
    }
    const wrapper = await mountWith([ohneDatum, ...fourItemResponse])

    expect(ziele(wrapper)).toEqual(['Paris', 'Oslo', 'Berlin', 'Rom', 'Irgendwann'])
  })

  it('should keep the order after saving a new item', async () => {
    const wrapper = await mountWith(fourItemResponse)
    const wien: Travel = {
      ...fourItemResponse[0]!,
      id: 7,
      ziel: 'Wien',
      startDatum: '01.08.2026',
      endDatum: '03.08.2026',
    }
    vi.mocked(axios, true).get.mockResolvedValue({ data: [...fourItemResponse, wien] })

    await wrapper.findComponent(TravelForm).props('save')(wien)
    await flushPromises()

    // Wien (August) steht zwischen Oslo (Juli) und Berlin (Oktober), nicht am Ende
    expect(ziele(wrapper)).toEqual(['Paris', 'Oslo', 'Wien', 'Berlin', 'Rom'])
  })

  it('should render message when no items received from backend', async () => {
    const wrapper = await mountWith(emptyResponse)

    expect(wrapper.text()).toContain('Noch keine Reisen gespeichert.')
  })

  it('should not render a message when items are shown', async () => {
    const wrapper = await mountWith(fourItemResponse)

    expect(wrapper.text()).not.toContain('Noch keine Reisen gespeichert.')
    expect(wrapper.text()).not.toContain('Keine Reisen für diese Filter.')
  })

  it('should allow to delete only own items', async () => {
    const wrapper = await mountWith(fourItemResponse)

    const deletable = wrapper.findAllComponents(TravelCard).map((card) => card.props('deletable'))
    // in der Reihenfolge Paris, Oslo, Berlin, Rom; nur Rom gehört jemand anderem
    expect(deletable).toEqual([true, true, true, false])
  })

  it('should filter the items by privat and öffentlich', async () => {
    const wrapper = await mountWith(fourItemResponse)

    expect(await filter(wrapper, 'privat', '')).toEqual(['Oslo', 'Berlin'])
    expect(await filter(wrapper, 'oeffentlich', '')).toEqual(['Paris', 'Rom'])
  })

  it('should treat items without visibility as private', async () => {
    const ohneSichtbarkeit: Travel = { ...fourItemResponse[0]!, oeffentlich: undefined }
    const wrapper = await mountWith([ohneSichtbarkeit])

    expect(await filter(wrapper, 'privat', '')).toEqual(['Berlin'])
    expect(await filter(wrapper, 'oeffentlich', '')).toEqual([])
  })

  it('should filter the items by geplant and erledigt', async () => {
    const wrapper = await mountWith(fourItemResponse)

    expect(await filter(wrapper, '', 'geplant')).toEqual(['Berlin', 'Rom'])
    expect(await filter(wrapper, '', 'erledigt')).toEqual(['Paris', 'Oslo'])
  })

  it('should combine both filters', async () => {
    const wrapper = await mountWith(fourItemResponse)

    expect(await filter(wrapper, 'oeffentlich', 'erledigt')).toEqual(['Paris'])
  })

  it('should render message when no item matches the filters', async () => {
    const wrapper = await mountWith([fourItemResponse[0]!])

    expect(await filter(wrapper, '', 'erledigt')).toEqual([])
    expect(wrapper.text()).toContain('Keine Reisen für diese Filter.')
    expect(wrapper.text()).not.toContain('Noch keine Reisen gespeichert.')
  })

  // Stellt den Zeitraum so ein, als hätte man ihn in TravelFilter ausgewählt (Format JJJJ-MM-TT)
  async function zeitraum(wrapper: VueWrapper, von: string, bis: string) {
    const travelFilter = wrapper.findComponent(TravelFilter)
    travelFilter.vm.$emit('update:von', von)
    travelFilter.vm.$emit('update:bis', bis)
    await flushPromises()
    return ziele(wrapper)
  }

  it('should filter the items starting from a date', async () => {
    const wrapper = await mountWith(fourItemResponse)

    // Berlin endet am 15.10.2026, Rom liegt im November
    expect(await zeitraum(wrapper, '2026-10-10', '')).toEqual(['Berlin', 'Rom'])
  })

  it('should filter the items up to a date', async () => {
    const wrapper = await mountWith(fourItemResponse)

    // Nur Paris beginnt vor dem 30.06.2026
    expect(await zeitraum(wrapper, '', '2026-06-30')).toEqual(['Paris'])
  })

  it('should filter the items that touch a period', async () => {
    const wrapper = await mountWith(fourItemResponse)

    // Paris (01.06. bis 05.06.) und Oslo (01.07. bis 05.07.) berühren den Zeitraum
    expect(await zeitraum(wrapper, '2026-06-03', '2026-07-02')).toEqual(['Paris', 'Oslo'])
  })

  it('should include items that end or start exactly on the selected days', async () => {
    const wrapper = await mountWith(fourItemResponse)

    // Berlin endet am 15.10.2026, Rom beginnt am 03.11.2026
    expect(await zeitraum(wrapper, '2026-10-15', '2026-11-03')).toEqual(['Berlin', 'Rom'])
  })

  it('should combine the period with the other filters', async () => {
    const wrapper = await mountWith(fourItemResponse)

    await zeitraum(wrapper, '2026-06-03', '2026-07-02')
    expect(await filter(wrapper, 'privat', '')).toEqual(['Oslo'])
  })

  it('should hide items without a valid date only when a period is selected', async () => {
    const ohneDatum: Travel = {
      ...fourItemResponse[0]!,
      id: 5,
      ziel: 'Irgendwann',
      startDatum: 'bald',
      endDatum: '',
    }
    const wrapper = await mountWith([...fourItemResponse, ohneDatum])

    expect(ziele(wrapper)).toContain('Irgendwann')
    expect(await zeitraum(wrapper, '2026-01-01', '')).not.toContain('Irgendwann')
  })

  it('should hide items with only one valid date when a period is selected', async () => {
    const ohneStart: Travel = {
      ...fourItemResponse[0]!,
      id: 8,
      ziel: 'Ohne Start',
      startDatum: 'bald',
    }
    const ohneEnde: Travel = {
      ...fourItemResponse[0]!,
      id: 9,
      ziel: 'Ohne Ende',
      endDatum: 'offen',
    }
    const wrapper = await mountWith([ohneStart, ohneEnde])

    expect(ziele(wrapper)).toHaveLength(2)
    expect(await zeitraum(wrapper, '2026-01-01', '')).toEqual([])
    expect(await zeitraum(wrapper, '', '2026-12-31')).toEqual([])
  })

  it('should save a new item with the user logged in with okta as owner', async () => {
    const wrapper = await mountWith(emptyResponse)
    const newTravel = {
      ziel: 'Wien',
      startDatum: '01.02.2027',
      endDatum: '05.02.2027',
      status: false,
      oeffentlich: true,
    }

    // So ruft TravelForm die Speicher-Funktion auf, die DynamicForm.vue ihr übergibt
    await wrapper.findComponent(TravelForm).props('save')(newTravel)

    expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/travellings'), {
      ...newTravel,
      owner: 'eda@example.com',
      ownerName: 'Eda',
    })
    expect(axios.get).toHaveBeenCalledTimes(2)
  })

  // Okta liefert weder E-Mail noch Namen
  function loginWithoutData() {
    vi.mocked(useAuth).mockReturnValue({
      getUser: async () => ({}),
    } as unknown as ReturnType<typeof useAuth>)
  }

  it('should load and save with an empty owner when okta provides no email and name', async () => {
    loginWithoutData()
    const wrapper = await mountWith(emptyResponse)
    const newTravel = {
      ziel: 'Wien',
      startDatum: '01.02.2027',
      endDatum: '05.02.2027',
      status: false,
    }

    await wrapper.findComponent(TravelForm).props('save')(newTravel)

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/travellings'), {
      params: { owner: '' },
    })
    expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/travellings'), {
      ...newTravel,
      owner: '',
      ownerName: '',
    })
  })

  // Die Karte einer bestimmten Reise
  function card(wrapper: VueWrapper, ziel: string) {
    return wrapper.findAllComponents(TravelCard).find((c) => c.props('travel').ziel === ziel)!
  }

  it('should treat items without owner as own only when okta provides no email', async () => {
    const ohneBesitzer: Travel = { ...fourItemResponse[0]!, owner: undefined }

    // Eda ist eingeloggt, die Reise ohne Besitzer gehört ihr nicht
    let wrapper = await mountWith([ohneBesitzer])
    expect(card(wrapper, 'Berlin').props('deletable')).toBe(false)

    loginWithoutData()
    wrapper = await mountWith([ohneBesitzer])
    expect(card(wrapper, 'Berlin').props('deletable')).toBe(true)
  })

  it('should delete an item after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const wrapper = await mountWith(fourItemResponse)

    card(wrapper, 'Berlin').vm.$emit('delete')
    await flushPromises()

    expect(window.confirm).toHaveBeenCalledWith('Reise nach Berlin wirklich löschen?')
    expect(axios.delete).toHaveBeenCalledWith(expect.stringContaining('/travellings/1'))
  })

  it('should not delete an item without confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const wrapper = await mountWith(fourItemResponse)

    card(wrapper, 'Berlin').vm.$emit('delete')
    await flushPromises()

    expect(axios.delete).not.toHaveBeenCalled()
  })

  it('should reload the items after deleting', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const wrapper = await mountWith(fourItemResponse)
    // Nach dem Löschen liefert das Backend die Liste ohne Berlin
    vi.mocked(axios, true).get.mockResolvedValue({ data: fourItemResponse.slice(1) })

    card(wrapper, 'Berlin').vm.$emit('delete')
    await flushPromises()

    expect(ziele(wrapper)).toEqual(['Paris', 'Oslo', 'Rom'])
  })

  it('should reload the items even when deleting fails', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.mocked(axios, true).get.mockResolvedValue({ data: fourItemResponse })
    // Der Fehler beim Löschen landet in errors statt in der Konsole
    const errors: unknown[] = []
    const wrapper = shallowMount(DynamicForm, {
      global: { config: { errorHandler: (error) => errors.push(error) } },
    })
    await flushPromises()

    // Berlin wurde schon woanders gelöscht, zum Beispiel in einem zweiten Browserfenster
    vi.mocked(axios, true).delete.mockRejectedValue(new Error('404 Not Found'))
    vi.mocked(axios, true).get.mockResolvedValue({ data: fourItemResponse.slice(1) })
    card(wrapper, 'Berlin').vm.$emit('delete')
    await flushPromises()

    expect(errors).toHaveLength(1)
    expect(ziele(wrapper)).toEqual(['Paris', 'Oslo', 'Rom'])
  })
})
