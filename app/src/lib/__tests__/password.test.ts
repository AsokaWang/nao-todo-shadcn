import { describe, expect, it } from 'vitest'
import { isOldPasswordMismatch } from '@/lib/password'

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
