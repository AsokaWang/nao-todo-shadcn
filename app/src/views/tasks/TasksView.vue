<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
    ArrowUp,
    CheckCircle2,
    ChevronsUp,
    Flag,
    Inbox,
    ListTodo,
    LogOut,
    Minus,
    Plus,
    RotateCcw,
    Trash2
} from 'lucide-vue-next'
import { unwrapError } from '@nao-todo/shared/utils/user-facing-go-error'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { useTaskStore } from '@/stores/tasks'
import { createTaskUseCase, pullTasks, pushTasks } from '@/lib/tasks'
import { signOutSession } from '@/lib/signout'
import { tApp } from '@/locales/app-text'

const router = useRouter()
const taskStore = useTaskStore()
const useCase = createTaskUseCase(taskStore)
const loading = ref(true)
const error = ref('')
const creating = ref(false)
const signingOut = ref(false)
const newName = ref('')
const view = ref<'active' | 'trash'>('active')

const priorities = {
    urgent: { label: '紧急', icon: Flag },
    high: { label: '高', icon: ChevronsUp },
    medium: { label: '中', icon: ArrowUp },
    low: { label: '低', icon: Minus }
} as const

const tasks = computed(() => {
    if (view.value === 'trash') return taskStore.tasks.filter((task) => task.isDeleted)
    return taskStore.tasks.filter((task) => !task.isDeleted)
})

const lists = [
    { label: '所有任务', active: true },
    { label: '今天', active: false },
    { label: '明日', active: false },
    { label: '本周', active: false },
    { label: '收集箱', active: false },
    { label: '已过期', active: false },
    { label: '垃圾桶', active: false }
]

const load = async () => {
    loading.value = true
    error.value = ''
    try {
        await pullTasks()
        const [result, listError] = await useCase.list({
            isDeleted: view.value === 'trash',
            limit: 100
        })
        if (listError) error.value = unwrapError(listError)
        if (result && view.value === 'active') {
            taskStore.tasks = taskStore.tasks.filter((task) => !task.isDeleted)
        }
    } catch (err) {
        error.value = unwrapError(err as Error)
    } finally {
        loading.value = false
    }
}

const switchView = async (next: 'active' | 'trash') => {
    view.value = next
    await load()
}

const createTask = async () => {
    const name = newName.value.trim()
    if (!name || creating.value) return
    creating.value = true
    error.value = ''
    try {
        const [task, createError] = await useCase.create({
            name,
            description: '',
            state: 'todo',
            priority: 'low',
            startAt: null,
            endAt: null,
            projectId: '',
            tags: [],
            remindAt: null,
            remindRepeat: 'none',
            remindTime: null,
            remindWeekdays: []
        })
        if (createError) {
            error.value = unwrapError(createError)
            return
        }
        if (task) newName.value = ''
        void pushTasks()
    } finally {
        creating.value = false
    }
}

const toggleTask = async (id: string, done: boolean) => {
    const updateError = await useCase.update(id, { state: done ? 'todo' : 'done' })
    if (updateError) error.value = unwrapError(updateError)
    else void pushTasks()
}

const removeTask = async (id: string) => {
    const deleteError = await useCase.delete(id)
    if (deleteError) {
        error.value = unwrapError(deleteError)
        return
    }
    taskStore.updateTask(id, { isDeleted: true, deletedAt: new Date().toISOString() })
    void pushTasks()
}

const restoreTask = async (id: string) => {
    const restoreError = await useCase.restore(id)
    if (restoreError) {
        error.value = unwrapError(restoreError)
        return
    }
    taskStore.updateTask(id, { isDeleted: false, deletedAt: null })
    void pushTasks()
}

const signOut = async () => {
    if (signingOut.value) return
    signingOut.value = true
    error.value = ''
    try {
        const outcome = await signOutSession()
        if (!outcome.ok) {
            error.value = unwrapError(outcome.error as Error) || tApp('auth.networkFailed')
            return
        }
        await router.replace({ name: 'auth-signin' })
    } catch (err) {
        error.value = unwrapError(err as Error) || tApp('auth.networkFailed')
    } finally {
        signingOut.value = false
    }
}

onMounted(() => {
    void load()
})
</script>

