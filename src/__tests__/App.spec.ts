import { describe, it, expect, vi, beforeEach } from 'vitest'

import { shallowMount } from '@vue/test-utils'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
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

  it('should render the email when okta provides no name', () => {
    const withoutName = { isAuthenticated: true, idToken: { claims: { email: 'eda@example.com' } } }
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(withoutName) } },
    })

    expect(wrapper.text()).toContain('Eingeloggt als eda@example.com')
  })

  it('should log out from okta when clicking on logout', async () => {
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(loggedIn) } },
    })

    await wrapper.find('.user button').trigger('click')

    expect(signOut).toHaveBeenCalledOnce()
  })

  it('should not render name and logout when nobody is logged in', () => {
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(loggedOut) } },
    })

    expect(wrapper.text()).not.toContain('Eingeloggt als')
    expect(wrapper.text()).not.toContain('Logout')
  })

  it('should not render the name when the login has expired', () => {
    // Das alte Token ist noch da, aber Okta meldet: nicht mehr eingeloggt
    const expired = { ...loggedIn, isAuthenticated: false }
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(expired) } },
    })

    expect(wrapper.text()).not.toContain('Eingeloggt als')
  })

  it('should open and close the menu on small screens', async () => {
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(loggedIn) } },
    })
    const menu = wrapper.find('#hauptmenue')
    const toggler = wrapper.find('.navbar-toggler')

    expect(menu.classes()).not.toContain('show')
    await toggler.trigger('click')
    expect(menu.classes()).toContain('show')
    expect(toggler.attributes('aria-expanded')).toBe('true')
    await toggler.trigger('click')
    expect(menu.classes()).not.toContain('show')
  })

  it('should close the menu when clicking on a link', async () => {
    const wrapper = shallowMount(App, {
      global: { provide: { 'okta.authState': ref(loggedIn) } },
    })
    const menu = wrapper.find('#hauptmenue')
    const links = menu.findAllComponents(RouterLink)

    // Home und About
    expect(links).toHaveLength(2)
    for (const link of links) {
      await wrapper.find('.navbar-toggler').trigger('click')
      expect(menu.classes()).toContain('show')
      await link.trigger('click')
      expect(menu.classes()).not.toContain('show')
    }
  })
})
