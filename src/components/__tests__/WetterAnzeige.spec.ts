import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import axios from 'axios'
import WetterAnzeige from '@/components/WetterAnzeige.vue'

// Ersetzt Open-Meteo: Der Test legt fest, was axios zurückgibt
vi.mock('axios')

describe('WetterAnzeige', () => {
  beforeEach(() => {
    vi.mocked(axios.get).mockReset()
  })

  it('zeigt das aktuelle Wetter an', async () => {
    vi.mocked(axios.get)
      .mockResolvedValueOnce({
        data: { results: [{ name: 'Wien', latitude: 48.2, longitude: 16.37 }] },
      })
      .mockResolvedValueOnce({
        data: { current: { temperature_2m: 4.4, weather_code: 3 } },
      })

    const wrapper = mount(WetterAnzeige, { props: { ort: 'Wien' } })
    await flushPromises()

    expect(wrapper.text()).toContain('Wien: 4 °C, bewölkt')
  })

  it('zeigt einen Hinweis, wenn der Ort nicht gefunden wird', async () => {
    vi.mocked(axios.get).mockResolvedValueOnce({ data: {} })

    const wrapper = mount(WetterAnzeige, { props: { ort: 'Xyzabc' } })
    await flushPromises()

    expect(wrapper.text()).toContain('Wetter nicht verfügbar')
  })

  it('zeigt einen Hinweis, wenn Open-Meteo nicht erreichbar ist', async () => {
    vi.mocked(axios.get).mockRejectedValueOnce(new Error('Netzwerkfehler'))

    const wrapper = mount(WetterAnzeige, { props: { ort: 'Wien' } })
    await flushPromises()

    expect(wrapper.text()).toContain('Wetter nicht verfügbar')
  })
})
