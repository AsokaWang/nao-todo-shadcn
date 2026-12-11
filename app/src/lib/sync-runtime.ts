/**
 * 同步运行时装配（web）
 * @description D-2 修复：应用启动处唯一的同步装配点。
 *              - 首次进入受保护页面调用 `syncService.start()`：恢复冲突记账条数与「数据截至」镜像新鲜度，
 *                随后拉取+推送（此前只有 pullAll/pushAll，冲突计数与镜像状态冷启动即丢失）；
 *              - 装配脏队列监听（防抖推送 + 待推送数落定）与周期自动刷新门控
 *                （`createAutoRefreshController`：可见空闲 30s 一拉、隐藏/离线零请求、脏队列跳过周期拉取）；
 *              - 生命周期由唯一受保护页（TasksView）挂载/卸载驱动，登出或会话失效时随卸载释放。
 *              本模块不参与任何数据裁决，拉取入口一律复用 `syncService` 串行入口。
 */
import { syncService } from '@nao-todo/infrastructure/src/persistence-sync/sync-service'
import { syncTracker } from '@nao-todo/infrastructure/src/persistence-sync/sync-tracker'
import {
    createAutoRefreshController,
    type AutoRefreshController
} from '@nao-todo/infrastructure/src/persistence-sync/auto-refresh'
import type { SyncRunResult } from '@nao-todo/infrastructure/src/persistence-sync/sync-status'

let controller: AutoRefreshController | null = null
let detachListeners: (() => void) | null = null
let started = false

const onVisibilityChange = (): void => {
    controller?.setVisible(document.visibilityState === 'visible')
}
const onOnline = (): void => {
    controller?.setOffline(false)
}
const onOffline = (): void => {
    controller?.setOffline(true)
}

/**
 * 装配运行时（幂等；不触发网络）
 * @description `start()` 的首次拉取由 `pullWithRuntime()` 调用，避免与门控周期重复。
 */
const ensureRuntime = (): void => {
    if (controller) return

    syncTracker.setDirtyListener(() => {
        syncService.schedulePush()
    })

    controller = createAutoRefreshController({
        pull: async (trigger) => {
            // 周期拉取只拉不推（脏队列门已在门控内判定）；可见/联网事件走 resumeBackfill（含合并门与补拉）
            const result =
                trigger === 'periodic'
                    ? await syncService.pullAll()
                    : await syncService.resumeBackfill()
            return { ok: result.ok, stop: result.credentialFailure }
        },
        hasPendingLocalWrites: async () => (await syncTracker.countDirty()) > 0,
        isVisible: () => document.visibilityState === 'visible',
        isOffline: () => navigator.onLine === false,
        setTimeout: (handler, delayMs) => setTimeout(handler, delayMs),
        clearTimeout: (timer) => clearTimeout(timer)
    })
    controller.start()

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    detachListeners = () => {
        document.removeEventListener('visibilitychange', onVisibilityChange)
        window.removeEventListener('online', onOnline)
        window.removeEventListener('offline', onOffline)
    }
}

/**
 * 拉取（首次=start，后续=pullAll）
 * @description 首次调用完成 D-2 要求的启动恢复（冲突条数 / 镜像状态），并保持列表页原有的「每次加载先拉取」语义。
 */
export const pullWithRuntime = async (): Promise<SyncRunResult> => {
    ensureRuntime()
    if (!started) {
        started = true
        return syncService.start()
    }
    return syncService.pullAll()
}

/** 释放同步运行时（登出/会话失效卸载时调用；下次 `pullWithRuntime` 重新装配） */
export const stopSyncRuntime = (): void => {
    detachListeners?.()
    detachListeners = null
    controller?.dispose()
    controller = null
    started = false
}
