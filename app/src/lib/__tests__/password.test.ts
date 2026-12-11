import { describe, expect, it } from 'vitest'
import { isOldPasswordMismatch, isValidNewPassword } from '@/lib/password'

describe('isValidNewPassword', () => {
    it('accepts Unicode letters and decimal digits counted as code points', () => {
        const password = '密码１２３４５６'
        expect(Array.from(password)).toHaveLength(8)
        expect(isValidNewPassword(password)).toBe(true)
    })

    it('accepts 24 Unicode characters when UTF-8 stays within 72 bytes', () => {
        const password = `a1${'é'.repeat(22)}`
        expect(Array.from(password)).toHaveLength(24)
        expect(new TextEncoder().encode(password).byteLength).toBeLessThanOrEqual(72)
        expect(isValidNewPassword(password)).toBe(true)
    })

    it('accepts exactly 72 UTF-8 bytes and rejects over 72 without truncating', () => {
        const atLimit = `a1${'😀'.repeat(17)}é`
        const overLimit = `a1${'😀'.repeat(18)}`
        expect(Array.from(atLimit)).toHaveLength(20)
        expect(new TextEncoder().encode(atLimit).byteLength).toBe(72)
        expect(isValidNewPassword(atLimit)).toBe(true)
        expect(Array.from(overLimit)).toHaveLength(20)
        expect(new TextEncoder().encode(overLimit).byteLength).toBe(74)
        expect(isValidNewPassword(overLimit)).toBe(false)
    })

    it('rejects whitespace and invalid character counts', () => {
        expect(isValidNewPassword(['abcd', '1234'].join(' '))).toBe(false)
        expect(isValidNewPassword('abc1234')).toBe(false)
        expect(isValidNewPassword('a1'.repeat(13))).toBe(false)
    })
})

describe('isOldPasswordMismatch', () => {
    it('matches the server wording for a wrong old password', () => {
        expect(isOldPasswordMismatch('旧密码错误')).toBe(true)
        expect(isOldPasswordMismatch('密码错误')).toBe(true)
    })

    it('does not match unrelated 10075 failures', () => {
        expect(isOldPasswordMismatch('更新用户密码失败')).toBe(false)
        expect(isOldPasswordMismatch('密码错误，请稍后重试')).toBe(false)
        expect(isOldPasswordMismatch(undefined)).toBe(false)
    })
})
