<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { BookOpen, KeyRound, Languages, Monitor, Moon, Sun, X } from 'lucide-vue-next'
import { getRequesterImpl } from '@nao-todo/shared/requester'
import { USER_PASSWORD_REGEXP } from '@nao-todo/domain-identity'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { useUserStore } from '@/stores/user'
import { isOldPasswordMismatch } from '@/lib/password'
import { tApp } from '@/locales/app-text'
import { formatDateTime } from '@/lib/datetime'
import { useFocusTrap } from '@/composables/use-focus-trap'
import {
    themePreference,
    localePreference,
    setThemePreference,
    setLocalePreference,
    type ThemePreference
} from '@/composables/use-ui-preferences'

const emit = defineEmits<{ (event: 'close'): void }>()

const userStore = useUserStore()
const appVersion = __APP_VERSION__
const buildTime = computed(() =>
    formatDateTime(__BUILD_TIME__, { dateStyle: 'medium', timeStyle: 'short' })
)
const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const changing = ref(false)
const passwordError = ref('')
const passwordSuccess = ref('')
// F4：10073 → 新密码字段、10075「密码错误」→ 当前密码字段（字段级错误 + aria 关联 + 落焦）
const oldPasswordError = ref('')
const newPasswordError = ref('')
const newPasswordDescribedBy = computed(() =>
    newPasswordError.value
        ? 'settings-new-password-hint settings-new-password-error'
        : 'settings-new-password-hint'
)
const profileEmail = ref('')
const profileNickname = ref('')
const profileLoading = ref(true)
const profileError = ref('')
const dialogRef = ref<HTMLElement | null>(null)

type InputRef = { $el?: HTMLElement } | null
const oldPasswordInput = ref<InputRef>(null)
const newPasswordInput = ref<InputRef>(null)

const themes: { value: ThemePreference; labelKey: 'settings.theme.light' | 'settings.theme.dark' | 'settings.theme.system'; icon: typeof Sun }[] = [
    { value: 'light', labelKey: 'settings.theme.light', icon: Sun },
    { value: 'dark', labelKey: 'settings.theme.dark', icon: Moon },
    { value: 'system', labelKey: 'settings.theme.system', icon: Monitor }
]

const loadProfile = async () => {
    profileLoading.value = true
    profileError.value = ''
    try {
        const response = await getRequesterImpl().get('/user/profile', {
            headers: { Authorization: `Bearer ${userStore.getUserToken()}` }
        })
        const data = (response.data ?? null) as {
            code?: number
            data?: { email?: string; nickname?: string }
        } | null
        if (data?.code === 10060) {
            profileEmail.value = data.data?.email ?? ''
            profileNickname.value = data.data?.nickname ?? ''
            return
        }
        if (data?.code === 10041) {
            profileError.value = tApp('settings.sessionExpired')
            return
        }
        profileError.value = tApp('settings.profileFailed')
    } catch {
        profileError.value = tApp('settings.profileFailed')
    } finally {
        profileLoading.value = false
    }
}

