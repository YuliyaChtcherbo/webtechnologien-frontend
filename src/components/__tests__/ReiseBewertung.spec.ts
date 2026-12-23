import { describe, it, expect, vi } from 'vitest'

import { flushPromises, mount } from '@vue/test-utils'
import ReiseBewertung from '@/components/ReiseBewertung.vue'
import type { Bewertung } from '@/types'

describe('ReiseBewertung', () => {
  const bewertung: Bewertung = {
    essen: 5,
    sehenswuerdigkeiten: 4,
    preisLeistung: 3,
    unterkunft: 4,
    atmosphaere: 5,
  }
  const saveOk = () => vi.fn<(b: Bewertung) => Promise<void>>().mockResolvedValue(undefined)

  it('should show the average, but no buttons for travels of others', () => {
    const wrapper = mount(ReiseBewertung, {
      props: { bewertung, editable: false, save: saveOk() },
    })

    expect(wrapper.text()).toContain('Gesamt: 4,2 von 5')
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('should allow saving only when every category has stars', async () => {
    const save = saveOk()
    const wrapper = mount(ReiseBewertung, { props: { editable: true, save } })
    const speichern = wrapper.find('.btn')
    expect(speichern.attributes('disabled')).toBeDefined()

    for (const label of [
      'Essen',
      'Sehenswürdigkeiten',
      'Preis-Leistung',
      'Unterkunft',
      'Atmosphäre',
    ]) {
      await wrapper.find(`[aria-label="${label}: 4 von 5 Sternen"]`).trigger('click')
    }
    await speichern.trigger('click')
    await flushPromises()

    expect(save).toHaveBeenCalledWith({
      essen: 4,
      sehenswuerdigkeiten: 4,
      preisLeistung: 4,
      unterkunft: 4,
      atmosphaere: 4,
    })
    expect(wrapper.text()).toContain('Bewertung gespeichert.')
  })

  it('should start with the saved stars', () => {
    const wrapper = mount(ReiseBewertung, { props: { bewertung, editable: true, save: saveOk() } })

    const stern = wrapper.find('[aria-label="Preis-Leistung: 3 von 5 Sternen"]')
    expect(stern.attributes('aria-pressed')).toBe('true')
  })
})
