<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { AlertTriangle, Cloud, CloudOff, RefreshCw, TriangleAlert } from 'lucide-vue-next'
import { syncStatus } from '@nao-todo/infrastructure/src/persistence-sync/sync-status'
import { syncService } from '@nao-todo/infrastructure/src/persistence-sync/sync-service'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { tApp } from '@/locales/app-text'
import { formatDateTime } from '@/lib/datetime'

const emit = defineEmits<{ (event: 'open-conflicts'): void }>()

const snapshot = ref(syncStatus.get())
const open = ref(false)
const syncing = ref(false)
const syncError = ref('')
let unsubscribe: (() => void) | null = null

const statusText = computed(() => {
    if (snapshot.value.syncing) return tApp('sync.syncing')
    if (snapshot.value.failedCount > 0)
        return tApp('sync.failedN', { n: snapshot.value.failedCount })
    if (snapshot.value.pendingCount > 0)
        return tApp('sync.pendingN', { n: snapshot.value.pendingCount })
    if (snapshot.value.lastSyncAt) return tApp('sync.synced')
    return tApp('sync.unsynced')
})

const lastSyncText = computed(() => {
    if (!snapshot.value.lastSyncAt) return tApp('sync.never')
    return formatDateTime(snapshot.value.lastSyncAt) || snapshot.value.lastSyncAt
})

const refresh = () => {
    snapshot.value = syncStatus.get()
}

const manualSync = async () => {
    if (syncing.value) return
    syncing.value = true
    syncError.value = ''
    try {
        await syncService.manualSync()
        refresh()
    } catch (err) {
        syncError.value = err instanceof Error ? err.message : tApp('sync.failedShort')
    } finally {
        syncing.value = false
    }
}

const toggle = () => {
    open.value = !open.value
    if (open.value) refresh()
}

const close = () => {
    open.value = false
}

onMounted(() => {
    unsubscribe = syncStatus.subscribe(refresh)
})

onUnmounted(() => {
    unsubscribe?.()
})
</script>

<template>
    <div class="relative">
        <Button
            data-sync-status-trigger
            variant="ghost"
            size="sm"
            :aria-expanded="open"
            aria-haspopup="dialog"
            @click="toggle"
        >
            <Spinner v-if="snapshot.syncing" />
            <RefreshCw v-else-if="snapshot.failedCount > 0" class="size-4" />
            <CloudOff v-else-if="snapshot.pendingCount > 0" class="size-4" />
            <Cloud v-else class="size-4" />
            {{ statusText }}
        </Button>

        <div
            v-if="open"
            class="absolute right-0 z-20 mt-1 w-80 rounded-md border bg-popover p-3 text-popover-foreground shadow-[0_4px_16px_rgb(0_0_0/8%)]"
            role="region"
            :aria-label="tApp('sync.status')"
        >
            <div class="flex items-center justify-between">
                <p class="text-sm font-medium">{{ tApp('sync.status') }}</p>
                <Button variant="ghost" size="sm" :disabled="syncing" @click="manualSync">
                    <Spinner v-if="syncing" />
                    {{ tApp('sync.syncNow') }}
                </Button>
            </div>
            <p class="mt-1 text-xs text-muted-foreground">{{ tApp('sync.lastSync', { time: lastSyncText }) }}</p>

            <div class="mt-2 space-y-1 text-sm">
                <p v-if="snapshot.pendingCount > 0" class="text-muted-foreground">
                    {{ tApp('sync.pendingLine', { n: snapshot.pendingCount }) }}
                </p>
                <p v-if="snapshot.failedCount > 0" class="text-destructive">
                    {{ tApp('sync.failedLine', { n: snapshot.failedCount }) }}
                </p>
                <button
                    v-if="snapshot.conflictCount > 0"
                    type="button"
                    class="flex w-full items-center gap-1 rounded-sm bg-destructive/10 px-2 py-1 text-left text-destructive"
                    @click="
                        close();
                        emit('open-conflicts')
                    "
                >
                    <AlertTriangle class="size-3.5" />
                    {{ tApp('sync.conflictLine', { n: snapshot.conflictCount }) }}
                </button>
                <p
                    v-if="snapshot.mirrorTruncated"
                    class="flex items-start gap-1 text-xs text-muted-foreground"
                >
                    <TriangleAlert class="mt-0.5 size-3.5 shrink-0" />
                    {{ tApp('sync.mirrorIncomplete') }}
                </p>
            </div>

            <p v-if="syncError" class="mt-2 text-xs text-destructive" role="alert">
                {{ syncError }}
            </p>
        </div>
    </div>
</template>
