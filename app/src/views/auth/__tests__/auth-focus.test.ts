import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createPinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { i18n } from '@nao-todo/shared/locales'
import SignUpPage from '@/views/auth/SignUpPage.vue'
import SignInPage from '@/views/auth/SignInPage.vue'

const { signUpResult } = vi.hoisted(() => ({ signUpResult: { code: 10003, message: '' } }))

vi.mock('@/lib/signup', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/lib/signup')>()
    return {
        ...actual,
        signUpWithInvite: vi.fn(async () => ({ ...signUpResult }))
    }
})

// D-1：登录不再本地校验口令组成，服务端错误（10010/10012）走同一错误通道
vi.mock('@/lib/auth', () => ({
    createAuthUseCase: () => ({
        signIn: vi.fn(async () => '账号或密码错误')
    })
}))

const flush = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await new Promise((resolve) => setTimeout(resolve, 0))
}

const buildRouter = async (initial: string) => {
    const testRouter = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/auth/signin', name: 'auth-signin', component: SignInPage },
            { path: '/auth/signup', name: 'auth-signup', component: SignUpPage },
            { path: '/tasks', name: 'tasks', component: { template: '<div />' } }
        ]
    })
    await testRouter.push(initial)
    await testRouter.isReady()
    return testRouter
}

describe('服务端错误后焦点落字段（D-03）', () => {
    beforeEach(() => {
        signUpResult.code = 10003
        document.body.innerHTML = ''
    })

    it('注册 10003 ⇒ 焦点落邀请码输入框，aria-invalid 保留', async () => {
        const testRouter = await buildRouter('/auth/signup')
        const wrapper = mount(SignUpPage, {
            attachTo: document.body,
            global: { plugins: [createPinia(), testRouter, i18n] }
        })

        await wrapper.find('#signup-invite').setValue('BADCODE')
        await wrapper.find('#signup-password').setValue('abc12345')
        await wrapper.find('#signup-confirm').setValue('abc12345')
        await wrapper.find('form').trigger('submit')
        await flush()

        const invite = wrapper.find('#signup-invite')
        expect(document.activeElement?.id).toBe('signup-invite')
        expect(invite.attributes('aria-invalid')).toBe('true')
        wrapper.unmount()
    })

    it('注册 10005 ⇒ 焦点落邮箱输入框，aria-invalid 保留', async () => {
        signUpResult.code = 10005
        const testRouter = await buildRouter('/auth/signup')
        const wrapper = mount(SignUpPage, {
            attachTo: document.body,
            global: { plugins: [createPinia(), testRouter, i18n] }
        })

        await wrapper.find('#signup-invite').setValue('GOODCODE')
        await wrapper.find('#signup-password').setValue('abc12345')
        await wrapper.find('#signup-confirm').setValue('abc12345')
        await wrapper.find('form').trigger('submit')
        await flush()

        expect(document.activeElement?.id).toBe('signup-email')
        expect(wrapper.find('#signup-email').attributes('aria-invalid')).toBe('true')
        wrapper.unmount()
    })

    it('登录失败 ⇒ loading 解除后焦点落密码框（而非 BODY）', async () => {
        const testRouter = await buildRouter('/auth/signin')
        const wrapper = mount(SignInPage, {
            attachTo: document.body,
            global: { plugins: [createPinia(), testRouter, i18n] }
        })

        await wrapper.find('#signin-email').setValue('user@example.com')
        await wrapper.find('#signin-password').setValue('wrong-password')
        await wrapper.find('form').trigger('submit')
        await flush()

        expect(document.activeElement?.id).toBe('signin-password')
        expect(wrapper.find('#signin-password').attributes('aria-invalid')).toBe('true')
        wrapper.unmount()
    })
})
