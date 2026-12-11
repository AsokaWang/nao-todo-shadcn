import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createAuthGuard } from '@/router'
import { useUserStore } from '@/stores/user'
import { SESSION_END_REASON_KEY } from '@nao-todo/shared/requester/session-end-reason'

const { checkInMock, probeMock } = vi.hoisted(() => ({
    checkInMock: vi.fn(),
    probeMock: vi.fn()
}))

vi.mock('@/lib/auth', () => ({
    createAuthUseCase: () => ({
        checkIn: checkInMock,
        signIn: vi.fn(),
        signUp: vi.fn(),
        signOut: vi.fn()
    })
}))

vi.mock('@/lib/session', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/lib/session')>()
    return { ...actual, probeSessionToken: probeMock }
})

const buildRouter = () => {
    const testRouter = createRouter({
        history: createMemoryHistory(),
        routes: [
            {
                path: '/tasks',
                name: 'tasks',
                component: { template: '<div />' },
                meta: { requiresAuth: true }
            },
            { path: '/auth/signin', name: 'auth-signin', component: { template: '<div />' } }
        ]
    })
    testRouter.beforeEach(createAuthGuard())
    return testRouter
}

describe('冷启动会话校验守卫（D-05）', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        checkInMock.mockReset()
        probeMock.mockReset()
        sessionStorage.clear()
    })

    it('token 被撤销 ⇒ 刷新进受保护页直接回登录页，并清本地凭证', async () => {
        const store = useUserStore()
        store.setUserToken('revoked-jwt')
        store.setIsAuthenticated(true)
        checkInMock.mockResolvedValueOnce(new Error('用户凭证验证失败'))
        probeMock.mockResolvedValueOnce('invalid')

        const testRouter = buildRouter()
        await testRouter.push('/tasks')

        expect(checkInMock).toHaveBeenCalledWith('revoked-jwt')
        expect(testRouter.currentRoute.value.name).toBe('auth-signin')
        expect(testRouter.currentRoute.value.query.redirect).toBe('/tasks')
        expect(store.getUserToken()).toBe('')
        expect(store.getIsAuthenticated()).toBe(false)
        expect(sessionStorage.getItem(SESSION_END_REASON_KEY)).toBeTruthy()
    })

    it('无 token ⇒ 直接回登录页且不发检入请求', async () => {
        const testRouter = buildRouter()
        await testRouter.push('/tasks')

        expect(checkInMock).not.toHaveBeenCalled()
        expect(testRouter.currentRoute.value.name).toBe('auth-signin')
    })

    it('检入成功 ⇒ 放行受保护页并保留会话', async () => {
        const store = useUserStore()
        store.setUserToken('live-jwt')
        store.setIsAuthenticated(true)
        checkInMock.mockResolvedValueOnce(null)

        const testRouter = buildRouter()
        await testRouter.push('/tasks')

        expect(probeMock).not.toHaveBeenCalled()
        expect(testRouter.currentRoute.value.name).toBe('tasks')
        expect(store.getUserToken()).toBe('live-jwt')
    })

    it('检入遇网络失败 ⇒ 不误登出，保留 token 放行', async () => {
        const store = useUserStore()
        store.setUserToken('live-jwt')
        store.setIsAuthenticated(true)
        checkInMock.mockResolvedValueOnce('网络错误，请检查您的网络连接')
        probeMock.mockResolvedValueOnce('network')

        const testRouter = buildRouter()
        await testRouter.push('/tasks')

        expect(testRouter.currentRoute.value.name).toBe('tasks')
        expect(store.getUserToken()).toBe('live-jwt')
    })
})
