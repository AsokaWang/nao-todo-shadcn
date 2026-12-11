<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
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
    Pencil,
    Plus,
    RotateCcw,
    Save,
    Settings,
    Trash2,
    X
} from 'lucide-vue-next'
import { unwrapError } from '@nao-todo/shared/utils/user-facing-go-error'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import SyncStatusBar from '@/components/sync/SyncStatusBar.vue'
import ConflictDialog from '@/components/sync/ConflictDialog.vue'
import SettingsDialog from '@/components/settings/SettingsDialog.vue'
import ConfirmDialog from '@/components/ui/confirm-dialog.vue'
import { useTaskStore } from '@/stores/tasks'
import { createTaskUseCase, pushTasks } from '@/lib/tasks'
import { pullWithRuntime, stopSyncRuntime } from '@/lib/sync-runtime'
import { validateSession } from '@/lib/session'
import { signOutSession } from '@/lib/signout'
import { tApp } from '@/locales/app-text'
import { TASK_LIST_KEYS, taskListLabelKey, type TaskListKey } from '@/lib/task-lists'
import { useTaskListSelection } from '@/composables/use-task-list-selection'
import { formatDateTime } from '@/lib/datetime'

const router = useRouter()
const taskStore = useTaskStore()
const useCase = createTaskUseCase(taskStore)
const loading = ref(true)
const error = ref('')
const creating = ref(false)
const signingOut = ref(false)
const signOutConfirmOpen = ref(false)
const conflictsOpen = ref(false)
const settingsOpen = ref(false)
const newName = ref('')
const view = ref<'active' | 'trash'>('active')
const { activeList, selectListKey } = useTaskListSelection()

const editingId = ref<string | null>(null)
const editName = ref('')
const editPriority = ref<'urgent' | 'high' | 'medium' | 'low'>('low')
const editStart = ref('')
const editEnd = ref('')
const saving = ref(false)
const priorityKeys = ['urgent', 'high', 'medium', 'low'] as const

const priorities = {
    urgent: { labelKey: 'tasks.priority.urgent', icon: Flag },
    high: { labelKey: 'tasks.priority.high', icon: ChevronsUp },
    medium: { labelKey: 'tasks.priority.medium', icon: ArrowUp },
    low: { labelKey: 'tasks.priority.low', icon: Minus }
} as const

const priorityLabel = (key: string) => {
    const entry = priorities[(key as keyof typeof priorities) || 'low'] ?? priorities.low
    return tApp(entry.labelKey as Parameters<typeof tApp>[0])
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

const endOfDay = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)

const isSameDay = (iso: string | null | undefined, target: Date) => {
    if (!iso) return false
    const date = new Date(iso)
    return !Number.isNaN(date.getTime()) && startOfDay(date).getTime() === startOfDay(target).getTime()
}

const isThisWeek = (iso: string | null | undefined) => {
    if (!iso) return false
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return false
    const now = new Date()
    const day = (now.getDay() + 6) % 7
    const weekStart = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - day))
    const weekEnd = endOfDay(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6))
    return date >= weekStart && date <= weekEnd
}

