import type { Router } from 'vue-router'
import {
    inferSessionEndCategory,
    writeSessionEndCategory
} from '@nao-todo/shared/requester/session-end-reason'
import { useUserStore } from '@/stores/user'
import { unbindLocalSession } from '@/lib/local-session'

export const handleAuthExpired = (router: Router) => {
    const userStore = useUserStore()
    const token = userStore.getUserToken()
    writeSessionEndCategory(inferSessionEndCategory('credential-invalid', token))
    userStore.clearAuthData()
    unbindLocalSession()
    const current = router.currentRoute.value
    if (current.meta.requiresAuth) {
        void router.replace({
            name: 'auth-signin',
            query: { redirect: current.fullPath }
        })
    }
}

export type ProbeStatus = 'valid' | 'invalid' | 'network'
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
