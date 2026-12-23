import { describe, it, expect, vi } from 'vitest'

import { flushPromises, mount } from '@vue/test-utils'
import ReiseOrte from '@/components/ReiseOrte.vue'
import type { Reiseort } from '@/types'

describe('ReiseOrte', () => {
  const kolosseum: Reiseort = { name: 'Kolosseum', typ: 'SEHENSWUERDIGKEIT', besucht: false }
  const daEnzo: Reiseort = { name: 'Da Enzo', typ: 'RESTAURANT', besucht: true }

  function mountWith(editable = true) {
    const save = vi.fn<(orte: Reiseort[]) => Promise<void>>().mockResolvedValue(undefined)
    const wrapper = mount(ReiseOrte, { props: { orte: [kolosseum, daEnzo], editable, save } })
    return { wrapper, save }
  }

  it('should add a new place at the end', async () => {
    const { wrapper, save } = mountWith()

    await wrapper.find('#ort-name').setValue('Caffè Greco')
    await wrapper.find('#ort-typ').setValue('CAFE')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(save).toHaveBeenCalledWith([
      kolosseum,
      daEnzo,
      { name: 'Caffè Greco', typ: 'CAFE', besucht: false },
    ])
    expect(wrapper.find<HTMLInputElement>('#ort-name').element.value).toBe('')
  })

  it('should not add a place without a name', async () => {
    const { wrapper, save } = mountWith()

    await wrapper.find('form').trigger('submit')

    expect(save).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Bitte einen Namen eingeben.')
  })

  it('should mark places as visited and remove them', async () => {
    const { wrapper, save } = mountWith()

    await wrapper.find('input[type="checkbox"]').setValue(true)
    await flushPromises()
    expect(save).toHaveBeenLastCalledWith([{ ...kolosseum, besucht: true }, daEnzo])

    await wrapper.find('[aria-label="Da Enzo entfernen"]').trigger('click')
    await flushPromises()
    expect(save).toHaveBeenLastCalledWith([kolosseum])
  })

  it('should only show the list for travels of others', () => {
    const { wrapper } = mountWith(false)

    expect(wrapper.text()).toContain('Kolosseum')
    expect(wrapper.text()).toContain('Restaurant')
    expect(wrapper.find('button').exists()).toBe(false)
  })
})
