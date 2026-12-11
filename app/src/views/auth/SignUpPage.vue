<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { t } from '@nao-todo/shared/locales'
import { USER_PASSWORD_REGEXP } from '@nao-todo/domain-identity'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { signUpWithInvite, mapSignUpError } from '@/lib/signup'
import { authRedirectQuery } from '@/lib/navigation'
import { tApp } from '@/locales/app-text'

const route = useRoute()
const router = useRouter()

const email = ref('')
const nickname = ref('')
const password = ref('')
const confirmPassword = ref('')
const inviteCode = ref('')
const loading = ref(false)
const error = ref('')
const inviteInvalid = ref(false)
const passwordInvalid = ref(false)
const emailInvalid = ref(false)

type InputRef = { $el?: HTMLElement } | null
const inviteInput = ref<InputRef>(null)
const passwordInput = ref<InputRef>(null)
const emailInput = ref<InputRef>(null)
const nicknameInput = ref<InputRef>(null)

const focus = (target: InputRef | null) => {
    target?.$el?.focus()
}

/**
 * 服务端错误落焦（D-03）
 * @description 请求在途时输入框 `disabled`，此间调用 focus 会被浏览器丢弃；
 *              必须先解除 loading 并等一帧（DOM 恢复可聚焦）再落焦。
 */
const focusAfterLoading = async (target: InputRef | null) => {
    loading.value = false
    await nextTick()
    focus(target)
}

const submit = async () => {
    if (loading.value) return
    error.value = ''
    inviteInvalid.value = false
    passwordInvalid.value = false
    emailInvalid.value = false

    const invite = inviteCode.value.trim()
    if (!invite) {
        error.value = tApp('auth.signUp.inviteCodeRequired')
        inviteInvalid.value = true
        focus(inviteInput.value)
        return
    }
    if (password.value !== confirmPassword.value) {
        error.value = tApp('auth.signUp.passwordMismatch')
        passwordInvalid.value = true
        focus(passwordInput.value)
        return
    }
    // D-1：设置新口令本地校验（8–24 位，至少 1 字母 + 1 数字，禁空白；与 domain 常量同源）
    if (!USER_PASSWORD_REGEXP.test(password.value)) {
        error.value = tApp('auth.signUp.passwordInvalid')
        passwordInvalid.value = true
        focus(passwordInput.value)
        return
    }

    loading.value = true
    try {
        const result = await signUpWithInvite({
            email: email.value.trim(),
            password: password.value,
            nickname: nickname.value.trim(),
            inviteCode: invite
        })

        if (result.code === 10000) {
            await router.push({
                name: 'auth-signin',
                query: { ...authRedirectQuery(route), registered: '1' }
            })
            return
        }

        const mapping = mapSignUpError(result.code)
        error.value = tApp(mapping.textKey)
        if (mapping.field === 'invite') {
            inviteInvalid.value = true
            await focusAfterLoading(inviteInput.value)
        } else if (mapping.field === 'password') {
            if (result.code === 10001 && !String(result.message || '').includes('密码')) {
                if (!email.value.trim()) {
                    emailInvalid.value = true
                    await focusAfterLoading(emailInput.value)
                } else if (!nickname.value.trim()) {
                    await focusAfterLoading(nicknameInput.value)
                } else {
                    await focusAfterLoading(passwordInput.value)
                }
            } else {
                passwordInvalid.value = true
                await focusAfterLoading(passwordInput.value)
            }
        } else if (mapping.field === 'email') {
            emailInvalid.value = true
            await focusAfterLoading(emailInput.value)
        }
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
        <div class="space-y-1">
            <h1 class="text-xl font-semibold tracking-tight">{{ t('auth.signUp.title') }}</h1>
            <p class="text-sm text-muted-foreground">{{ t('auth.signUp.subtitle') }}</p>
        </div>

        <Alert v-if="error" variant="error" role="alert">{{ error }}</Alert>

        <div class="space-y-2">
            <Label for="signup-email">Email</Label>
            <Input
                id="signup-email"
                ref="emailInput"
                v-model="email"
                type="email"
                autocomplete="email"
                inputmode="email"
                maxlength="254"
                :placeholder="t('auth.signUp.emailPlaceholder')"
                :aria-invalid="emailInvalid"
                :disabled="loading"
                required
            />
        </div>

        <div class="space-y-2">
            <Label for="signup-nickname">{{ t('auth.signUp.nickname') }}</Label>
            <Input
                id="signup-nickname"
                ref="nicknameInput"
                v-model="nickname"
                autocomplete="nickname"
                maxlength="64"
                :placeholder="tApp('auth.signUp.nicknamePlaceholder')"
                :disabled="loading"
                required
            />
        </div>

        <div class="space-y-2">
            <Label for="signup-password">{{ t('auth.signUp.passwordPlaceholder') }}</Label>
            <Input
                id="signup-password"
                ref="passwordInput"
                v-model="password"
                type="password"
                autocomplete="new-password"
                maxlength="24"
                :placeholder="t('auth.signUp.passwordPlaceholder')"
                :aria-invalid="passwordInvalid"
                aria-describedby="signup-password-hint"
                :disabled="loading"
                required
            />
            <p id="signup-password-hint" class="text-xs text-muted-foreground">
                {{ tApp('auth.passwordRuleHint') }}
            </p>
        </div>

        <div class="space-y-2">
            <Label for="signup-confirm">{{ t('auth.signUp.confirmPassword') }}</Label>
            <Input
                id="signup-confirm"
                v-model="confirmPassword"
                type="password"
                autocomplete="new-password"
                maxlength="24"
                :placeholder="t('auth.signUp.confirmPassword')"
                :disabled="loading"
                required
            />
        </div>

        <div class="space-y-2">
            <Label for="signup-invite">{{ tApp('auth.signUp.inviteCode') }}</Label>
            <Input
                id="signup-invite"
                ref="inviteInput"
                v-model="inviteCode"
                type="text"
                autocomplete="off"
                maxlength="128"
                :placeholder="tApp('auth.signUp.inviteCodePlaceholder')"
                :aria-invalid="inviteInvalid"
                :disabled="loading"
                required
            />
        </div>

        <Button type="submit" class="w-full" :disabled="loading" :aria-busy="loading">
            <Spinner v-if="loading" />
            {{ loading ? t('auth.checkIn.verifying') : t('auth.signUp.submit') }}
        </Button>

        <p class="text-center text-sm text-muted-foreground">
            {{ t('auth.signUp.hasAccount') }}
            <RouterLink
                :to="{ name: 'auth-signin', query: authRedirectQuery(route) }"
                class="font-medium text-[var(--link)] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
                {{ t('auth.signUp.loginLink') }}
            </RouterLink>
        </p>
    </form>
</template>