const matchList = (task: (typeof taskStore.tasks)[number]) => {
    const now = new Date()
    switch (activeList.value) {
        case 'today':
            return isSameDay(task.endAt, now)
        case 'tomorrow':
            return isSameDay(task.endAt, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
        case 'week':
            return isThisWeek(task.endAt)
        case 'inbox':
            return !task.projectId
        case 'overdue':
            return Boolean(task.endAt) && new Date(task.endAt as string) < now && task.state !== 'done'
        default:
            return true
    }
}

const tasks = computed(() => {
    if (view.value === 'trash') return taskStore.tasks.filter((task) => task.isDeleted)
    return taskStore.tasks.filter((task) => !task.isDeleted && matchList(task))
})

const lists = TASK_LIST_KEYS

const toLocalInput = (iso: string | null | undefined) => {
    if (!iso) return ''
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    const pad = (value: number) => String(value).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const toIso = (local: string) => (local ? new Date(local).toISOString() : '')

const formatTime = (iso: string | null | undefined) => formatDateTime(iso)

const load = async () => {
    loading.value = true
    error.value = ''
    try {
        const session = await validateSession()
        if (session === 'invalid') return
        // D-2：首次加载走 syncService.start()（恢复冲突计数/镜像状态并启动自动刷新），后续加载仅拉取
        await pullWithRuntime()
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

const selectList = async (key: TaskListKey) => {
    editingId.value = null
    if (key === 'trash') {
        if (view.value === 'trash') return
        view.value = 'trash'
        await load()
        return
    }
    selectListKey(key)
    if (view.value === 'trash') {
        view.value = 'active'
        await load()
    }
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

const startEdit = (task: (typeof taskStore.tasks)[number]) => {
    editingId.value = task.id
    editName.value = task.name
    editPriority.value = (task.priority as typeof editPriority.value) || 'low'
    editStart.value = toLocalInput(task.startAt)
    editEnd.value = toLocalInput(task.endAt)
}

const cancelEdit = () => {
    editingId.value = null
}

const saveEdit = async (id: string) => {
    const name = editName.value.trim()
    if (!name) {
        error.value = tApp('tasks.nameRequired')
        return
    }
    saving.value = true
    error.value = ''
    try {
        const updateError = await useCase.update(id, {
            name,
            priority: editPriority.value,
            startAt: toIso(editStart.value),
            endAt: toIso(editEnd.value)
        })
        if (updateError) {
            error.value = unwrapError(updateError)
            return
        }
        editingId.value = null
        void pushTasks()
    } finally {
        saving.value = false
    }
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

const confirmSignOut = () => {
    signOutConfirmOpen.value = false
    void signOut()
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

onUnmounted(() => {
    // 登出/会话失效或离开受保护页 ⇒ 释放同步运行时（自动刷新定时器与事件监听）
    stopSyncRuntime()
})
</script>

<template>
    <main class="min-h-full bg-background text-foreground">
        <div class="mx-auto grid max-w-6xl gap-4 px-4 py-6 md:grid-cols-[220px_minmax(0,1fr)]">
            <aside class="rounded-md border bg-card p-2">
                <div class="mb-2 flex items-center gap-2 px-2 py-1 text-xs text-muted-foreground">
                    <ListTodo class="size-4" />
                    <span>{{ tApp('tasks.section.lists') }}</span>
                </div>
                <nav :aria-label="tApp('tasks.section.lists')">
                    <button
                        v-for="item in lists"
                        :key="item"
                        type="button"
                        class="flex w-full items-center gap-2 rounded-sm px-2 py-2 text-left text-sm hover:bg-[var(--row-hover)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        :class="
                            (view === 'trash' ? item === 'trash' : activeList === item)
                                ? 'bg-accent text-accent-foreground'
                                : ''
                        "
                        @click="selectList(item)"
                    >
                        <span class="size-1.5 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                        {{ tApp(taskListLabelKey(item)) }}
                    </button>
                </nav>
            </aside>

            <section class="rounded-md border bg-card">
                <header class="flex items-center justify-between border-b px-4 py-3">
                    <div>
                        <h1 class="text-xl font-semibold tracking-tight">
                            {{ view === 'trash' ? tApp('tasks.list.trash') : tApp(taskListLabelKey(activeList)) }}
                        </h1>
                        <p class="text-xs text-muted-foreground">
                            {{ tApp('tasks.count', { n: tasks.length }) }}
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <SyncStatusBar @open-conflicts="conflictsOpen = true" />
                        <Button
                            variant="ghost"
                            size="icon"
                            :aria-label="tApp('settings.title')"
                            @click="settingsOpen = true"
                        >
                            <Settings class="size-4" />
                        </Button>
                        <Button
                            v-if="view === 'trash'"
                            variant="outline"
                            size="sm"
                            @click="selectList('all')"
                        >
                            {{ tApp('tasks.back') }}
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            :disabled="signingOut"
                            :aria-busy="signingOut"
                            @click="signOutConfirmOpen = true"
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
                            :placeholder="tApp('tasks.addPlaceholder')"
                            maxlength="128"
                            :disabled="creating"
                            @keydown.enter.prevent="createTask"
                        />
                        <Button :disabled="creating || !newName.trim()" @click="createTask">
                            <Spinner v-if="creating" />
                            {{ tApp('tasks.add') }}
                        </Button>
                    </div>
                </div>

                <Alert v-if="error" variant="error" role="alert" class="m-3">
                    <span class="flex-1">{{ error }}</span>
                    <button class="text-sm underline" type="button" @click="load">{{ tApp('tasks.retry') }}</button>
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
                        {{ view === 'trash' ? tApp('tasks.empty.trash') : tApp('tasks.empty.active') }}
                    </p>
                    <Button v-if="view === 'active'" variant="outline" @click="newName = ''">
                        {{ tApp('tasks.addFirst') }}
                    </Button>
                </div>

                <ul v-else class="divide-y" role="list">
                    <li
                        v-for="task in tasks"
                        :key="task.id"
                        class="px-4 py-2.5 hover:bg-[var(--row-hover)]"
                    >
                        <div class="flex min-h-10 items-center gap-3">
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
                                    ? tApp('tasks.uncomplete', { name: task.name })
                                    : tApp('tasks.complete', { name: task.name })
                            "
                            @click="toggleTask(task.id, task.state === 'done')"
                        >
                            <CheckCircle2
                                v-if="task.state === 'done'"
                                class="size-3.5"
                                aria-hidden="true"
                            />
                        </button>

                        <div class="min-w-0 flex-1">
                            <p
                                class="truncate text-sm"
                                :class="
                                    task.state === 'done'
                                        ? 'text-muted-foreground line-through'
                                        : ''
                                "
                            >
                                {{ task.name }}
                            </p>
                            <p
                                v-if="formatTime(task.endAt)"
                                class="text-xs text-muted-foreground"
                            >
                                {{ formatTime(task.endAt) }}
                            </p>
                        </div>

                        <span
                            class="flex items-center gap-1 text-xs text-muted-foreground"
                            :title="tApp('tasks.priorityTitle', { label: priorityLabel(task.priority) })"
                        >
                            <component
                                :is="priorities[(task.priority as keyof typeof priorities) || 'low'].icon"
                                class="size-3.5"
                                aria-hidden="true"
                            />
                            {{ priorityLabel(task.priority) }}
                        </span>

                        <Button
                            v-if="view === 'active'"
                            variant="ghost"
                            size="icon"
                            :aria-label="tApp('tasks.edit', { name: task.name })"
                            @click="startEdit(task)"
                        >
                            <Pencil class="size-4" />
                        </Button>
                        <Button
                            v-if="view === 'active'"
                            variant="ghost"
                            size="icon"
                            :aria-label="tApp('tasks.delete', { name: task.name })"
                            @click="removeTask(task.id)"
                        >
                            <Trash2 class="size-4" />
                        </Button>
                        <Button
                            v-else
                            variant="outline"
                            size="sm"
                            :aria-label="tApp('tasks.restoreNamed', { name: task.name })"
                            @click="restoreTask(task.id)"
                        >
                            <RotateCcw class="size-4" />
                            {{ tApp('tasks.restore') }}
                        </Button>
                        </div>

                        <form
                            v-if="editingId === task.id"
                            class="mt-3 grid gap-3 rounded-sm border bg-muted/30 p-3"
                            @submit.prevent="saveEdit(task.id)"
                        >
                            <div class="space-y-1">
                                <label class="text-xs font-medium" :for="`edit-name-${task.id}`">
                                    {{ tApp('tasks.editor.title') }}
                                </label>
                                <Input
                                    :id="`edit-name-${task.id}`"
                                    v-model="editName"
                                    maxlength="128"
                                    :disabled="saving"
                                />
                            </div>

                            <fieldset class="space-y-1">
                                <legend class="text-xs font-medium">{{ tApp('tasks.priority') }}</legend>
                                <div class="flex flex-wrap gap-2">
                                    <label
                                        v-for="key in priorityKeys"
                                        :key="key"
                                        class="flex cursor-pointer items-center gap-1 rounded-sm border px-2 py-1 text-xs has-[:checked]:border-ring has-[:checked]:bg-accent"
                                    >
                                        <input
                                            v-model="editPriority"
                                            type="radio"
                                            name="priority"
                                            :value="key"
                                            class="sr-only"
                                        />
                                        <component
                                            :is="priorities[key].icon"
                                            class="size-3.5"
                                            aria-hidden="true"
                                        />
                                        {{ priorityLabel(key) }}
                                    </label>
                                </div>
                            </fieldset>

                            <div class="grid gap-3 sm:grid-cols-2">
                                <div class="space-y-1">
                                    <label class="text-xs font-medium" :for="`edit-start-${task.id}`">
                                        {{ tApp('tasks.editor.start') }}
                                    </label>
                                    <Input
                                        :id="`edit-start-${task.id}`"
                                        v-model="editStart"
                                        type="datetime-local"
                                        :disabled="saving"
                                    />
                                </div>
                                <div class="space-y-1">
                                    <label class="text-xs font-medium" :for="`edit-end-${task.id}`">
                                        {{ tApp('tasks.editor.end') }}
                                    </label>
                                    <Input
                                        :id="`edit-end-${task.id}`"
                                        v-model="editEnd"
                                        type="datetime-local"
                                        :disabled="saving"
                                    />
                                </div>
                            </div>

                            <div class="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    :disabled="saving"
                                    @click="cancelEdit"
                                >
                                    <X class="size-4" />
                                    {{ tApp('tasks.cancel') }}
                                </Button>
                                <Button type="submit" size="sm" :disabled="saving">
                                    <Spinner v-if="saving" />
                                    <Save v-else class="size-4" />
                                    {{ tApp('tasks.save') }}
                                </Button>
                            </div>
                        </form>
                    </li>
                </ul>
            </section>
        </div>
        <ConflictDialog v-if="conflictsOpen" @close="conflictsOpen = false" />
        <SettingsDialog v-if="settingsOpen" @close="settingsOpen = false" />
        <ConfirmDialog
            v-if="signOutConfirmOpen"
            :title="tApp('tasks.signOutConfirm.title')"
            :message="tApp('tasks.signOutConfirm.message')"
            :confirm-label="tApp('tasks.signOutConfirm.confirm')"
            :cancel-label="tApp('tasks.signOutConfirm.cancel')"
            :busy="signingOut"
            @cancel="signOutConfirmOpen = false"
            @confirm="confirmSignOut"
        />
    </main>
</template>
