import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
    const controller = {
        start: vi.fn(),
        setVisible: vi.fn(),
        setOffline: vi.fn(),
        dispose: vi.fn(),
        isDisposed: vi.fn(() => false),
        getFailureCount: vi.fn(() => 0)
    }
    return {
        controller,
        createAutoRefreshController: vi.fn((_deps: unknown) => controller),
        start: vi.fn(),
        pullAll: vi.fn(),
        resumeBackfill: vi.fn(),
        schedulePush: vi.fn(),
        setDirtyListener: vi.fn(),
        countDirty: vi.fn()
    }
})

vi.mock('@nao-todo/infrastructure/src/persistence-sync/sync-service', () => ({
    syncService: {
        start: mocks.start,
        pullAll: mocks.pullAll,
        resumeBackfill: mocks.resumeBackfill,
        schedulePush: mocks.schedulePush
    }
}))

vi.mock('@nao-todo/infrastructure/src/persistence-sync/sync-tracker', () => ({
    syncTracker: {
        setDirtyListener: mocks.setDirtyListener,
        countDirty: mocks.countDirty
    }
}))

vi.mock('@nao-todo/infrastructure/src/persistence-sync/auto-refresh', () => ({
    createAutoRefreshController: mocks.createAutoRefreshController
}))

type RuntimeModule = typeof import('@/lib/sync-runtime')

const okResult = { ok: true, credentialFailure: false }

const loadRuntime = async (): Promise<RuntimeModule> => {
    vi.resetModules()
    return import('@/lib/sync-runtime')
}

beforeEach(() => {
    vi.clearAllMocks()
    mocks.start.mockResolvedValue(okResult)
    mocks.pullAll.mockResolvedValue(okResult)
    mocks.resumeBackfill.mockResolvedValue(okResult)
    mocks.countDirty.mockResolvedValue(0)
    mocks.createAutoRefreshController.mockReturnValue(mocks.controller)
})

describe('D-2 同步运行时装配', () => {
    it('首次加载调用 syncService.start()（恢复冲突计数/镜像），后续加载只 pullAll', async () => {
        const runtime = await loadRuntime()

        await runtime.pullWithRuntime()
        await runtime.pullWithRuntime()

        expect(mocks.start).toHaveBeenCalledTimes(1)
        expect(mocks.pullAll).toHaveBeenCalledTimes(1)
    })

    it('装配自动刷新门控与脏队列防抖推送', async () => {
        const runtime = await loadRuntime()
        await runtime.pullWithRuntime()

        expect(mocks.createAutoRefreshController).toHaveBeenCalledTimes(1)
        expect(mocks.controller.start).toHaveBeenCalledTimes(1)
        expect(mocks.setDirtyListener).toHaveBeenCalledTimes(1)

        const dirtyListener = mocks.setDirtyListener.mock.calls[0][0] as () => void
        dirtyListener()
        expect(mocks.schedulePush).toHaveBeenCalledTimes(1)
    })

    it('自动刷新依赖：周期拉取= pullAll，可见/联网= resumeBackfill（凭证失败即停用）', async () => {
        const runtime = await loadRuntime()
        await runtime.pullWithRuntime()

        const deps = mocks.createAutoRefreshController.mock.calls[0][0] as unknown as {
            pull: (trigger: 'periodic' | 'visible' | 'online') => Promise<{
                ok: boolean
                stop?: boolean
            }>
            hasPendingLocalWrites: () => Promise<boolean>
            isVisible: () => boolean
        }

        await expect(deps.pull('periodic')).resolves.toEqual({ ok: true, stop: false })
        expect(mocks.pullAll).toHaveBeenCalledTimes(1)

        await expect(deps.pull('visible')).resolves.toEqual({ ok: true, stop: false })
        expect(mocks.resumeBackfill).toHaveBeenCalledTimes(1)

        mocks.pullAll.mockResolvedValueOnce({ ok: false, credentialFailure: true })
        await expect(deps.pull('periodic')).resolves.toEqual({ ok: false, stop: true })
    })

    it('脏队列门控读取当前用户待推送数；释放后重新装配', async () => {
        const runtime = await loadRuntime()
        await runtime.pullWithRuntime()

        const deps = mocks.createAutoRefreshController.mock.calls[0][0] as unknown as {
            hasPendingLocalWrites: () => Promise<boolean>
        }
        mocks.countDirty.mockResolvedValueOnce(0)
        await expect(deps.hasPendingLocalWrites()).resolves.toBe(false)
        mocks.countDirty.mockResolvedValueOnce(3)
        await expect(deps.hasPendingLocalWrites()).resolves.toBe(true)

        runtime.stopSyncRuntime()
        expect(mocks.controller.dispose).toHaveBeenCalledTimes(1)

        await runtime.pullWithRuntime()
        expect(mocks.createAutoRefreshController).toHaveBeenCalledTimes(2)
        expect(mocks.start).toHaveBeenCalledTimes(2)
    })
})
