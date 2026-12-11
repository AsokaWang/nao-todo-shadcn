import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createPinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { i18n } from '@nao-todo/shared/locales'
import SignUpPage from '@/views/auth/SignUpPage.vue'
import { tApp } from '@/locales/app-text'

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
        expect(password.attributes('maxlength')).toBe('24')

        wrapper.unmount()
    })
})
