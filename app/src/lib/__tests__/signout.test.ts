import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useUserStore } from '@/stores/user'
import { SESSION_END_REASON_KEY } from '@nao-todo/shared/requester/session-end-reason'
import { localSession } from '@nao-todo/infrastructure/src/persistence-local/session/local-session'

const { signOutMock, wipeUserDataMock } = vi.hoisted(() => ({
    signOutMock: vi.fn(),
    wipeUserDataMock: vi.fn()
}))

vi.mock('@/lib/auth', () => ({
    createAuthUseCase: () => ({ signOut: signOutMock })
}))

vi.mock('@nao-todo/infrastructure/src/persistence-local/deletion/deletion-service', () => ({
    deletionService: { wipeUserData: wipeUserDataMock }
}))

import { signOutSession } from '@/lib/signout'

describe('signOutSession (D-02)', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        signOutMock.mockReset()
        wipeUserDataMock.mockReset()
        wipeUserDataMock.mockResolvedValue(undefined)
        localSession.setCurrentUserId(null)
        sessionStorage.clear()
    })

    it('登出必须调用服务端 signout（带本地 jwt），成功后清本地凭证', async () => {
        const store = useUserStore()
        store.setUserToken('jwt-live')
        store.setIsAuthenticated(true)
        signOutMock.mockResolvedValueOnce(null)

        const outcome = await signOutSession()

        expect(outcome).toEqual({ ok: true })
        expect(signOutMock).toHaveBeenCalledWith('jwt-live')
        expect(store.getUserToken()).toBe('')
        expect(store.getIsAuthenticated()).toBe(false)
        expect(sessionStorage.getItem(SESSION_END_REASON_KEY)).toBeNull()
    })

    it('服务端撤销失败时保留本地会话并回传错误（不静默登出）', async () => {
        const store = useUserStore()
        store.setUserToken('jwt-live')
        store.setIsAuthenticated(true)
        signOutMock.mockResolvedValueOnce('退出登录失败，请稍后再试')

        const outcome = await signOutSession()

        expect(outcome.ok).toBe(false)
        expect(store.getUserToken()).toBe('jwt-live')
        expect(store.getIsAuthenticated()).toBe(true)
    })

    it('无本地 token 时不发请求，直接本地清理', async () => {
        const store = useUserStore()
        store.setUserToken('')
        store.setIsAuthenticated(false)

        const outcome = await signOutSession()

        expect(outcome).toEqual({ ok: true })
        expect(signOutMock).not.toHaveBeenCalled()
    })

    it('A5-D1：登出成功按用户物理清理本地业务数据（IndexedDB → 0）', async () => {
        const store = useUserStore()
        store.setUserToken('jwt-live')
        store.setIsAuthenticated(true)
        localSession.setCurrentUserId('user-1')
        signOutMock.mockResolvedValueOnce(null)

        const outcome = await signOutSession()

        expect(outcome).toEqual({ ok: true })
        expect(wipeUserDataMock).toHaveBeenCalledWith('user-1')
        expect(store.getUserToken()).toBe('')
    })

    it('A5-D2：signout 返回 10032（会话已在其它标签失效）⇒ 视为已登出并清理本地数据', async () => {
        const store = useUserStore()
        store.setUserToken('jwt-stale')
        store.setIsAuthenticated(true)
        localSession.setCurrentUserId('user-1')
        signOutMock.mockResolvedValueOnce(
            Object.assign(new Error('会话已失效'), { businessCode: 10032 })
        )

        const outcome = await signOutSession()

        expect(outcome).toEqual({ ok: true })
        expect(wipeUserDataMock).toHaveBeenCalledWith('user-1')
        expect(store.getUserToken()).toBe('')
        expect(store.getIsAuthenticated()).toBe(false)
    })
})
