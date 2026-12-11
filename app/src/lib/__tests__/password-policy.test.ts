import { describe, expect, it } from 'vitest'
import { SignInValueObject, USER_PASSWORD_REGEXP } from '@nao-todo/domain-identity'

describe('D-1 口令唯一口径（产品 2026-12-11 补注 3）', () => {
    it('登录不校验口令组成：注册可用的「字母+数字」口令不被本地拦截', () => {
        expect(new SignInValueObject('user@example.com', 'abcd1234').validate()).toBeNull()
    })

    it('登录接受历史/API 创建的口令（含特殊符、超过 24 位）', () => {
        expect(new SignInValueObject('user@example.com', 'Abcd1234' + '!xyz').validate()).toBeNull()
        expect(
            new SignInValueObject('user@example.com', 'Abcdefgh12345678extra99').validate()
        ).toBeNull()
    })

    it('登录仍校验空口令（对错交服务端 10010/10012）', () => {
        expect(new SignInValueObject('user@example.com', '').validate()).toBe('请输入密码')
        expect(new SignInValueObject('', 'abcd1234').validate()).toBe('请输入邮箱')
    })

    it('设置新口令规则：8–24 个 Unicode 码点，Unicode 字母 + 十进制数字，禁 Unicode 空白', () => {
        expect(USER_PASSWORD_REGEXP.test('abcd1234')).toBe(true)
        expect(USER_PASSWORD_REGEXP.test('abcd1234!')).toBe(true)
        expect(USER_PASSWORD_REGEXP.test('a1'.repeat(12))).toBe(true) // 24 位
        expect(USER_PASSWORD_REGEXP.test('12345678')).toBe(false) // 纯数字
        expect(USER_PASSWORD_REGEXP.test('abcdefgh')).toBe(false) // 纯字母
        expect(USER_PASSWORD_REGEXP.test('abcd 1234')).toBe(false) // 含空白
        expect(USER_PASSWORD_REGEXP.test('abcd123')).toBe(false) // 7 code points
        expect(USER_PASSWORD_REGEXP.test('a1'.repeat(13))).toBe(false) // 26 code points
        expect(USER_PASSWORD_REGEXP.test('密码１２３４５６')).toBe(true) // Unicode letters + decimal digits
        expect(USER_PASSWORD_REGEXP.test(['密码', '１２３４５'].join('\u3000'))).toBe(false) // Unicode whitespace
    })
})
