import type { Router } from 'vue-router'
import type { GoError } from '@nao-todo/kernel'
import { getRequesterImpl } from '@nao-todo/shared/requester'
import {
    inferSessionEndCategory,
    writeSessionEndCategory
} from '@nao-todo/shared/requester/session-end-reason'
import { useUserStore } from '@/stores/user'
import { unbindLocalSession } from '@/lib/local-session'

/**
 * 清掉凭证并记录「会话已失效」类别（登录页横幅据此提示）
 * @description 失效路径必须先写类别再清凭据（DEF-121）；主动登出不得调用本函数。
 */
export const markSessionExpired = () => {
    const userStore = useUserStore()
    const token = userStore.getUserToken()
    writeSessionEndCategory(inferSessionEndCategory('credential-invalid', token))
    userStore.clearAuthData()
    unbindLocalSession()
}

export const handleAuthExpired = (router: Router) => {
    markSessionExpired()
    const current = router.currentRoute.value
    if (current.meta.requiresAuth) {
        void router.replace({
            name: 'auth-signin',
            query: { redirect: current.fullPath }
        })
    }
}

/** 本次应用加载内是否已通过登录/检入建立会话（建立后不再做冷启动校验） */
let sessionEstablishedInApp = false

export const markSessionEstablished = () => {
    sessionEstablishedInApp = true
}

export const isSessionEstablishedInApp = () => sessionEstablishedInApp

export type ProbeStatus = 'valid' | 'invalid' | 'network'

export const validateSession = async (): Promise<ProbeStatus> => {
    const token = useUserStore().getUserToken()
    if (!token) return 'invalid'
    try {
        const response = await getRequesterImpl().get('/user/profile', {
            headers: { Authorization: `Bearer ${token}` }
        })
        const code = (response.data as { code?: number } | null)?.code
        if (code === 10060) return 'valid'
        if (code === 10041 || code === 10074) return 'invalid'
        return 'valid'
    } catch {
        return 'network'
    }
}

/**
 * 用 profile 探针判定当前凭证是否仍有效
 * @description `10060` = 有效；`10041`/`10074` = 失效（`10041` 为服务端实测主码，
 *              `10074` 仅防御分支）；其余/异常 = 网络不可判定。失效码重试一次以吸收瞬时抖动。
 */
export const probeSessionToken = async (): Promise<ProbeStatus> => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
            const response = await getRequesterImpl().get('/user/profile')
            const code = (response.data as { code?: number } | null)?.code
            if (code === 10060) return 'valid'
            if (code === 10041 || code === 10074) {
                if (attempt === 1) return 'invalid'
                continue
            }
            return 'network'
        } catch {
            if (attempt === 1) return 'network'
        }
    }
    return 'network'
}

export type ColdStartStatus = 'valid' | 'expired' | 'unknown'

/**
 * 冷启动会话校验（D-05）
 * @description 带上本地 token 调 `PUT /api/auth/checkin`：
 *              - 成功 ⇒ `valid`（服务端换发 token 已写入 store）；
 *              - 失败 ⇒ 用 profile 探针消歧：凭证失效 ⇒ `expired`（调用方清凭证回登录页），
 *                网络类 ⇒ `unknown`（保留本地 token，不误登出）；探针判定有效 ⇒ `valid`。
 */
export const validateColdStartSession = async (options: {
    token: string
    checkIn: (token: string) => Promise<GoError>
    probe: () => Promise<ProbeStatus>
}): Promise<ColdStartStatus> => {
    const { token, checkIn, probe } = options
    const checkInError = await checkIn(token)
    if (checkInError === null) return 'valid'
    const status = await probe()
    if (status === 'valid') return 'valid'
    if (status === 'invalid') return 'expired'
    return 'unknown'
}

export type CheckInOutcome =
    | { ok: true }
    | { ok: false; expired: true }
    | { ok: false; expired: false }

export const checkInWithFallback = async (options: {
    token: string
    checkIn: (token: string) => Promise<unknown>
    probe: () => Promise<ProbeStatus>
}): Promise<CheckInOutcome> => {
    const { token, checkIn, probe } = options
    const checkInError = await checkIn(token)
    if (checkInError) {
        return { ok: false, expired: true }
    }
    const status = await probe()
    if (status === 'valid') return { ok: true }
    if (status === 'invalid') return { ok: false, expired: true }
    return { ok: false, expired: false }
}
