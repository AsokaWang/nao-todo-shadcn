<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Eye, EyeOff, X } from 'lucide-vue-next'
import { t } from '@nao-todo/shared/locales'
import { unwrapError } from '@nao-todo/shared/utils/user-facing-go-error'
import { resetAuthExpiryLatch } from '@nao-todo/shared/requester/auth-expiry'
import { onSessionBoundary } from '@nao-todo/shared/requester/session-boundary'
import {
    dismissSessionEndBanner,
    readVisibleSessionEndCategory,
    clearSessionEndReason,
    type SessionEndCategory
} from '@nao-todo/shared/requester/session-end-reason'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { useUserStore } from '@/stores/user'
import { createAuthUseCase } from '@/lib/auth'
import { bindLocalSession } from '@/lib/local-session'
import { markSessionEstablished } from '@/lib/session'
import { authRedirectQuery, goAfterAuth } from '@/lib/navigation'
import { tApp } from '@/locales/app-text'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')
const emailInput = ref<InstanceType<typeof Input> | null>(null)
const passwordInput = ref<InstanceType<typeof Input> | null>(null)

const sessionEndCategory = ref<SessionEndCategory | null>(readVisibleSessionEndCategory())
const registered = computed(() => route.query.registered === '1')

const sessionEndMessage = computed(() => {
    switch (sessionEndCategory.value) {
        case 'expired':
            return t('auth.sessionEnd.expired')
        case 'signed-in-elsewhere':
            return t('auth.sessionEnd.signedInElsewhere')
        default:
            return t('auth.sessionEnd.ended')
    }
})

const dismissBanner = () => {
    dismissSessionEndBanner()
    sessionEndCategory.value = null
}

const submit = async () => {
    if (loading.value) return
    error.value = ''
    loading.value = true
    try {
        const useCase = createAuthUseCase(userStore)
        const signInError = await useCase.signIn({
            email: email.value.trim(),
            password: password.value
        })
        if (signInError) {
            error.value = unwrapError(signInError)
            // D-03：先解除 disabled 再聚焦，否则浏览器丢弃 focus（activeElement 仍是 BODY）
            loading.value = false
            await nextTick()
            if (!email.value.trim()) emailInput.value?.$el?.focus()
            else passwordInput.value?.$el?.focus()
            return
        }
        resetAuthExpiryLatch()
        onSessionBoundary()
        markSessionEstablished()
        bindLocalSession(userStore.getUserToken())
        await goAfterAuth(router, route)
    } catch (err) {
        error.value = unwrapError(err as Error)
        if (!error.value) error.value = tApp('auth.networkFailed')
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    if (registered.value) clearSessionEndReason()
})
</script>

<template>
    <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
        <div class="space-y-1">
            <h1 class="text-xl font-semibold tracking-tight">{{ t('auth.signIn.title') }}</h1>
            <p class="text-sm text-muted-foreground">{{ t('auth.signIn.subtitle') }}</p>
        </div>

        <Alert v-if="sessionEndCategory" role="alert">
            <span class="flex-1">{{ sessionEndMessage }}</span>
            <button
                type="button"
                class="rounded-sm p-0.5 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                :aria-label="t('auth.sessionEnd.dismiss')"
                @click="dismissBanner"
            >
                <X class="size-4" />
            </button>
        </Alert>

        <Alert v-if="registered" role="status">{{ tApp('auth.signUp.registered') }}</Alert>

        <Alert v-if="error" variant="error" role="alert">{{ error }}</Alert>

        <div class="space-y-2">
            <Label for="signin-email">Email</Label>
            <Input
                id="signin-email"
                ref="emailInput"
                v-model="email"
                type="email"
                autocomplete="username"
                inputmode="email"
                :placeholder="t('auth.signIn.emailPlaceholder')"
                :aria-invalid="Boolean(error) && !email.trim()"
                :disabled="loading"
                required
            />
        </div>

        <div class="space-y-2">
            <Label for="signin-password">{{ t('auth.signIn.passwordPlaceholder') }}</Label>
            <div class="relative">
                <Input
                    id="signin-password"
                    ref="passwordInput"
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    autocomplete="current-password"
                    maxlength="64"
                    :placeholder="t('auth.signIn.passwordPlaceholder')"
                    class="pr-11"
                    :aria-invalid="Boolean(error)"
                    :disabled="loading"
                    required
                />
                <button
                    type="button"
                    class="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                    :aria-pressed="showPassword"
                    tabindex="0"
                    @click="showPassword = !showPassword"
                >
                    <EyeOff v-if="showPassword" class="size-4" />
                    <Eye v-else class="size-4" />
                </button>
            </div>
        </div>

        <Button type="submit" class="w-full" :disabled="loading" :aria-busy="loading">
            <Spinner v-if="loading" />
            {{ loading ? t('auth.checkIn.verifying') : t('auth.signIn.submit') }}
        </Button>

        <p class="text-center text-sm text-muted-foreground">
            {{ t('auth.signIn.noAccount') }}
            <RouterLink
                :to="{ name: 'auth-signup', query: authRedirectQuery(route) }"
                class="font-medium text-[var(--link)] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
                {{ t('auth.signIn.registerLink') }}
            </RouterLink>
        </p>
    </form>
</template>
