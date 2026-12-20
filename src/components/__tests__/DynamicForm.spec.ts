import { beforeEach, describe, expect, it, vi } from 'vitest'

import { flushPromises, mount } from '@vue/test-utils'
import axios from 'axios'
import DynamicForm from '../DynamicForm.vue'
import type { Travel } from '@/types'

vi.mock('axios')

const dates = { startDatum: '01.10.2026', endDatum: '15.10.2026', status: false }
const travels: Travel[] = [
  { id: 1, ziel: 'Berlin', owner: 'Eda', oeffentlich: false, ...dates },
  { id: 2, ziel: 'Rom', owner: 'Yuliya', oeffentlich: true, ...dates },
]

describe('DynamicForm', () => {
  beforeEach(() => {
    vi.mocked(axios.get).mockResolvedValue({ data: travels })
  })

  it('shows public travels of others with their owner and without a delete button', async () => {
    const wrapper = mount(DynamicForm)
    await flushPromises()

    const [own, foreign] = wrapper.findAll('li')
    expect(own?.text()).toContain('privat')
    expect(own?.text()).not.toContain('von Eda')
    expect(own?.find('button').exists()).toBe(true)
    expect(foreign?.text()).toContain('öffentlich')
    expect(foreign?.text()).toContain('von Yuliya')
    expect(foreign?.find('button').exists()).toBe(false)
  })

  it('sends oeffentlich when the checkbox is ticked', async () => {
    const wrapper = mount(DynamicForm)
    await wrapper.find('input[placeholder="Ziel"]').setValue('Wien')
    await wrapper.find('input[placeholder^="Start"]').setValue('01.02.2027')
    await wrapper.find('input[placeholder^="Ende"]').setValue('05.02.2027')
    const label = wrapper.findAll('form label').find((l) => l.text() === 'öffentlich')
    await label?.find('input').setValue(true)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(axios.post).toHaveBeenCalledWith(
      expect.stringContaining('/travellings'),
      expect.objectContaining({ ziel: 'Wien', owner: 'Eda', oeffentlich: true, status: false }),
    )
  })
})