<template>
    <main class="min-h-full bg-background text-foreground">
        <div class="mx-auto grid max-w-6xl gap-4 px-4 py-6 md:grid-cols-[220px_minmax(0,1fr)]">
            <aside class="rounded-md border bg-card p-2">
                <div class="mb-2 flex items-center gap-2 px-2 py-1 text-xs text-muted-foreground">
                    <ListTodo class="size-4" />
                    <span>清单</span>
                </div>
                <nav aria-label="内建清单">
                    <button
                        v-for="item in lists"
                        :key="item.label"
                        type="button"
                        class="flex w-full items-center gap-2 rounded-sm px-2 py-2 text-left text-sm hover:bg-[var(--row-hover)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        :class="item.active ? 'bg-accent text-accent-foreground' : ''"
                        @click="item.label === '垃圾桶' ? switchView('trash') : switchView('active')"
                    >
                        <span class="size-1.5 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                        {{ item.label }}
                    </button>
                </nav>
            </aside>

            <section class="rounded-md border bg-card">
                <header class="flex items-center justify-between border-b px-4 py-3">
                    <div>
                        <h1 class="text-xl font-semibold tracking-tight">
                            {{ view === 'trash' ? '垃圾桶' : '所有任务' }}
                        </h1>
                        <p class="text-xs text-muted-foreground">
                            {{ tasks.length }} 条 · 本地优先，后台同步
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <Button
                            v-if="view === 'trash'"
                            variant="outline"
                            size="sm"
                            @click="switchView('active')"
                        >
                            返回任务
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            :disabled="signingOut"
                            :aria-busy="signingOut"
                            @click="signOut"
                        >
                            <Spinner v-if="signingOut" />
                            <LogOut v-else class="size-4" aria-hidden="true" />
                            {{ tApp('auth.signOut') }}
                        </Button>
                    </div>
                </header>

                <div v-if="view === 'active'" class="border-b p-3">
                    <div class="flex items-center gap-2">
                        <Plus class="size-4 text-muted-foreground" />
                        <Input
                            v-model="newName"
                            placeholder="添加任务，回车确认"
                            maxlength="128"
                            :disabled="creating"
                            @keydown.enter.prevent="createTask"
                        />
                        <Button :disabled="creating || !newName.trim()" @click="createTask">
                            <Spinner v-if="creating" />
                            添加
                        </Button>
                    </div>
                </div>

                <Alert v-if="error" variant="error" role="alert" class="m-3">
                    <span class="flex-1">{{ error }}</span>
                    <button class="text-sm underline" type="button" @click="load">重试</button>
                </Alert>

                <div v-if="loading" class="space-y-2 p-4" aria-busy="true">
                    <div
                        v-for="index in 4"
                        :key="index"
                        class="h-10 animate-pulse rounded-sm bg-muted"
                    />
                </div>

                <div
                    v-else-if="tasks.length === 0"
                    class="flex flex-col items-center gap-3 px-4 py-16 text-center"
                >
                    <Inbox class="size-8 text-muted-foreground" />
                    <p class="text-sm text-muted-foreground">
                        {{ view === 'trash' ? '垃圾桶是空的' : '还没有任务' }}
                    </p>
                    <Button v-if="view === 'active'" variant="outline" @click="newName = ''">
                        添加第一条
                    </Button>
                </div>

                <ul v-else class="divide-y" role="list">
                    <li
                        v-for="task in tasks"
                        :key="task.id"
                        class="flex min-h-10 items-center gap-3 px-4 py-2.5 hover:bg-[var(--row-hover)]"
                    >
                        <button
                            v-if="view === 'active'"
                            type="button"
                            class="grid size-5 shrink-0 place-items-center rounded-full border-2 border-[var(--input)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            :class="
                                task.state === 'done'
                                    ? 'border-transparent bg-[var(--brand)] text-white'
                                    : ''
                            "
                            :aria-pressed="task.state === 'done'"
                            :aria-label="
                                task.state === 'done'
                                    ? `取消完成 ${task.name}`
                                    : `完成 ${task.name}`
                            "
                            @click="toggleTask(task.id, task.state === 'done')"
                        >
                            <CheckCircle2
                                v-if="task.state === 'done'"
                                class="size-3.5"
                                aria-hidden="true"
                            />
                        </button>

                        <span
                            class="min-w-0 flex-1 truncate text-sm"
                            :class="
                                task.state === 'done'
                                    ? 'text-muted-foreground line-through'
                                    : ''
                            "
                        >
                            {{ task.name }}
                        </span>

                        <span
                            class="flex items-center gap-1 text-xs text-muted-foreground"
                            :title="`优先级：${priorities[(task.priority as keyof typeof priorities) || 'low'].label}`"
                        >
                            <component
                                :is="priorities[(task.priority as keyof typeof priorities) || 'low'].icon"
                                class="size-3.5"
                                aria-hidden="true"
                            />
                            {{ priorities[(task.priority as keyof typeof priorities) || 'low'].label }}
                        </span>

                        <Button
                            v-if="view === 'active'"
                            variant="ghost"
                            size="icon"
                            :aria-label="`删除 ${task.name}`"
                            @click="removeTask(task.id)"
                        >
                            <Trash2 class="size-4" />
                        </Button>
                        <Button
                            v-else
                            variant="outline"
                            size="sm"
                            :aria-label="`恢复 ${task.name}`"
                            @click="restoreTask(task.id)"
                        >
                            <RotateCcw class="size-4" />
                            {{ tApp('tasks.restore') }}
                        </Button>
                    </li>
                </ul>
            </section>
        </div>
    </main>
</template>
