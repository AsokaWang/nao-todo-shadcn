import { describe, expect, it } from 'vitest'
import { checkInWithFallback } from '@/lib/session'

const noopCheckIn = async () => null

describe('checkInWithFallback', () => {
    it('treats a check-in error as an expired session', async () => {
        const outcome = await checkInWithFallback({
            token: 't',
            checkIn: async () => '10022',
            probe: async () => 'valid'
        })
        expect(outcome).toEqual({ ok: false, expired: true })
    })

    it('accepts a valid token', async () => {
        const outcome = await checkInWithFallback({
            token: 't',
            checkIn: noopCheckIn,
            probe: async () => 'valid'
        })
        expect(outcome).toEqual({ ok: true })
    })

    it('clears an invalid token after probe', async () => {
        const outcome = await checkInWithFallback({
            token: 't',
            checkIn: noopCheckIn,
            probe: async () => 'invalid'
        })
        expect(outcome).toEqual({ ok: false, expired: true })
    })

    it('keeps the credential on network failure', async () => {
        const outcome = await checkInWithFallback({
            token: 't',
            checkIn: noopCheckIn,
            probe: async () => 'network'
        })
        expect(outcome).toEqual({ ok: false, expired: false })
    })
})
