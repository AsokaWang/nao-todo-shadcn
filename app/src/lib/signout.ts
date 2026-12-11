import { onSessionBoundary } from '@nao-todo/shared/requester/session-boundary'
import { useUserStore } from '@/stores/user'
import { createAuthUseCase } from '@/lib/auth'
import { unbindLocalSession } from '@/lib/local-session'

export type SignOutOutcome = { ok: true } | { ok: false; error: unknown }

/**
 * 主动退出登录（D-02）
 * @description 必须先把 token 交给 `DELETE /api/auth/signout` 撤销服务端会话，
 *              成功后才做本地清理（`AuthUseCase.signOut` 已在成功分支 `clearAuthData`）。
 *              服务端失败（含网络类）保留本地会话并回传错误，由页面提示重试。
 *              成功分支走会话边界统一入口 `onSessionBoundary()`，避免下次登录页误报失效横幅。
 */
export const signOutSession = async (): Promise<SignOutOutcome> => {
    const userStore = useUserStore()
    const token = userStore.getUserToken()
    if (!token) {
        onSessionBoundary()
        unbindLocalSession()
        return { ok: true }
    }
    const signOutError = await createAuthUseCase(userStore).signOut(token)
    if (signOutError) {
        return { ok: false, error: signOutError }
    }
    // 成功分支显式清理（与 use case 内部清理幂等）：本地会话不得残留可用凭据
    userStore.clearAuthData()
    onSessionBoundary()
    unbindLocalSession()
    return { ok: true }
}
