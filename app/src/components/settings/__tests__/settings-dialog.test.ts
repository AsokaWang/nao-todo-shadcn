import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { i18n } from '@nao-todo/shared/locales'
import { tApp } from '@/locales/app-text'
import SettingsDialog from '@/components/settings/SettingsDialog.vue'

const { putMock } = vi.hoisted(() => ({ putMock: vi.fn() }))

// Vite define 注入的版本/构建时间常量，测试环境手动补齐
Object.assign(globalThis, {
    __APP_VERSION__: '0.0.0-test',
    __BUILD_TIME__: '2026-12-11T00:00:00Z'
})

vi.mock('@nao-todo/shared/requester', () => ({
    getRequesterImpl: () => ({
        get: vi.fn().mockResolvedValue({
            data: { code: 10060, data: { email: 'user@example.com', nickname: 'nao' } }
        }),
        put: putMock
    })
}))

const mountDialog = async () => {
    const wrapper = mount(SettingsDialog, {
        attachTo: document.body,
        global: { plugins: [createPinia(), i18n] }
    })
    await flushPromises()
    return wrapper
}

type DialogWrapper = Awaited<ReturnType<typeof mountDialog>>

const fillAndSubmit = async (
    wrapper: DialogWrapper,
    passwords: { oldP?: string; newP?: string; confirmP?: string } = {}
) => {
    const oldP = passwords.oldP ?? 'Oldpass1234'
    const newP = passwords.newP ?? 'Newpass1234'
    const confirmP = passwords.confirmP ?? newP
    await wrapper.find('#settings-old-password').setValue(oldP)
    await wrapper.find('#settings-new-password').setValue(newP)
    await wrapper.find('#settings-confirm-password').setValue(confirmP)
    const submitButton = wrapper.findAll('button').find((button) =>
        button.text().includes(tApp('settings.updatePassword'))
    )
    expect(submitButton).toBeTruthy()
    await submitButton!.trigger('click')
    await flushPromises()
}

describe('SettingsDialog 改密（F2/F4/F5）', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
        putMock.mockReset()
    })

    it('F5：改密页常显口令规则提示，并与新密码输入框 aria 关联', async () => {
        const wrapper = await mountDialog()

        const hint = wrapper.find('#settings-new-password-hint')
        expect(hint.exists()).toBe(true)
        expect(hint.text()).toBe(tApp('auth.passwordRuleHint'))

        const newPassword = wrapper.find('#settings-new-password')
        expect(newPassword.attributes('aria-describedby')).toContain('settings-new-password-hint')
        expect(newPassword.attributes('maxlength')).toBeUndefined()
        expect(hint.text()).toContain('72')

        wrapper.unmount()
    })

    it('F2：纯字母新口令在本地拦截（不发请求），字段级报错并落焦', async () => {
        const wrapper = await mountDialog()

        await fillAndSubmit(wrapper, { newP: 'abcdefgh' })

        expect(putMock).not.toHaveBeenCalled()
        const error = wrapper.find('#settings-new-password-error')
        expect(error.exists()).toBe(true)
        expect(error.text()).toBe(tApp('auth.passwordRuleHint'))

        const newPassword = wrapper.find('#settings-new-password')
        expect(newPassword.attributes('aria-invalid')).toBe('true')
        expect(newPassword.attributes('aria-describedby')).toContain('settings-new-password-error')
        expect(document.activeElement?.id).toBe('settings-new-password')

        wrapper.unmount()
    })

    it('F2：超 24 位与含空白新口令同样本地拦截', async () => {
        const wrapper = await mountDialog()

        await fillAndSubmit(wrapper, { newP: 'Abcdefghijklmnopqrstuvwxy1' })
        expect(putMock).not.toHaveBeenCalled()
        expect(wrapper.find('#settings-new-password-error').exists()).toBe(true)

        await fillAndSubmit(wrapper, { newP: ['abcd', '1234'].join(' ') })
        expect(putMock).not.toHaveBeenCalled()
        expect(wrapper.find('#settings-new-password-error').exists()).toBe(true)

        await fillAndSubmit(wrapper, { newP: `a1${'😀'.repeat(18)}` })
        expect(Array.from(`a1${'😀'.repeat(18)}`)).toHaveLength(20)
        expect(new TextEncoder().encode(`a1${'😀'.repeat(18)}`).byteLength).toBe(74)
        expect(putMock).not.toHaveBeenCalled()
        expect(wrapper.find('#settings-new-password-error').exists()).toBe(true)

        wrapper.unmount()
    })

    it('F2：UTF-8 恰为 72 字节且其他规则合规时正常提交', async () => {
        putMock.mockResolvedValueOnce({ data: { code: 10070, message: 'ok' } })
        const wrapper = await mountDialog()
        const atLimit = `a1${'😀'.repeat(17)}é`

        expect(new TextEncoder().encode(atLimit).byteLength).toBe(72)
        await fillAndSubmit(wrapper, { newP: atLimit })

        expect(putMock).toHaveBeenCalledTimes(1)
        expect(putMock.mock.calls[0][1].newPassword).toBe(atLimit)

        wrapper.unmount()
    })

    it('F4：10073 落到新密码字段，带 aria-invalid/aria-describedby 并落焦', async () => {
        putMock.mockResolvedValueOnce({ data: { code: 10073, message: '密码不合规' } })
        const wrapper = await mountDialog()

        await fillAndSubmit(wrapper)

        expect(putMock).toHaveBeenCalledTimes(1)
        const newPassword = wrapper.find('#settings-new-password')
        expect(newPassword.attributes('aria-invalid')).toBe('true')
        expect(newPassword.attributes('aria-describedby')).toContain('settings-new-password-error')
        expect(wrapper.find('#settings-new-password-error').exists()).toBe(true)
        expect(document.activeElement?.id).toBe('settings-new-password')
        // 表单级「修改失败」不重复出现（只有字段级报错）
        expect(wrapper.text()).not.toContain(tApp('settings.passwordFailed'))

        wrapper.unmount()
    })

    it('F4：10075「密码错误」落到当前密码字段并落焦', async () => {
        putMock.mockResolvedValueOnce({ data: { code: 10075, message: '当前密码错误' } })
        const wrapper = await mountDialog()

        await fillAndSubmit(wrapper)

        const oldPassword = wrapper.find('#settings-old-password')
        expect(oldPassword.attributes('aria-invalid')).toBe('true')
        expect(oldPassword.attributes('aria-describedby')).toContain('settings-old-password-error')
        expect(wrapper.find('#settings-old-password-error').text()).toBe(tApp('settings.passwordWrong'))
        expect(document.activeElement?.id).toBe('settings-old-password')

        wrapper.unmount()
    })

    it('F4：10075 其它 message 走表单级「修改失败」，不误判为密码错误', async () => {
        putMock.mockResolvedValueOnce({ data: { code: 10075, message: '内部错误' } })
        const wrapper = await mountDialog()

        await fillAndSubmit(wrapper)

        expect(wrapper.find('#settings-old-password-error').exists()).toBe(false)
        expect(wrapper.find('#settings-new-password-error').exists()).toBe(false)
        expect(wrapper.text()).toContain(tApp('settings.passwordFailed'))

        wrapper.unmount()
    })

    it('F4：10071 保持表单级提示', async () => {
        putMock.mockResolvedValueOnce({ data: { code: 10071, message: '参数错误' } })
        const wrapper = await mountDialog()

        await fillAndSubmit(wrapper)

        expect(wrapper.text()).toContain(tApp('settings.passwordFailed'))
        expect(wrapper.find('#settings-new-password-error').exists()).toBe(false)

        wrapper.unmount()
    })
})
