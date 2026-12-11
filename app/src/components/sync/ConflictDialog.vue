<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { AlertTriangle, X } from 'lucide-vue-next'
import {
    listConflicts,
    resolveConflictKeepServer,
    resolveConflictRetryLocal,
    type ConflictListItem
} from '@nao-todo/infrastructure/src/persistence-sync/conflict-journal'
import { localSession } from '@nao-todo/infrastructure/src/persistence-local/session/local-session'
import { syncStatus } from '@nao-todo/infrastructure/src/persistence-sync/sync-status'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { tApp } from '@/locales/app-text'
import { formatDateTime } from '@/lib/datetime'
import { useFocusTrap } from '@/composables/use-focus-trap'

const emit = defineEmits<{ (event: 'close'): void }>()

const items = ref<ConflictListItem[]>([])
const loading = ref(true)
const error = ref('')
const notice = ref('')
const resolvingId = ref<string | null>(null)
const dialogRef = ref<HTMLElement | null>(null)
useFocusTrap(dialogRef, {
    onClose: () => emit('close'),
    // F2 归还：触发行（「冲突 N 条」）随气泡关闭被移除 ⇒ 归还常驻「同步状态」按钮
    fallbackFocusSelector: '[data-sync-status-trigger]'
})

const tableLabels: Record<string, Parameters<typeof tApp>[0]> = {
    tasks: 'conflict.table.tasks',
    projects: 'conflict.table.projects',
    tags: 'conflict.table.tags',
    taskEvents: 'conflict.table.taskEvents',
    taskComments: 'conflict.table.taskComments',
    pomodoroRecords: 'conflict.table.pomodoroRecords'
}

const load = async () => {
    loading.value = true
    error.value = ''
    try {
        const userId = localSession.getCurrentUserId() ?? ''
        const result = await listConflicts(userId)
        items.value = result.items
        syncStatus.setConflictCount(result.items.length)
        // D-3：自动销账提示需可见，条目清空后保留弹窗由用户关闭
        if (result.items.length === 0 && !notice.value) emit('close')
    } catch (err) {
        error.value = err instanceof Error ? err.message : tApp('conflict.loadFailed')
    } finally {
        loading.value = false
    }
}

const keepLocal = async (item: ConflictListItem) => {
    if (resolvingId.value) return
    resolvingId.value = item.id
    error.value = ''
    try {
        const result = await resolveConflictRetryLocal(
            localSession.getCurrentUserId() ?? '',
            item.table,
            item.entityId
        )
        if (!result.ok) {
            error.value = tApp('conflict.keepLocalFailed')
            return
        }
        await load()
    } finally {
        resolvingId.value = null
    }
}

const keepServer = async (item: ConflictListItem) => {
    if (resolvingId.value) return
    resolvingId.value = item.id
    error.value = ''
    notice.value = ''
    try {
        const result = await resolveConflictKeepServer(
            localSession.getCurrentUserId() ?? '',
            item.table,
            item.entityId
        )
        if (!result.ok) {
            error.value = tApp('conflict.keepServerFailed')
            return
        }
        if (result.autoResolved) notice.value = tApp('conflict.autoResolved')
        await load()
    } finally {
        resolvingId.value = null
    }
}

onMounted(() => {
    void load()
})
</script>

<template>
    <div
        class="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="conflict-dialog-title"
        @click.self="emit('close')"
    >
        <section
            ref="dialogRef"
            tabindex="-1"
            class="w-full max-w-xl rounded-lg border bg-card p-4 shadow-[0_16px_40px_rgb(0_0_0/16%)] focus:outline-none"
        >
            <header class="flex items-start justify-between gap-3">
                <div>
                    <h2 id="conflict-dialog-title" class="text-base font-semibold">
                        {{ tApp('conflict.title') }}
                    </h2>
                    <p class="mt-1 text-xs text-muted-foreground">
                        {{ tApp('conflict.intro') }}
                    </p>
                </div>
                <Button variant="ghost" size="icon" :aria-label="tApp('conflict.close')" @click="emit('close')">
                    <X class="size-4" />
                </Button>
            </header>

            <Alert v-if="error" variant="error" role="alert" class="mt-3">{{ error }}</Alert>
            <Alert v-if="notice" role="status" class="mt-3">{{ notice }}</Alert>

            <div v-if="loading" class="flex justify-center py-10">
                <Spinner class="size-6" />
            </div>

            <ul v-else class="mt-3 max-h-[60vh] space-y-2 overflow-auto">
                <li
                    v-for="item in items"
                    :key="item.id"
                    class="rounded-sm border p-3"
                >
                    <div class="flex items-start gap-2">
                        <AlertTriangle class="mt-0.5 size-4 shrink-0 text-destructive" />
                        <div class="min-w-0 flex-1">
                            <p class="text-sm font-medium">
                                {{ tApp(tableLabels[item.table] || 'conflict.table.tasks') }}
                                <span class="font-normal text-muted-foreground">
                                    #{{ item.entityId }}
                                </span>
                            </p>
                            <p class="mt-0.5 text-xs text-muted-foreground">
                                {{ formatDateTime(item.at, { dateStyle: 'medium', timeStyle: 'short' }) }}
                                <template v-if="item.conflictFields?.length">
                                    · {{ tApp('conflict.fields', { fields: item.conflictFields.join(', ') }) }}
                                </template>
                            </p>
                        </div>
                    </div>
                    <div class="mt-3 flex justify-end gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            :disabled="resolvingId === item.id"
                            @click="keepServer(item)"
                        >
                            {{ tApp('conflict.keepServer') }}
                        </Button>
                        <Button
                            size="sm"
                            :disabled="resolvingId === item.id"
                            @click="keepLocal(item)"
                        >
                            <Spinner v-if="resolvingId === item.id" />
                            {{ tApp('conflict.keepLocal') }}
                        </Button>
                    </div>
                </li>
            </ul>

            <footer class="mt-4 flex justify-end">
                <Button variant="outline" @click="emit('close')">{{ tApp('conflict.later') }}</Button>
            </footer>
        </section>
    </div>
</template>
