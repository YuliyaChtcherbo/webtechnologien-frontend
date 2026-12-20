import { describe, it, expect, vi } from 'vitest'

import { shallowMount, flushPromises, type VueWrapper } from '@vue/test-utils'
import TravelForm from '@/components/TravelForm.vue'
import type { Travel } from '@/types'

describe('TravelForm', () => {
  const newTravel: Travel = {
    ziel: 'Wien',
    startDatum: '01.02.2027',
    endDatum: '05.02.2027',
    status: false,
    oeffentlich: true,
  }

  // Zeigt das Formular mit einer Speicher-Funktion an, wie DynamicForm.vue sie übergibt.
  // Fehler beim Speichern landen in errors statt in der Konsole.
  function mountWith(save: (travel: Travel) => Promise<void>, errors: unknown[] = []) {
    return shallowMount(TravelForm, {
      props: { save },
      global: { config: { errorHandler: (error) => errors.push(error) } },
    })
  }

  // Speicher-Funktionen für Erfolg und Fehler
  const saveOk = () => vi.fn<(travel: Travel) => Promise<void>>().mockResolvedValue(undefined)
  const saveFails = () =>
    vi
      .fn<(travel: Travel) => Promise<void>>()
      .mockRejectedValue(new Error('Backend nicht erreichbar'))

  // Die Checkbox "öffentlich"
  function oeffentlichCheckbox(wrapper: VueWrapper) {
    return wrapper
      .findAll('label')
      .find((l) => l.text() === 'öffentlich')!
      .find('input')
  }

  // Füllt das Formular aus, so wie es eine Person im Browser tun würde
  async function fillIn(wrapper: VueWrapper) {
    await wrapper.find('input[placeholder="Ziel"]').setValue(newTravel.ziel)
    await wrapper.find('input[placeholder^="Start"]').setValue(newTravel.startDatum)
    await wrapper.find('input[placeholder^="Ende"]').setValue(newTravel.endDatum)
    await oeffentlichCheckbox(wrapper).setValue(true)
  }

  function zielValue(wrapper: VueWrapper) {
    return (wrapper.find('input[placeholder="Ziel"]').element as HTMLInputElement).value
  }

  it('should save a new item with the entered values', async () => {
    const save = saveOk()
    const wrapper = mountWith(save)

    await fillIn(wrapper)
    await wrapper.find('form').trigger('submit')

    expect(save).toHaveBeenCalledWith(newTravel)
  })

  it('should reset the form after saving', async () => {
    const wrapper = mountWith(saveOk())

    await fillIn(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(zielValue(wrapper)).toBe('')
    const checkboxes = wrapper.findAll('input[type="checkbox"]')
    expect(checkboxes.every((c) => !(c.element as HTMLInputElement).checked)).toBe(true)
  })

  it('should keep the entered values when saving fails', async () => {
    const errors: unknown[] = []
    const wrapper = mountWith(saveFails(), errors)

    await fillIn(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(errors).toHaveLength(1)
    expect(zielValue(wrapper)).toBe('Wien')
    expect((oeffentlichCheckbox(wrapper).element as HTMLInputElement).checked).toBe(true)
  })

  it('should not save when the destination is missing', async () => {
    const save = saveOk()
    const wrapper = mountWith(save)

    await fillIn(wrapper)
    await wrapper.find('input[placeholder="Ziel"]').setValue('')
    await wrapper.find('form').trigger('submit')

    expect(save).not.toHaveBeenCalled()
  })
})
