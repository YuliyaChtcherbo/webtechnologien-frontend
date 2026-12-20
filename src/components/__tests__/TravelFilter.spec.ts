import { describe, it, expect } from 'vitest'

import { shallowMount } from '@vue/test-utils'
import TravelFilter from '@/components/TravelFilter.vue'

describe('TravelFilter', () => {
  it('should render the current filter values', () => {
    const wrapper = shallowMount(TravelFilter, {
      props: {
        sichtbarkeit: 'oeffentlich',
        status: 'erledigt',
        von: '2026-06-01',
        bis: '2026-06-30',
      },
    })

    expect((wrapper.find('input[name="von"]').element as HTMLInputElement).value).toBe('2026-06-01')
    expect((wrapper.find('input[name="bis"]').element as HTMLInputElement).value).toBe('2026-06-30')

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

  it('should emit the selected period', async () => {
    const wrapper = shallowMount(TravelFilter)

    await wrapper.find('input[name="von"]').setValue('2026-06-01')
    await wrapper.find('input[name="bis"]').setValue('2026-06-30')

    expect(wrapper.emitted('update:von')).toEqual([['2026-06-01']])
    expect(wrapper.emitted('update:bis')).toEqual([['2026-06-30']])
  })
})
