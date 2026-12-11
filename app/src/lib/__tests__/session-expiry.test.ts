import { describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { handleAuthExpired } from '@/lib/session'
import { SESSION_END_REASON_KEY } from '@nao-todo/shared/requester/session-end-reason'

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('handleAuthExpired', () => {
    it('clears credential, records session end and redirects with deep link', async () => {
        sessionStorage.clear()
        const router = createRouter({
            history: createMemoryHistory(),
            routes: [
                {
                    path: '/tasks',
                    name: 'tasks',
                    component: { template: '<div />' },
                    meta: { requiresAuth: true }
                },
                {
                    path: '/auth/signin',
                    name: 'auth-signin',
                    component: { template: '<div />' }
                }
            ]
        })
        await router.push('/tasks')

        setActivePinia(createPinia())
        const store = useUserStore()
        store.setUserToken('expired.jwt.token')
        store.setIsAuthenticated(true)

        handleAuthExpired(router)
        await flush()

        expect(store.getUserToken()).toBe('')
        expect(store.getIsAuthenticated()).toBe(false)
        expect(sessionStorage.getItem(SESSION_END_REASON_KEY)).toBeTruthy()
        expect(router.currentRoute.value.name).toBe('auth-signin')
        expect(router.currentRoute.value.query.redirect).toBe('/tasks')
    })
})
