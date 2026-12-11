import { onSessionBoundary } from '@nao-todo/shared/requester/session-boundary'
import { deletionService } from '@nao-todo/infrastructure/src/persistence-local/deletion/deletion-service'
import { localSession } from '@nao-todo/infrastructure/src/persistence-local/session/local-session'
import { useUserStore } from '@/stores/user'
import { createAuthUseCase } from '@/lib/auth'
import { unbindLocalSession } from '@/lib/local-session'

export type SignOutOutcome = { ok: true } | { ok: false; error: unknown }

/** 业务码（`BusinessFailureError.businessCode` / 顶层 `code`） */
const businessCodeOf = (error: unknown): number | undefined => {
    const candidate = error as { businessCode?: unknown; code?: unknown } | null
    const code = candidate?.businessCode ?? candidate?.code
    return typeof code === 'number' ? code : undefined
}

/**
 * 按用户物理清理本地业务数据（P0-A5 / A5-D1）
 * @description 单一真源 = `deletionService.wipeUserData`（业务表 + 密钥包 + 队列/游标 + 用户级 localStorage）；
 *              失败不阻断登出：清库事务内已写 `meta.pendingWipe` 标记，下次启动 `resumePendingWipe` 补清。
 */
const wipeLocalUserData = async (userId: string | null): Promise<void> => {
    if (!userId) return
    try {
        await deletionService.wipeUserData(userId)
    } catch (error) {
        console.warn('[signout] 本地数据清理失败，等待启动补清', error)
    }
}

/**
 * 主动退出登录（D-02）
 * @description 必须先把 token 交给 `DELETE /api/auth/signout` 撤销服务端会话，
 *              成功后才做本地清理（`AuthUseCase.signOut` 已在成功分支 `clearAuthData`）。
 *              服务端失败（含网络类）保留本地会话并回传错误，由页面提示重试；
 *              例外：10032（会话已在其它标签失效）视为「已登出」，继续本地清理。
 *              成功/视同成功分支按用户**物理清理**本地业务数据（P0-A5 / A5-D1）。
 *              成功分支走会话边界统一入口 `onSessionBoundary()`，避免下次登录页误报失效横幅。
 */
export const signOutSession = async (): Promise<SignOutOutcome> => {
    const userStore = useUserStore()
    const token = userStore.getUserToken()
    const userId = localSession.getCurrentUserId()
    if (!token) {
        await wipeLocalUserData(userId)
        onSessionBoundary()
        unbindLocalSession()
        return { ok: true }
    }
    const signOutError = await createAuthUseCase(userStore).signOut(token)
    // A5-D2：10032 = 会话已失效 ⇒ 视为已登出（不得提示「登出失败」、不得滞留 /tasks）
    if (signOutError && businessCodeOf(signOutError) !== 10032) {
        return { ok: false, error: signOutError }
    }
    // 服务端已撤销（或无会话）：按用户物理清理本地业务数据 → 清凭证 → 会话边界
    await wipeLocalUserData(userId)
    userStore.clearAuthData()
    onSessionBoundary()
    unbindLocalSession()
    return { ok: true }
}