const changePassword = async () => {
    passwordError.value = ''
    passwordSuccess.value = ''
    oldPasswordError.value = ''
    newPasswordError.value = ''
    if (newPassword.value !== confirmPassword.value) {
        passwordError.value = tApp('settings.passwordMismatch')
        return
    }
    // F2 用户流程：新口令与注册同规则（8–24 位、≥1 字母、≥1 数字、禁空白），违规在本地拦截
    if (!USER_PASSWORD_REGEXP.test(newPassword.value)) {
        newPasswordError.value = tApp('auth.passwordRuleHint')
        newPasswordInput.value?.$el?.focus()
        return
    }
    changing.value = true
    let focusTarget: InputRef = null
    try {
        const response = await getRequesterImpl().put(
            '/user/password',
            { oldPassword: oldPassword.value, newPassword: newPassword.value },
            {
                headers: { Authorization: `Bearer ${userStore.getUserToken()}` }
            }
        )
        const data = (response.data ?? null) as { code?: number; message?: string } | null
        if (data?.code === 10070) {
            passwordSuccess.value = tApp('settings.passwordSuccess')
            oldPassword.value = ''
            newPassword.value = ''
            confirmPassword.value = ''
            return
        }
        if (data?.code === 10075) {
            // 按 service message 区分：密码错误 → 当前密码字段；其它 → 表单级「修改失败」
            if (isOldPasswordMismatch(data.message)) {
                oldPasswordError.value = tApp('settings.passwordWrong')
                focusTarget = oldPasswordInput.value
            } else {
                passwordError.value = tApp('settings.passwordFailed')
            }
            return
        }
        if (data?.code === 10071) {
            passwordError.value = tApp('settings.passwordFailed')
            return
        }
        if (data?.code === 10073) {
            newPasswordError.value = tApp('auth.passwordRuleHint')
            focusTarget = newPasswordInput.value
            return
        }
        if (data?.code === 10041) {
            passwordError.value = tApp('settings.sessionExpired')
            return
        }
        passwordError.value = data?.message || tApp('settings.passwordFailed')
    } catch {
        passwordError.value = tApp('settings.networkFailed')
    } finally {
        changing.value = false
        // 请求在途时输入框 disabled，focus 会被丢弃 ⇒ 解除后等一帧再落焦
        if (focusTarget) {
            const target = focusTarget
            await nextTick()
            target?.$el?.focus()
        }
    }
}

useFocusTrap(dialogRef, { onClose: () => emit('close') })

onMounted(() => {
    void loadProfile()
})
</script>

