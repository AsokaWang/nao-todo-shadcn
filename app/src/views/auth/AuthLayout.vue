<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { t } from '@nao-todo/shared/locales'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { authRedirectQuery } from '@/lib/navigation'

const route = useRoute()
const router = useRouter()

const isAuthForm = computed(
    () => route.name === 'auth-signin' || route.name === 'auth-signup'
)

const activeTab = computed({
    get: () => (route.name === 'auth-signup' ? 'signup' : 'signin'),
    set: (value: string | number | undefined) => {
        if (value !== 'signin' && value !== 'signup') return
        void router.replace({
            name: value === 'signup' ? 'auth-signup' : 'auth-signin',
            query: authRedirectQuery(route)
        })
    }
})
</script>

<template>
    <main
        class="grid min-h-full place-items-center bg-background px-4 py-10 text-foreground"
    >
        <div class="w-full max-w-[400px]">
            <div class="mb-6 flex items-center justify-center gap-2">
                <svg
                    class="size-7"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                >
                    <path d="M12 2 22 12 12 22 2 12Z" fill="var(--brand)" />
                    <path d="M12 7 17 12 12 17 7 12Z" fill="var(--card)" />
                </svg>
                <span class="text-xl font-semibold tracking-tight">NaoTodo</span>
            </div>

            <Card>
                <CardContent class="px-6 pt-0">
                    <Tabs v-if="isAuthForm" v-model="activeTab" class="gap-5">
                        <TabsList aria-label="账号入口">
                            <TabsTrigger value="signin">{{ t('auth.signIn.title') }}</TabsTrigger>
                            <TabsTrigger value="signup">{{ t('auth.signUp.title') }}</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <div :class="isAuthForm ? 'mt-5' : ''">
                        <RouterView />
                    </div>
                </CardContent>
            </Card>

            <p class="mt-6 text-center text-xs text-muted-foreground">
                © 2026 NaoTodo · MIT
            </p>
        </div>
    </main>
</template>
