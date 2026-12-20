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

  it('should render a card for every item from the backend', async () => {
    const wrapper = await mountWith(fourItemResponse)

    expect(ziele(wrapper)).toEqual(['Berlin', 'Rom', 'Paris', 'Oslo'])
  })

  it('should render message when no items received from backend', async () => {
    const wrapper = await mountWith(emptyResponse)

    expect(wrapper.text()).toContain('Noch keine Reisen gespeichert.')
  })

  it('should allow to delete only own items', async () => {
    const wrapper = await mountWith(fourItemResponse)

    const deletable = wrapper.findAllComponents(TravelCard).map((card) => card.props('deletable'))
    expect(deletable).toEqual([true, false, true, true])
  })

  it('should filter the items by privat and öffentlich', async () => {
    const wrapper = await mountWith(fourItemResponse)

    expect(await filter(wrapper, 'privat', '')).toEqual(['Berlin', 'Oslo'])
    expect(await filter(wrapper, 'oeffentlich', '')).toEqual(['Rom', 'Paris'])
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

  it('should delete an item after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const wrapper = await mountWith(fourItemResponse)

    wrapper.findAllComponents(TravelCard)[0]!.vm.$emit('delete')
    await flushPromises()

    expect(window.confirm).toHaveBeenCalledWith('Reise nach Berlin wirklich löschen?')
    expect(axios.delete).toHaveBeenCalledWith(expect.stringContaining('/travellings/1'))
  })

  it('should not delete an item without confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const wrapper = await mountWith(fourItemResponse)

    wrapper.findAllComponents(TravelCard)[0]!.vm.$emit('delete')
    await flushPromises()

    expect(axios.delete).not.toHaveBeenCalled()
  })
})