<template>
    <div
        class="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
        @click.self="emit('close')"
    >
        <section
            ref="dialogRef"
            tabindex="-1"
            class="max-h-[85vh] w-full max-w-lg overflow-auto rounded-lg border bg-card p-5 shadow-[0_16px_40px_rgb(0_0_0/16%)] focus:outline-none"
        >
            <header class="flex items-start justify-between">
                <h2 id="settings-dialog-title" class="text-base font-semibold">{{ tApp('settings.title') }}</h2>
                <Button variant="ghost" size="icon" :aria-label="tApp('conflict.close')" @click="emit('close')">
                    <X class="size-4" />
                </Button>
            </header>

            <section class="mt-4 space-y-2">
                <h3 class="text-sm font-medium">{{ tApp('settings.appearance') }}</h3>
                <div class="flex flex-wrap gap-2">
                    <Button
                        v-for="item in themes"
                        :key="item.value"
                        type="button"
                        :variant="themePreference === item.value ? 'default' : 'outline'"
                        size="sm"
                        @click="setThemePreference(item.value)"
                    >
                        <component :is="item.icon" class="size-4" />
                        {{ tApp(item.labelKey) }}
                    </Button>
                </div>
            </section>

            <section class="mt-5 space-y-2">
                <h3 class="flex items-center gap-1 text-sm font-medium">
                    <Languages class="size-4" />
                    {{ tApp('settings.language') }}
                </h3>
                <div class="flex gap-2">
                    <Button
                        type="button"
                        size="sm"
                        :variant="localePreference === 'zh-CN' ? 'default' : 'outline'"
                        @click="setLocalePreference('zh-CN')"
                    >
                        {{ tApp('settings.language.zh') }}
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        :variant="localePreference === 'en-US' ? 'default' : 'outline'"
                        @click="setLocalePreference('en-US')"
                    >
                        {{ tApp('settings.language.en') }}
                    </Button>
                </div>
            </section>

            <section class="mt-5 space-y-2">
                <h3 class="flex items-center gap-1 text-sm font-medium">
                    <KeyRound class="size-4" />
                    {{ tApp('settings.account') }}
                </h3>
                <p class="text-xs text-muted-foreground">
                    {{ tApp('settings.accountHint') }}
                </p>
                <div v-if="profileLoading" class="text-sm text-muted-foreground">{{ tApp('settings.loading') }}</div>
                <Alert v-else-if="profileError" variant="error" role="alert">
                    {{ profileError }}
                </Alert>
                <div v-else class="grid gap-3 sm:grid-cols-2">
                    <div class="space-y-1">
                        <Label for="settings-email">{{ tApp('settings.email') }}</Label>
                        <Input id="settings-email" :model-value="profileEmail" disabled />
                    </div>
                    <div class="space-y-1">
                        <Label for="settings-nickname">{{ tApp('settings.nickname') }}</Label>
                        <Input id="settings-nickname" :model-value="profileNickname" disabled />
                    </div>
                </div>
            </section>

            <section class="mt-5 space-y-2">
                <h3 class="flex items-center gap-1 text-sm font-medium">
                    <KeyRound class="size-4" />
                    {{ tApp('settings.changePassword') }}
                </h3>
                <Alert v-if="passwordError" variant="error" role="alert">
                    {{ passwordError }}
                </Alert>
                <Alert v-if="passwordSuccess" role="status">{{ passwordSuccess }}</Alert>
                <div class="grid gap-3">
                    <div class="space-y-1">
                        <Label for="settings-old-password">{{ tApp('settings.oldPassword') }}</Label>
                        <Input
                            id="settings-old-password"
                            ref="oldPasswordInput"
                            v-model="oldPassword"
                            type="password"
                            autocomplete="current-password"
                            :aria-invalid="Boolean(oldPasswordError)"
                            :aria-describedby="oldPasswordError ? 'settings-old-password-error' : undefined"
                            :disabled="changing"
                            @input="oldPasswordError = ''"
                        />
                        <p
                            v-if="oldPasswordError"
                            id="settings-old-password-error"
                            class="text-xs text-destructive"
                            role="alert"
                        >
                            {{ oldPasswordError }}
                        </p>
                    </div>
                    <div class="grid gap-3 sm:grid-cols-2">
                        <div class="space-y-1">
                            <Label for="settings-new-password">{{ tApp('settings.newPassword') }}</Label>
                            <Input
                                id="settings-new-password"
                                ref="newPasswordInput"
                                v-model="newPassword"
                                type="password"
                                autocomplete="new-password"
                                maxlength="24"
                                :aria-invalid="Boolean(newPasswordError)"
                                :aria-describedby="newPasswordDescribedBy"
                                :disabled="changing"
                                @input="newPasswordError = ''"
                            />
                        </div>
                        <div class="space-y-1">
                            <Label for="settings-confirm-password">{{ tApp('settings.confirmPassword') }}</Label>
                            <Input
                                id="settings-confirm-password"
                                v-model="confirmPassword"
                                type="password"
                                autocomplete="new-password"
                                maxlength="24"
                                :disabled="changing"
                            />
                        </div>
                    </div>
                    <p id="settings-new-password-hint" class="text-xs text-muted-foreground">
                        {{ tApp('auth.passwordRuleHint') }}
                    </p>
                    <p
                        v-if="newPasswordError"
                        id="settings-new-password-error"
                        class="text-xs text-destructive"
                        role="alert"
                    >
                        {{ newPasswordError }}
                    </p>
                    <Button
                        type="button"
                        :disabled="changing"
                        @click="changePassword"
                    >
                        <Spinner v-if="changing" />
                        {{ tApp('settings.updatePassword') }}
                    </Button>
                </div>
            </section>

            <section class="mt-5 space-y-1 border-t pt-4 text-xs text-muted-foreground">
                <h3 class="flex items-center gap-1 text-sm font-medium text-foreground">
                    <BookOpen class="size-4" />
                    {{ tApp('settings.about') }}
                </h3>
                <p>{{ tApp('settings.about.version', { version: appVersion }) }}</p>
                <p>{{ tApp('settings.about.license') }}</p>
                <p>{{ tApp('settings.about.browsers') }}</p>
                <p>{{ tApp('settings.about.buildTime', { time: buildTime }) }}</p>
            </section>
        </section>
    </div>
</template>
