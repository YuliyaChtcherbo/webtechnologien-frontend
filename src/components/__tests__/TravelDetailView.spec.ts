import { describe, it, expect, vi, beforeEach } from 'vitest'

import { flushPromises, shallowMount } from '@vue/test-utils'
import axios from 'axios'
import { useAuth } from '@okta/okta-vue'
import TravelDetailView from '@/views/TravelDetailView.vue'
import WetterAnzeige from '@/components/WetterAnzeige.vue'
import type { Reiseort, Travel } from '@/types'
import TravelForm from '@/components/TravelForm.vue'
import ReiseBewertung from '@/components/ReiseBewertung.vue'
import ReiseOrte from '@/components/ReiseOrte.vue'

vi.mock('axios')
vi.mock('@okta/okta-vue')

describe('TravelDetailView', () => {
  const rom: Travel = {
    id: 2,
    ziel: 'Rom',
    startDatum: '03.11.2026',
    endDatum: '10.11.2026',
    status: false,
    oeffentlich: true,
    owner: 'yuliya@example.com',
    ownerName: 'Yuliya',
  }

  // Eda ist bei Okta eingeloggt
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(useAuth).mockReturnValue({
      getUser: async () => ({ email: 'eda@example.com', name: 'Eda' }),
    } as unknown as ReturnType<typeof useAuth>)
  })

  async function mountView() {
    const wrapper = shallowMount(TravelDetailView, { props: { id: '2' } })
    await flushPromises()
    return wrapper
  }

  it('should load and render the travel', async () => {
    vi.mocked(axios, true).get.mockResolvedValue({ data: rom })
    const wrapper = await mountView()

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/travellings/2'), {
      params: { owner: 'eda@example.com' },
    })
    expect(wrapper.find('h1').text()).toBe('Rom')
    expect(wrapper.text()).toContain('03.11.2026 bis 10.11.2026')
    expect(wrapper.text()).toContain('geplant')
    expect(wrapper.text()).toContain('öffentlich')
    expect(wrapper.text()).toContain('Yuliya')
    expect(wrapper.text()).not.toContain('yuliya@example.com')
  })

  it('should show the weather only for planned travels', async () => {
    vi.mocked(axios, true).get.mockResolvedValue({ data: rom })
    const geplant = await mountView()
    expect(geplant.findComponent(WetterAnzeige).exists()).toBe(true)

    vi.mocked(axios, true).get.mockResolvedValue({ data: { ...rom, status: true } })
    const erledigt = await mountView()
    expect(erledigt.findComponent(WetterAnzeige).exists()).toBe(false)
  })

  it('should render a message when the travel does not exist', async () => {
    vi.mocked(axios, true).get.mockRejectedValue({ response: { status: 404 } })
    const wrapper = await mountView()

    expect(wrapper.text()).toContain('Reise nicht gefunden.')
  })

  it('should render a message when the backend is not available', async () => {
    vi.mocked(axios, true).get.mockRejectedValue(new Error('Network Error'))
    const wrapper = await mountView()

    expect(wrapper.text()).toContain('Die Reise konnte nicht geladen werden.')
  })

  it('should not offer editing for travels of others', async () => {
    vi.mocked(axios, true).get.mockResolvedValue({ data: rom })
    const wrapper = await mountView()

    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('should save changes of an own travel and show them', async () => {
    const eigene: Travel = { ...rom, owner: 'eda@example.com', ownerName: 'Eda' }
    vi.mocked(axios, true).get.mockResolvedValue({ data: eigene })
    vi.mocked(axios, true).put.mockResolvedValue({ data: { ...eigene, ziel: 'Mailand' } })
    const wrapper = await mountView()

    await wrapper.find('button').trigger('click')
    const eingabe: Travel = { ...eigene, ziel: 'Mailand' }
    await wrapper.findComponent(TravelForm).props('save')(eingabe)
    await flushPromises()

    expect(axios.put).toHaveBeenCalledWith(expect.stringContaining('/travellings/2'), eingabe, {
      params: { owner: 'eda@example.com' },
    })
    expect(wrapper.find('h1').text()).toBe('Mailand')
  })
  it('should offer a rating only for finished own travels', async () => {
    const eigene: Travel = { ...rom, owner: 'eda@example.com' }
    vi.mocked(axios, true).get.mockResolvedValue({ data: eigene })
    const geplant = await mountView()
    expect(geplant.findComponent(ReiseBewertung).exists()).toBe(false)

    vi.mocked(axios, true).get.mockResolvedValue({ data: { ...eigene, status: true } })
    const erledigt = await mountView()
    expect(erledigt.findComponent(ReiseBewertung).props('editable')).toBe(true)
  })
  it('should save the places of an own travel', async () => {
    const eigene: Travel = { ...rom, owner: 'eda@example.com' }
    const orte: Reiseort[] = [{ name: 'Kolosseum', typ: 'SEHENSWUERDIGKEIT', besucht: false }]
    vi.mocked(axios, true).get.mockResolvedValue({ data: eigene })
    vi.mocked(axios, true).put.mockResolvedValue({ data: { ...eigene, orte } })
    const wrapper = await mountView()

    await wrapper.findComponent(ReiseOrte).props('save')(orte)
    await flushPromises()

    expect(axios.put).toHaveBeenCalledWith(expect.stringContaining('/travellings/2/orte'), orte, {
      params: { owner: 'eda@example.com' },
    })
    expect(wrapper.findComponent(ReiseOrte).props('orte')).toEqual(orte)
  })
})
