import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createPinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { i18n, t } from '@nao-todo/shared/locales'
import SignInPage from '@/views/auth/SignInPage.vue'
import router from '@/router'

describe('auth routes', () => {
    it('exposes signin / signup / checkin route names', () => {
        expect(router.resolve('/auth/signin').name).toBe('auth-signin')
        expect(router.resolve('/auth/signup').name).toBe('auth-signup')
        expect(router.resolve('/auth/checkin').name).toBe('auth-checkin')
    })
})

describe('SignInPage', () => {
    it('renders only the P0 sign-in surface', async () => {
        const testRouter = createRouter({
            history: createMemoryHistory(),
            routes: [
                {
                    path: '/auth/signin',
                    name: 'auth-signin',
                    component: SignInPage
                },
                {
                    path: '/auth/signup',
                    name: 'auth-signup',
                    component: { template: '<div />' }
                }
            ]
        })
        await testRouter.push('/auth/signin')
        await testRouter.isReady()

        const wrapper = mount(SignInPage, {
            global: { plugins: [createPinia(), testRouter, i18n] }
        })

        expect(wrapper.text()).toContain(t('auth.signIn.title'))
        expect(wrapper.find('#signin-email').exists()).toBe(true)
        expect(wrapper.find('#signin-password').exists()).toBe(true)
        expect(wrapper.text()).toContain(t('auth.signIn.registerLink'))
        expect(wrapper.text().toLowerCase()).not.toContain('remember')
        expect(wrapper.text()).not.toContain('忘记密码')
        expect(wrapper.text().toLowerCase()).not.toContain('github')
    })
})
