<script setup lang="ts">
import { computed } from 'vue'
import type { TaskViewObject } from '@nao-todo/domain-task/src/application/viewobjects/task'
import { ClipboardList, Menu, Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { EmptyState } from '@/components/ui/empty-state'
import { LoadingError } from '@/components/ui/loading-error'
import { Skeleton } from '@/components/ui/skeleton'
import TaskRow from './TaskRow.vue'
import type { EmptyKind } from '@/lib/workbench-types'
import { tApp } from '@/locales/app-text'

const props = defineProps<{
    title: string
    count: number
    tasks: TaskViewObject[]
    projectNames: Record<string, string>
    showProjectName: boolean
    loading: boolean
    loadError: boolean
    emptyKind: EmptyKind
    limitReached: boolean
    showMenuButton: boolean
    actionError?: string | null
}>()

const emit = defineEmits<{
    new: []
    select: [task: TaskViewObject]
    toggle: [task: TaskViewObject]
    edit: [task: TaskViewObject]
    remove: [task: TaskViewObject]
    retry: []
    'open-menu': []
    'create-list': []
    'dismiss-error': []
}>()

const emptyDescription = computed(() => {
    if (props.emptyKind === 'all') return tApp('workbench.task.emptyAll')
    if (props.emptyKind === 'no-list') return tApp('workbench.task.emptyNoList')
    return tApp('workbench.task.emptyList', { name: props.title })
})
</script>

<template>
    <section class="flex min-h-0 flex-col bg-card" :aria-label="props.title">
        <header class="flex h-14 shrink-0 items-center gap-3 border-b px-4">
            <Button
                v-if="props.showMenuButton"
                variant="ghost"
                size="icon"
                class="lg:hidden"
                :aria-label="tApp('workbench.nav.openMenu')"
                @click="emit('open-menu')"
            >
                <Menu class="size-5" />
            </Button>
            <h1 class="min-w-0 truncate text-base font-semibold tracking-tight">
                {{ props.title }}
            </h1>
            <span class="shrink-0 text-sm whitespace-nowrap text-muted-foreground">
                {{ tApp('workbench.task.count', { count: props.count }) }}
            </span>
            <Button class="ml-auto shrink-0" size="sm" @click="emit('new')">
                <Plus class="size-4" />
                {{ tApp('workbench.task.new') }}
            </Button>
        </header>

        <div class="min-h-0 flex-1 overflow-y-auto">
            <div v-if="props.actionError" class="px-4 pt-3">
                <Alert variant="error" role="alert">
                    <span class="flex-1">{{ props.actionError }}</span>
                    <button
                        type="button"
                        class="shrink-0 text-xs underline underline-offset-2"
                        @click="emit('dismiss-error')"
                    >
                        {{ tApp('common.close') }}
                    </button>
                </Alert>
            </div>

            <div
                v-if="props.loading"
                class="space-y-0"
                aria-busy="true"
                :aria-label="tApp('common.loading')"
            >
                <div
                    v-for="n in 6"
                    :key="n"
                    class="flex h-11 items-center gap-3 border-b border-border/60 px-4"
                >
                    <Skeleton class="size-4 rounded-[4px]" />
                    <Skeleton class="h-4 flex-1" />
                    <Skeleton class="h-3 w-12" />
                </div>
            </div>

            <LoadingError
                v-else-if="props.loadError"
                :message="tApp('workbench.task.loadFailedBody')"
                @retry="emit('retry')"
            />

            <EmptyState
                v-else-if="props.tasks.length === 0"
                :title="emptyDescription"
            >
                <template #icon>
                    <ClipboardList />
                </template>
                <template #action>
                    <Button
                        v-if="props.emptyKind === 'no-list'"
                        size="sm"
                        @click="emit('create-list')"
                    >
                        <Plus class="size-4" />
                        {{ tApp('workbench.project.new') }}
                    </Button>
                    <Button v-else size="sm" @click="emit('new')">
                        <Plus class="size-4" />
                        {{ tApp('workbench.task.new') }}
                    </Button>
                </template>
            </EmptyState>

            <ul v-else role="list">
                <TaskRow
                    v-for="task in props.tasks"
                    :key="task.id"
                    :task="task"
                    :project-name="props.projectNames[task.projectId ?? '']"
                    :show-project-name="props.showProjectName"
                    @select="emit('select', $event)"
                    @toggle="emit('toggle', $event)"
                    @edit="emit('edit', $event)"
                    @remove="emit('remove', $event)"
                />
            </ul>

            <p
                v-if="props.limitReached && props.tasks.length > 0"
                class="px-4 py-3 text-center text-xs text-muted-foreground"
                role="status"
            >
                {{ tApp('workbench.limit.notice') }}
            </p>
        </div>
    </section>
</template>
