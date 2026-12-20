import { describe, it, expect } from 'vitest'

import { shallowMount } from '@vue/test-utils'
import TravelFilter from '@/components/TravelFilter.vue'

describe('TravelFilter', () => {
  it('should render the current filter values', () => {
    const wrapper = shallowMount(TravelFilter, {
      props: { sichtbarkeit: 'oeffentlich', status: 'erledigt' },
    })

    expect((wrapper.find('select[name="sichtbarkeit"]').element as HTMLSelectElement).value).toBe(
      'oeffentlich',
    )
    expect((wrapper.find('select[name="status"]').element as HTMLSelectElement).value).toBe(
      'erledigt',
    )
  })

  it('should emit the selected visibility', async () => {
    const wrapper = shallowMount(TravelFilter)

    await wrapper.find('select[name="sichtbarkeit"]').setValue('privat')

    expect(wrapper.emitted('update:sichtbarkeit')).toEqual([['privat']])
  })

  it('should emit the selected status', async () => {
    const wrapper = shallowMount(TravelFilter)

    await wrapper.find('select[name="status"]').setValue('geplant')

    expect(wrapper.emitted('update:status')).toEqual([['geplant']])
  })
})
