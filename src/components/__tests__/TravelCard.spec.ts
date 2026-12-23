import { describe, it, expect } from 'vitest'

import { RouterLinkStub, shallowMount } from '@vue/test-utils'
import TravelCard from '@/components/TravelCard.vue'
import type { Travel } from '@/types'

describe('TravelCard', () => {
  const publicTravel: Travel = {
    id: 2,
    ziel: 'Rom',
    startDatum: '03.11.2026',
    endDatum: '10.11.2026',
    status: false,
    oeffentlich: true,
    owner: 'yuliya@example.com',
    ownerName: 'Yuliya',
  }
  const privateTravel: Travel = { ...publicTravel, ziel: 'Oslo', status: true, oeffentlich: false }

  it('should render destination, dates and markings', () => {
    const wrapper = shallowMount(TravelCard, { props: { travel: publicTravel, deletable: false } })

    expect(wrapper.find('h3').text()).toBe('Rom')
    expect(wrapper.text()).toContain('03.11.2026 bis 10.11.2026')
    expect(wrapper.findAll('.badge').map((badge) => badge.text())).toEqual([
      'öffentlich',
      'geplant',
    ])
  })

  it('should render the name of the owner for public items, but not the email', () => {
    const wrapper = shallowMount(TravelCard, { props: { travel: publicTravel, deletable: false } })

    expect(wrapper.text()).toContain('von Yuliya')
    expect(wrapper.text()).not.toContain('yuliya@example.com')
  })

  it('should not render a name for private items', () => {
    const wrapper = shallowMount(TravelCard, { props: { travel: privateTravel, deletable: true } })

    expect(wrapper.findAll('.badge').map((badge) => badge.text())).toEqual(['privat', 'erledigt'])
    expect(wrapper.text()).not.toContain('von Yuliya')
  })

  it('should not render "von" when the name of the owner is missing', () => {
    const ohneName: Travel = { ...publicTravel, ownerName: undefined }
    const wrapper = shallowMount(TravelCard, { props: { travel: ohneName, deletable: false } })

    expect(wrapper.text()).not.toContain('von')
  })

  it('should render a delete button only when deletable', () => {
    const own = shallowMount(TravelCard, { props: { travel: privateTravel, deletable: true } })
    const foreign = shallowMount(TravelCard, { props: { travel: publicTravel, deletable: false } })

    expect(own.find('button').exists()).toBe(true)
    expect(foreign.find('button').exists()).toBe(false)
  })

  it('should emit delete when clicking the delete button', async () => {
    const wrapper = shallowMount(TravelCard, { props: { travel: privateTravel, deletable: true } })

    await wrapper.find('button').trigger('click')

    expect(wrapper.emitted('delete')).toHaveLength(1)
  })
  it('should link to the details of the travel', () => {
    const wrapper = shallowMount(TravelCard, {
      props: { travel: publicTravel, deletable: false },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/reisen/2')
  })
})
