import { describe, it, expect, vi, beforeEach } from 'vitest'

import { shallowMount, flushPromises } from '@vue/test-utils'
import DynamicForm from '@/components/DynamicForm.vue'
import type { Travel } from '@/types'
import axios from 'axios'
import { useAuth } from '@okta/okta-vue'

vi.mock('axios')
vi.mock('@okta/okta-vue')

describe('DynamicForm', () => {
  const emptyResponse: Travel[] = []
  const twoItemResponse: Travel[] = [
    {
      id: 1,
      ziel: 'Berlin',
      startDatum: '01.10.2026',
      endDatum: '15.10.2026',
      status: false,
      owner: 'eda@example.com',
      ownerName: 'Eda',
      oeffentlich: false,
    },
    {
      id: 2,
      ziel: 'Rom',
      startDatum: '03.11.2026',
      endDatum: '10.11.2026',
      status: false,
      owner: 'yuliya@example.com',
      ownerName: 'Yuliya',
      oeffentlich: true,
    },
  ]

  // Eda ist bei Okta eingeloggt
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(useAuth).mockReturnValue({
      getUser: async () => ({ email: 'eda@example.com', name: 'Eda' }),
    } as unknown as ReturnType<typeof useAuth>)
  })

  it('should load the travels of the user logged in with okta', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: emptyResponse })

    shallowMount(DynamicForm)

    await flushPromises()

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/travellings'), {
      params: { owner: 'eda@example.com' },
    })
  })

  it('should render the items from the backend', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: twoItemResponse })

    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    expect(wrapper.text()).toContain('Berlin')
    expect(wrapper.text()).toContain('Rom')
  })

  it('should render message when no items received from backend', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: emptyResponse })

    const msg = 'Noch keine Reisen gespeichert.'
    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    expect(wrapper.text()).toContain(msg)
  })

  it('should render public items of others with their name and without a delete button', async () => {
    vi.mocked(axios, true).get.mockResolvedValueOnce({ data: twoItemResponse })

    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    const [own, foreign] = wrapper.findAll('li')
    expect(own?.text()).toContain('privat')
    expect(own?.text()).not.toContain('von Eda')
    expect(own?.find('button').exists()).toBe(true)
    expect(foreign?.text()).toContain('öffentlich')
    expect(foreign?.text()).toContain('von Yuliya')
    expect(foreign?.text()).not.toContain('yuliya@example.com')
    expect(foreign?.find('button').exists()).toBe(false)
  })

  it('should save a new item with the user logged in with okta as owner', async () => {
    vi.mocked(axios, true).get.mockResolvedValue({ data: emptyResponse })

    const wrapper = shallowMount(DynamicForm)

    await flushPromises()

    await wrapper.find('input[placeholder="Ziel"]').setValue('Wien')
    await wrapper.find('input[placeholder^="Start"]').setValue('01.02.2027')
    await wrapper.find('input[placeholder^="Ende"]').setValue('05.02.2027')
    const label = wrapper.findAll('form label').find((l) => l.text() === 'öffentlich')
    await label?.find('input').setValue(true)
    await wrapper.find('form').trigger('submit')

    expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/travellings'), {
      ziel: 'Wien',
      startDatum: '01.02.2027',
      endDatum: '05.02.2027',
      status: false,
      owner: 'eda@example.com',
      ownerName: 'Eda',
      oeffentlich: true,
    })
  })
})
