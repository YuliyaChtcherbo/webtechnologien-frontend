import { describe, it, expect, vi, beforeEach } from 'vitest'

import { shallowMount, flushPromises } from '@vue/test-utils'
import DynamicForm from '@/components/DynamicForm.vue'
import type { Travel } from '@/types'
import axios from 'axios'
import { useAuth } from '@okta/okta-vue'

vi.mock('axios')
vi.mock('@okta/okta-vue')

describe('DynamicForm', () => {
  const emptyResponse: Travel[] = []
  const twoItemResponse: Travel[] = [
    {
      id: 1,
      ziel: 'Berlin',
      startDatum: '01.10.2026',
      endDatum: '15.10.2026',
      status: false,
      owner: 'eda@example.com',
      ownerName: 'Eda',
      oeffentlich: false,
    },
    {
      id: 2,
      ziel: 'Rom',
      startDatum: '03.11.2026',
      endDatum: '10.11.2026',
      status: false,
      owner: 'yuliya@example.com',
      ownerName: 'Yuliya',
      oeffentlich: true,
    },
  ]

  // Je eine Reise für jede Kombination aus Sichtbarkeit und Status
  const fourItemResponse: Travel[] = [
    {
      id: 1,
      ziel: 'Berlin',
      startDatum: '01.10.2026',
      endDatum: '15.10.2026',
      status: false,
      oeffentlich: false,
    },
    {
      id: 2,
      ziel: 'Rom',
      startDatum: '03.11.2026',
      endDatum: '10.11.2026',
      status: false,
      oeffentlich: true,
    },
    {
      id: 3,
      ziel: 'Paris',
      startDatum: '01.06.2026',
      endDatum: '05.06.2026',
      status: true,
      oeffentlich: true,
    },
    {
      id: 4,
      ziel: 'Oslo',
      startDatum: '01.07.2026',
      endDatum: '05.07.2026',
      status: true,
      oeffentlich: false,
    },
  ].map((travel) => ({ ...travel, owner: 'eda@example.com', ownerName: 'Eda' }))

  // Zeigt die Liste mit den gewählten Filtern und gibt die angezeigten Ziele zurück
  async function filterItems(sichtbarkeit: string, status: string) {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: fourItemResponse })

    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    await wrapper.find('select[name="sichtbarkeit"]').setValue(sichtbarkeit)
    await wrapper.find('select[name="status"]').setValue(status)
    return { wrapper, ziele: wrapper.findAll('li').map((li) => li.text().split(',')[0]) }
  }

  // Eda ist bei Okta eingeloggt
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(useAuth).mockReturnValue({
      getUser: async () => ({ email: 'eda@example.com', name: 'Eda' }),
    } as unknown as ReturnType<typeof useAuth>)
  })

  it('should load the travels of the user logged in with okta', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: emptyResponse })

    shallowMount(DynamicForm)

    await flushPromises()

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/travellings'), {
      params: { owner: 'eda@example.com' },
    })
  })

  it('should render the items from the backend', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: twoItemResponse })

    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    expect(wrapper.text()).toContain('Berlin')
    expect(wrapper.text()).toContain('Rom')
  })

  it('should render message when no items received from backend', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: emptyResponse })

    const msg = 'Noch keine Reisen gespeichert.'
    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    expect(wrapper.text()).toContain(msg)
  })

  it('should render all items when no filter is selected', async () => {
    const { ziele } = await filterItems('', '')

    expect(ziele).toEqual(['Berlin', 'Rom', 'Paris', 'Oslo'])
  })

  it('should filter the items by privat and öffentlich', async () => {
    expect((await filterItems('privat', '')).ziele).toEqual(['Berlin', 'Oslo'])
    expect((await filterItems('oeffentlich', '')).ziele).toEqual(['Rom', 'Paris'])
  })

  it('should filter the items by geplant and erledigt', async () => {
    expect((await filterItems('', 'geplant')).ziele).toEqual(['Berlin', 'Rom'])
    expect((await filterItems('', 'erledigt')).ziele).toEqual(['Paris', 'Oslo'])
  })

  it('should combine both filters', async () => {
    const { ziele } = await filterItems('oeffentlich', 'erledigt')

    expect(ziele).toEqual(['Paris'])
  })

  it('should render message when no item matches the filters', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: [fourItemResponse[0]] })

    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    await wrapper.find('select[name="status"]').setValue('erledigt')

    expect(wrapper.findAll('li')).toHaveLength(0)
    expect(wrapper.text()).toContain('Keine Reisen für diese Filter.')
    expect(wrapper.text()).not.toContain('Noch keine Reisen gespeichert.')
  })

  it('should render public items of others with their name and without a delete button', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: twoItemResponse })

    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    const [own, foreign] = wrapper.findAll('li')
    expect(own?.text()).toContain('privat')
    expect(own?.text()).not.toContain('von Eda')
    expect(own?.find('button').exists()).toBe(true)
    expect(foreign?.text()).toContain('öffentlich')
    expect(foreign?.text()).toContain('von Yuliya')
    expect(foreign?.text()).not.toContain('yuliya@example.com')
    expect(foreign?.find('button').exists()).toBe(false)
  })

  it('should save a new item with the user logged in with okta as owner', async () => {
    vi.mocked(axios, true).get.mockResolvedValue({ data: emptyResponse })

    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    await wrapper.find('input[placeholder="Ziel"]').setValue('Wien')
    await wrapper.find('input[placeholder^="Start"]').setValue('01.02.2027')
    await wrapper.find('input[placeholder^="Ende"]').setValue('05.02.2027')
    const label = wrapper.findAll('form label').find((l) => l.text() === 'öffentlich')
    await label?.find('input').setValue(true)
    await wrapper.find('form').trigger('submit')

    expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/travellings'), {
      ziel: 'Wien',
      startDatum: '01.02.2027',
      endDatum: '05.02.2027',
      status: false,
      owner: 'eda@example.com',
      ownerName: 'Eda',
      oeffentlich: true,
    })
  })
})
