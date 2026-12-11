<script setup lang="ts">
import { useRouter } from 'vue-router'
import { CheckCircle2, LogOut } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { useUserStore } from '@/stores/user'
import { tApp } from '@/locales/app-text'

const router = useRouter()
const userStore = useUserStore()

const checks = [
    '独立 workspace / lockfile / 构建产物',
    '依赖闭包已复制，原仓只读',
    'NueUI 未进入源码与依赖图',
    '登录 / 注册 / 检入三路由已接通'
]

const signOut = async () => {
    userStore.clearAuthData()
    await router.replace({ name: 'auth-signin' })
}
</script>

<template>
    <main class="min-h-full bg-background px-6 py-16 text-foreground">
        <section class="mx-auto w-full max-w-2xl rounded-md border bg-card p-8 shadow-[0_1px_2px_0_rgb(0_0_0/4%)]">
            <p class="text-xs font-medium tracking-[0.3em] text-muted-foreground uppercase">
                nao-todo-shadcn · S2
            </p>
            <h1 class="mt-3 text-2xl font-semibold tracking-tight">登录链路已就绪</h1>
            <p class="mt-2 text-muted-foreground">
                账号模块已接通真实 AuthUseCase；任务工作台按 P0 范围在后续批次实现。
            </p>

            <ul class="mt-6 grid gap-2 sm:grid-cols-2">
                <li
                    v-for="item in checks"
                    :key="item"
                    class="flex items-start gap-2 rounded-sm bg-muted/60 px-3 py-2 text-sm"
                >
                    <CheckCircle2 class="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{{ item }}</span>
                </li>
            </ul>

            <div class="mt-6 flex flex-wrap items-center gap-3">
                <Button variant="outline" @click="signOut">
                    <LogOut class="size-4" />
                    {{ tApp('auth.signOut') }}
                </Button>
            </div>
        </section>
    </main>
</template>
