import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import axios from 'axios'
import WetterAnzeige from '@/components/WetterAnzeige.vue'

// Ersetzt das Backend: Der Test legt fest, was axios zurückgibt
vi.mock('axios')

describe('WetterAnzeige', () => {
  it('zeigt das Wetter vom Backend an', async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: { ort: 'Wien', temperatur: 4.4, beschreibung: 'bewölkt' },
    })

    const wrapper = mount(WetterAnzeige, { props: { ort: 'Wien' } })
    await flushPromises()

    expect(wrapper.text()).toContain('Wien: 4 °C, bewölkt')
  })

  it('zeigt einen Hinweis, wenn das Backend nicht erreichbar ist', async () => {
    vi.mocked(axios.get).mockRejectedValue(new Error('Netzwerkfehler'))

    const wrapper = mount(WetterAnzeige, { props: { ort: 'Wien' } })
    await flushPromises()

    expect(wrapper.text()).toContain('Wetter nicht verfügbar')
  })
})
