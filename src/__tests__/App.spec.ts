import { describe, it, expect, vi, beforeEach } from 'vitest'

import { shallowMount } from '@vue/test-utils'
import { ref } from 'vue'
import App from '@/App.vue'
import { useAuth } from '@okta/okta-vue'

vi.mock('@okta/okta-vue')

describe('App', () => {
  const signOut = vi.fn<() => Promise<boolean>>()
  const loggedIn = {
    isAuthenticated: true,
    idToken: { claims: { name: 'Eda', email: 'eda@example.com' } },
  }
  const loggedOut = { isAuthenticated: false }

  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(useAuth).mockReturnValue({ signOut } as unknown as ReturnType<typeof useAuth>)
  })

  it('should render the name of the user logged in with okta', () => {
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(loggedIn) } },
    })

    expect(wrapper.text()).toContain('Eingeloggt als Eda')
  })

  it('should log out from okta when clicking on logout', async () => {
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(loggedIn) } },
    })

    await wrapper.find('.user a').trigger('click')

    expect(signOut).toHaveBeenCalledOnce()
  })

  it('should not render name and logout when nobody is logged in', () => {
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(loggedOut) } },
    })

    expect(wrapper.text()).not.toContain('Eingeloggt als')
    expect(wrapper.text()).not.toContain('Logout')
  })
})
