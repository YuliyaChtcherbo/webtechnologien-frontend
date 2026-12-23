import { describe, it, expect, vi } from 'vitest'

import router from '@/router'
import { navigationGuard } from '@okta/okta-vue'

vi.mock('@okta/okta-vue')

describe('router', () => {
  it('should protect the home page, but not the other pages', () => {
    expect(router.resolve('/').meta.requiresAuth).toBe(true)
    expect(router.resolve('/about').meta.requiresAuth).toBeUndefined()
    // Hierhin schickt Okta nach dem Login zurück, da ist man noch nicht eingeloggt
    expect(router.resolve('/login/callback').meta.requiresAuth).toBeUndefined()
  })

  it('should let okta check the login when changing the page', async () => {
    await router.push('/about')

    expect(navigationGuard).toHaveBeenCalled()
  })
})
