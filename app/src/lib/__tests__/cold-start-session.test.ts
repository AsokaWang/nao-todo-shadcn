import { describe, expect, it, vi } from 'vitest'
import { validateColdStartSession } from '@/lib/session'

describe('validateColdStartSession (D-05)', () => {
    it('检入成功 ⇒ valid，且用本地 token 调检入', async () => {
        const checkIn = vi.fn(async () => null)
        const probe = vi.fn(async () => 'valid' as const)

        const status = await validateColdStartSession({ token: 'jwt-old', checkIn, probe })

        expect(status).toBe('valid')
        expect(checkIn).toHaveBeenCalledWith('jwt-old')
        expect(probe).not.toHaveBeenCalled()
    })

    it('检入失败且探针判定凭证失效 ⇒ expired', async () => {
        const checkIn = vi.fn(async () => '用户凭证验证失败')
        const probe = vi.fn(async () => 'invalid' as const)

        const status = await validateColdStartSession({ token: 'jwt-revoked', checkIn, probe })

        expect(status).toBe('expired')
        expect(probe).toHaveBeenCalledTimes(1)
    })

    it('检入失败但探针判定仍有效 ⇒ valid（不误登出）', async () => {
        const checkIn = vi.fn(async () => '检入冲突')
        const probe = vi.fn(async () => 'valid' as const)

        const status = await validateColdStartSession({ token: 'jwt', checkIn, probe })

        expect(status).toBe('valid')
    })

    it('检入与探针都网络不可判定 ⇒ unknown（保留本地 token）', async () => {
        const checkIn = vi.fn(async () => '网络错误，请检查您的网络连接')
        const probe = vi.fn(async () => 'network' as const)

        const status = await validateColdStartSession({ token: 'jwt', checkIn, probe })

        expect(status).toBe('unknown')
    })
})
