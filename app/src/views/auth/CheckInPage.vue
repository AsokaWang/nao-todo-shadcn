<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ShieldAlert } from 'lucide-vue-next'
import { t } from '@nao-todo/shared/locales'
import { unwrapError } from '@nao-todo/shared/utils/user-facing-go-error'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { useUserStore } from '@/stores/user'
import { createAuthUseCase } from '@/lib/auth'
import { goAfterAuth } from '@/lib/navigation'
import { tApp } from '@/locales/app-text'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const status = ref<'verifying' | 'error'>('verifying')
const error = ref('')

const verify = async () => {
    status.value = 'verifying'
    error.value = ''
    const token = userStore.getUserToken()
    if (!token) {
        status.value = 'error'
        error.value = tApp('auth.checkIn.missingCredential')
        return
    }
    const useCase = createAuthUseCase(userStore)
    const checkInError = await useCase.checkIn(token)
    if (checkInError) {
        status.value = 'error'
        error.value = unwrapError(checkInError)
        return
    }
    await goAfterAuth(router, route)
}

onMounted(() => {
    void verify()
})
</script>

<template>
    <div class="flex flex-col items-center gap-4 py-4 text-center">
        <template v-if="status === 'verifying'">
            <Spinner class="size-6" />
            <p class="text-sm text-muted-foreground">{{ t('auth.checkIn.verifying') }}</p>
        </template>

        <template v-else>
            <span class="grid size-10 place-items-center rounded-full bg-destructive/10">
                <ShieldAlert class="size-5 text-destructive" />
            </span>
            <div class="space-y-1">
                <h1 class="text-base font-semibold">{{ tApp('auth.checkIn.failed') }}</h1>
                <p class="text-sm text-muted-foreground">{{ error }}</p>
            </div>
            <Alert variant="error" role="alert">{{ error }}</Alert>
            <Button class="w-full" @click="router.replace({ name: 'auth-signin' })">
                {{ tApp('auth.checkIn.backToSignIn') }}
            </Button>
        </template>
    </div>
</template>
