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

  // Die Checkbox mit dieser Beschriftung, also "öffentlich" oder "erledigt"
  function checkbox(wrapper: VueWrapper, label: string) {
    return wrapper
      .findAll('label')
      .find((l) => l.text() === label)!
      .find('input')
  }

  // Füllt das Formular aus, so wie es eine Person im Browser tun würde
  async function fillIn(wrapper: VueWrapper) {
    await wrapper.find('input[placeholder="Ziel"]').setValue(newTravel.ziel)
    await wrapper.find('input[placeholder^="Start"]').setValue(newTravel.startDatum)
    await wrapper.find('input[placeholder^="Ende"]').setValue(newTravel.endDatum)
    await checkbox(wrapper, 'öffentlich').setValue(true)
  }

  // Inhalt der Textfelder: Ziel, Start, Ende
  function textValues(wrapper: VueWrapper) {
    return ['#ziel', '#start', '#ende'].map(
      (id) => wrapper.find<HTMLInputElement>(id).element.value,
    )
  }

  // Zustand der Checkboxen: öffentlich, erledigt
  function checkedValues(wrapper: VueWrapper) {
    return wrapper
      .findAll<HTMLInputElement>('input[type="checkbox"]')
      .map((input) => input.element.checked)
  }

  it('should start empty, private and planned', () => {
    const wrapper = mountWith(saveOk())

    expect(textValues(wrapper)).toEqual(['', '', ''])
    expect(checkedValues(wrapper)).toEqual([false, false])
  })

  it('should save a new item with the entered values', async () => {
    const save = saveOk()
    const wrapper = mountWith(save)

    await fillIn(wrapper)
    await wrapper.find('form').trigger('submit')

    expect(save).toHaveBeenCalledWith(newTravel)
  })

  it('should save a new item as erledigt', async () => {
    const save = saveOk()
    const wrapper = mountWith(save)

    await fillIn(wrapper)
    await checkbox(wrapper, 'erledigt').setValue(true)
    await wrapper.find('form').trigger('submit')

    expect(save).toHaveBeenCalledWith({ ...newTravel, status: true })
  })

  it('should reset the form after saving', async () => {
    const wrapper = mountWith(saveOk())

    await fillIn(wrapper)
    await checkbox(wrapper, 'erledigt').setValue(true)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(textValues(wrapper)).toEqual(['', '', ''])
    expect(checkedValues(wrapper)).toEqual([false, false])
  })

  it('should keep the entered values when saving fails', async () => {
    const errors: unknown[] = []
    const wrapper = mountWith(saveFails(), errors)

    await fillIn(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(errors).toHaveLength(1)
    expect(textValues(wrapper)).toEqual(['Wien', '01.02.2027', '05.02.2027'])
    expect(checkedValues(wrapper)).toEqual([true, false])
  })

  it('should not save when the destination is missing', async () => {
    const save = saveOk()
    const wrapper = mountWith(save)

    await fillIn(wrapper)
    await wrapper.find('input[placeholder="Ziel"]').setValue('')
    await wrapper.find('form').trigger('submit')

    expect(save).not.toHaveBeenCalled()
  })

  it('should not save when the start is missing', async () => {
    const save = saveOk()
    const wrapper = mountWith(save)

    await fillIn(wrapper)
    await wrapper.find('input[placeholder^="Start"]').setValue('')
    await wrapper.find('form').trigger('submit')

    expect(save).not.toHaveBeenCalled()
  })

  it('should not save when the end is missing', async () => {
    const save = saveOk()
    const wrapper = mountWith(save)

    await fillIn(wrapper)
    await wrapper.find('input[placeholder^="Ende"]').setValue('')
    await wrapper.find('form').trigger('submit')

    expect(save).not.toHaveBeenCalled()
  })

  it('should show a message and not save when the end is before the start', async () => {
    const save = saveOk()
    const wrapper = mountWith(save)

    await fillIn(wrapper)
    await wrapper.find('input[placeholder^="Ende"]').setValue('31.01.2027')
    await wrapper.find('form').trigger('submit')

    expect(save).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Das Ende darf nicht vor dem Start liegen.')
  })

  it('should be filled with the travel when editing and keep the values after saving', async () => {
    const save = saveOk()
    const wrapper = shallowMount(TravelForm, { props: { save, travel: newTravel } })

    expect(wrapper.text()).toContain('Reise bearbeiten')
    await wrapper.find('#ziel').setValue('Graz')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(save).toHaveBeenCalledWith({ ...newTravel, ziel: 'Graz' })
    expect(textValues(wrapper)).toEqual(['Graz', '01.02.2027', '05.02.2027'])
  })
})
