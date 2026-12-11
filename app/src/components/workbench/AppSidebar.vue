<script setup lang="ts">
import type { ProjectViewObject } from '@nao-todo/domain-project/src/application/viewobjects/project'
import {
    ChevronsUpDown,
    Inbox,
    ListTodo,
    LogOut,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { LoadingError } from '@/components/ui/loading-error'
import { Skeleton } from '@/components/ui/skeleton'
import { INBOX_PROJECT_ID } from '@/lib/workspace-api'
import { tApp } from '@/locales/app-text'
import { cn } from '@/lib/utils'

const props = defineProps<{
    projects: ProjectViewObject[]
    counts: Record<string, number>
    selectedId: string | null
    totalCount: number
    loading: boolean
    loadError: boolean
}>()

const emit = defineEmits<{
    select: [id: string | null]
    'create-list': []
    'rename-list': [project: ProjectViewObject]
    'delete-list': [project: ProjectViewObject]
    'sign-out': []
    retry: []
}>()

const navItemClass = (active: boolean) =>
    cn(
        'flex w-full items-center gap-2 rounded-md px-3 text-left text-sm transition-colors',
        active
            ? 'bg-accent font-medium text-accent-foreground'
            : 'text-foreground hover:bg-row-hover'
    )

const inboxProject = () =>
    props.projects.find((project) => project.id === INBOX_PROJECT_ID) ?? null
const otherProjects = () => props.projects.filter((project) => project.id !== INBOX_PROJECT_ID)
</script>

<template>
    <div class="flex h-full flex-col bg-card">
        <div class="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            <svg class="size-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2 22 12 12 22 2 12Z" fill="var(--brand)" />
                <path d="M12 7 17 12 12 17 7 12Z" fill="var(--card)" />
            </svg>
            <span class="text-base font-semibold tracking-tight">NaoTodo</span>
        </div>

        <nav class="flex-1 space-y-5 overflow-y-auto px-3 py-4" :aria-label="tApp('workbench.nav.allTasks')">
            <ul class="space-y-0.5">
                <li v-if="inboxProject()">
                    <button
                        type="button"
                        :aria-current="selectedId === inboxProject()!.id ? 'page' : undefined"
                        :class="[navItemClass(selectedId === inboxProject()!.id), 'h-10']"
                        @click="emit('select', inboxProject()!.id)"
                    >
                        <Inbox class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span class="flex-1 truncate">{{ inboxProject()!.name }}</span>
                        <span class="text-xs text-muted-foreground">{{ counts[inboxProject()!.id] ?? 0 }}</span>
                    </button>
                </li>
                <li>
                    <button
                        type="button"
                        :aria-current="selectedId === null ? 'page' : undefined"
                        :class="[navItemClass(selectedId === null), 'h-10']"
                        @click="emit('select', null)"
                    >
                        <ListTodo class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span class="flex-1 truncate">{{ tApp('workbench.nav.allTasks') }}</span>
                        <span class="text-xs text-muted-foreground">{{ totalCount }}</span>
                    </button>
                </li>
            </ul>

            <div>
                <div class="flex items-center justify-between px-3 pt-4 pb-1">
                    <p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        {{ tApp('workbench.nav.lists') }}
                    </p>
                    <Button
                        variant="ghost"
                        size="icon"
                        class="size-6"
                        :aria-label="tApp('workbench.project.new')"
                        @click="emit('create-list')"
                    >
                        <Plus class="size-3.5" />
                    </Button>
                </div>

                <div v-if="loading" class="space-y-1 px-1" aria-busy="true" :aria-label="tApp('common.loading')">
                    <Skeleton v-for="n in 3" :key="n" class="h-10 w-full" />
                </div>
                <LoadingError
                    v-else-if="loadError"
                    class="py-8"
                    :message="tApp('common.loadFailed')"
                    @retry="emit('retry')"
                />
                <template v-else>
                    <p v-if="otherProjects().length === 0" class="px-3 py-2 text-xs text-muted-foreground">
                        {{ tApp('workbench.project.empty') }}
                    </p>
                    <ul v-else class="space-y-0.5">
                        <li v-for="project in otherProjects()" :key="project.id" class="group/list-item relative">
                            <button
                                type="button"
                                :aria-current="selectedId === project.id ? 'page' : undefined"
                                :class="[navItemClass(selectedId === project.id), 'h-10 pr-9']"
                                :title="project.name"
                                @click="emit('select', project.id)"
                            >
                                <ListTodo class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                <span class="flex-1 truncate">{{ project.name }}</span>
                                <span class="text-xs text-muted-foreground">{{ counts[project.id] ?? 0 }}</span>
                            </button>
                            <DropdownMenu>
                                <DropdownMenuTrigger as-child>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        class="absolute top-1/2 right-1 size-7 -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover/list-item:opacity-100 data-[state=open]:opacity-100"
                                        :aria-label="tApp('workbench.task.moreAria', { name: project.name })"
                                        @click.stop
                                    >
                                        <MoreHorizontal class="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem @select="emit('rename-list', project)">
                                        <Pencil aria-hidden="true" />
                                        {{ tApp('workbench.project.rename') }}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        class="text-destructive"
                                        @select="emit('delete-list', project)"
                                    >
                                        <Trash2 aria-hidden="true" />
                                        {{ tApp('common.delete') }}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </li>
                    </ul>
                </template>
            </div>
        </nav>

        <div class="border-t p-3">
            <DropdownMenu>
                <DropdownMenuTrigger as-child>
                    <button
                        type="button"
                        class="flex h-10 w-full items-center gap-2 rounded-md px-2 text-left text-sm transition-colors hover:bg-row-hover"
                    >
                        <span class="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                            N
                        </span>
                        <span class="flex-1 truncate">{{ tApp('workbench.user.account') }}</span>
                        <ChevronsUpDown class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" side="top" class="w-52">
                    <DropdownMenuItem @select="emit('sign-out')">
                        <LogOut aria-hidden="true" />
                        {{ tApp('auth.signOut') }}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    </div>
</template>
