<script setup lang="ts">
import { computed } from 'vue'
import type { TaskViewObject } from '@nao-todo/domain-task/src/application/viewobjects/task'
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-vue-next'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
    formatTaskDate,
    isTaskDone,
    priorityDotClass,
    priorityLabelKey,
    toTaskPriority
} from '@/lib/task-display'
import { tApp } from '@/locales/app-text'
import { cn } from '@/lib/utils'

const props = defineProps<{
    task: TaskViewObject
    projectName?: string
    showProjectName: boolean
}>()

const emit = defineEmits<{
    select: [task: TaskViewObject]
    toggle: [task: TaskViewObject]
    edit: [task: TaskViewObject]
    remove: [task: TaskViewObject]
}>()

const done = computed(() => isTaskDone(props.task))
const priority = computed(() => toTaskPriority(props.task.priority))
const dotClass = computed(() => priorityDotClass[priority.value])
const priorityLabel = computed(() => tApp(priorityLabelKey[priority.value]))
const dateLabel = computed(() => formatTaskDate(props.task.endAt))
</script>

<template>
    <li
        class="group/row relative flex min-h-11 items-center gap-3 border-b border-border/60 px-4 transition-colors last:border-b-0 hover:bg-row-hover"
    >
        <span class="flex shrink-0 items-center" @click.stop>
            <Checkbox
                :model-value="done"
                :aria-label="
                    done
                        ? tApp('workbench.task.uncompleteAria', { name: task.name })
                        : tApp('workbench.task.completeAria', { name: task.name })
                "
                @update:model-value="emit('toggle', task)"
            />
        </span>

        <button
            type="button"
            class="flex min-w-0 flex-1 items-center gap-3 py-2 text-left outline-none focus-visible:rounded-sm focus-visible:ring-[2px] focus-visible:ring-ring/60"
            @click="emit('select', task)"
        >
            <span
                :class="
                    cn(
                        'min-w-0 flex-1 truncate text-sm',
                        done && 'text-muted-foreground line-through'
                    )
                "
            >
                {{ task.name }}
            </span>
            <span
                v-if="showProjectName && projectName"
                class="hidden max-w-[9rem] shrink-0 truncate text-xs text-muted-foreground sm:inline"
            >
                {{ projectName }}
            </span>
            <span :class="cn('flex shrink-0 items-center gap-2', done && 'opacity-60')">
                <span
                    v-if="dotClass"
                    role="img"
                    :aria-label="priorityLabel"
                    :title="priorityLabel"
                    :class="cn('size-2 rounded-full ring-2 ring-card', dotClass)"
                />
                <span v-if="dateLabel" class="text-xs whitespace-nowrap text-muted-foreground">
                    {{ dateLabel }}
                </span>
            </span>
        </button>

        <DropdownMenu>
            <DropdownMenuTrigger as-child>
                <Button
                    variant="ghost"
                    size="icon"
                    class="size-8 shrink-0 opacity-0 focus-visible:opacity-100 group-hover/row:opacity-100 data-[state=open]:opacity-100"
                    :aria-label="tApp('workbench.task.moreAria', { name: task.name })"
                    @click.stop
                >
                    <MoreHorizontal class="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem @select="emit('edit', task)">
                    <Pencil aria-hidden="true" />
                    {{ tApp('workbench.task.edit') }}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem class="text-destructive" @select="emit('remove', task)">
                    <Trash2 aria-hidden="true" />
                    {{ tApp('workbench.task.delete') }}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    </li>
</template>
