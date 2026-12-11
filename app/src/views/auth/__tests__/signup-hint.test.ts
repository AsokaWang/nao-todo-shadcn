import { describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createPinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { i18n } from '@nao-todo/shared/locales'
import SignUpPage from '@/views/auth/SignUpPage.vue'
import { tApp } from '@/locales/app-text'

const { signUpMock } = vi.hoisted(() => ({ signUpMock: vi.fn() }))

vi.mock('@/lib/signup', () => ({
    signUpWithInvite: signUpMock,
    mapSignUpError: vi.fn()
}))

const mountSignUp = async () => {
    const testRouter = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/auth/signup', name: 'auth-signup', component: SignUpPage },
            { path: '/auth/signin', name: 'auth-signin', component: { template: '<div />' } }
        ]
    })
    await testRouter.push('/auth/signup')
    await testRouter.isReady()
    return mount(SignUpPage, {
        global: { plugins: [createPinia(), testRouter, i18n] }
    })
}

describe('SignUpPage 常显口令规则（F5）', () => {
    it('提交前即显示统一规则提示，并与密码输入框 aria 关联', async () => {
        const wrapper = await mountSignUp()

        const hint = wrapper.find('#signup-password-hint')
        expect(hint.exists()).toBe(true)
        expect(hint.text()).toBe(tApp('auth.passwordRuleHint'))

        const password = wrapper.find('#signup-password')
        expect(password.attributes('aria-describedby')).toContain('signup-password-hint')
        expect(password.attributes('maxlength')).toBeUndefined()
        expect(hint.text()).toContain('72')

        wrapper.unmount()
    })

    it('字符数合规但 UTF-8 超 72 字节的口令在注册提交前拦截', async () => {
        signUpMock.mockReset()
        const wrapper = await mountSignUp()
        const overLimit = `a1${'😀'.repeat(18)}`

        expect(Array.from(overLimit)).toHaveLength(20)
        expect(new TextEncoder().encode(overLimit).byteLength).toBe(74)
        await wrapper.find('#signup-password').setValue(overLimit)
        await wrapper.find('#signup-confirm').setValue(overLimit)
        await wrapper.find('#signup-invite').setValue('invite-code')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(signUpMock).not.toHaveBeenCalled()
        expect(wrapper.find('[role="alert"]').text()).toBe(tApp('auth.signUp.passwordInvalid'))

        wrapper.unmount()
    })

    it('UTF-8 恰为 72 字节且其它规则合规时继续注册请求', async () => {
        signUpMock.mockReset().mockResolvedValueOnce({ code: 10000 })
        const wrapper = await mountSignUp()
        const atLimit = `a1${'😀'.repeat(17)}é`

        expect(new TextEncoder().encode(atLimit).byteLength).toBe(72)
        await wrapper.find('#signup-password').setValue(atLimit)
        await wrapper.find('#signup-confirm').setValue(atLimit)
        await wrapper.find('#signup-invite').setValue('invite-code')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(signUpMock).toHaveBeenCalledTimes(1)
        expect(signUpMock.mock.calls[0][0].password).toBe(atLimit)

        wrapper.unmount()
    })
})
