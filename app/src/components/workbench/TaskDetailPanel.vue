<script setup lang="ts">
import { computed } from 'vue'
import type { TaskViewObject } from '@nao-todo/domain-task/src/application/viewobjects/task'
import { ListChecks, Pencil, Trash2, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
    formatTaskDate,
    isTaskDone,
    priorityLabelKey,
    toTaskPriority
} from '@/lib/task-display'
import { tApp } from '@/locales/app-text'

const props = defineProps<{
    task: TaskViewObject | null
    projectName?: string
}>()

const emit = defineEmits<{
    close: []
    edit: [task: TaskViewObject]
    remove: [task: TaskViewObject]
    toggle: [task: TaskViewObject]
}>()

const done = computed(() => (props.task ? isTaskDone(props.task) : false))
const priorityLabel = computed(() =>
    props.task ? tApp(priorityLabelKey[toTaskPriority(props.task.priority)]) : ''
)
const dateLabel = computed(() => (props.task ? formatTaskDate(props.task.endAt) : ''))
</script>

<template>
    <aside class="flex min-h-0 flex-col border-l bg-card" :aria-label="tApp('workbench.detail.panelAria')">
        <template v-if="props.task">
            <header class="flex h-14 shrink-0 items-center gap-3 border-b px-4">
                <Checkbox
                    :model-value="done"
                    :aria-label="
                        done
                            ? tApp('workbench.task.uncompleteAria', { name: props.task.name })
                            : tApp('workbench.task.completeAria', { name: props.task.name })
                    "
                    @update:model-value="emit('toggle', props.task)"
                />
                <p class="min-w-0 flex-1 truncate text-sm font-medium">{{ props.task.name }}</p>
                <Button
                    variant="ghost"
                    size="icon"
                    class="size-8 shrink-0"
                    :aria-label="tApp('workbench.detail.close')"
                    @click="emit('close')"
                >
                    <X class="size-4" />
                </Button>
            </header>

            <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4">
                <div class="space-y-1">
                    <p class="text-xs text-muted-foreground">{{ tApp('workbench.detail.project') }}</p>
                    <p class="text-sm">{{ props.projectName ?? '—' }}</p>
                </div>
                <div class="space-y-1">
                    <p class="text-xs text-muted-foreground">{{ tApp('workbench.detail.priority') }}</p>
                    <p class="text-sm">{{ priorityLabel }}</p>
                </div>
                <div class="space-y-1">
                    <p class="text-xs text-muted-foreground">{{ tApp('workbench.detail.date') }}</p>
                    <p class="text-sm">{{ dateLabel || '—' }}</p>
                </div>
                <div class="space-y-1">
                    <p class="text-xs text-muted-foreground">{{ tApp('workbench.detail.notes') }}</p>
                    <p
                        v-if="props.task.description"
                        class="text-sm break-words whitespace-pre-wrap"
                    >
                        {{ props.task.description }}
                    </p>
                    <p v-else class="text-sm text-muted-foreground">
                        {{ tApp('workbench.detail.noNotes') }}
                    </p>
                </div>
            </div>

            <footer class="flex shrink-0 items-center justify-between gap-2 border-t px-4 py-2">
                <Button variant="outline" size="sm" @click="emit('edit', props.task)">
                    <Pencil class="size-4" />
                    {{ tApp('workbench.task.edit') }}
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    class="text-destructive hover:text-destructive"
                    @click="emit('remove', props.task)"
                >
                    <Trash2 class="size-4" />
                    {{ tApp('workbench.detail.delete') }}
                </Button>
            </footer>
        </template>

        <div v-else class="grid h-full place-items-center px-6 text-center">
            <div class="flex flex-col items-center gap-2 text-muted-foreground">
                <ListChecks class="size-10" aria-hidden="true" />
                <p class="text-sm">{{ tApp('workbench.detail.empty') }}</p>
            </div>
        </div>
    </aside>
</template>
