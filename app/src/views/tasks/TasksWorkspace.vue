<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { TaskViewObject } from '@nao-todo/domain-task/src/application/viewobjects/task'
import type { ProjectViewObject } from '@nao-todo/domain-project/src/application/viewobjects/project'
import { useTasksStore } from '@/stores/tasks'
import { useProjectsStore } from '@/stores/projects'
import { useUserStore } from '@/stores/user'
import { toTaskEndAt, truncateText } from '@/lib/task-display'
import type { EmptyKind, TaskEditorPayload } from '@/lib/workbench-types'
import { INBOX_PROJECT_ID } from '@/lib/workspace-api'
import AppSidebar from '@/components/workbench/AppSidebar.vue'
import TaskListPane from '@/components/workbench/TaskListPane.vue'
import TaskDetailPanel from '@/components/workbench/TaskDetailPanel.vue'
import TaskEditorDialog from '@/components/workbench/TaskEditorDialog.vue'
import ProjectDialog from '@/components/workbench/ProjectDialog.vue'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DialogTitle } from '@/components/ui/dialog'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { tApp } from '@/locales/app-text'

const tasksStore = useTasksStore()
const projectsStore = useProjectsStore()
const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

const MAX_VISIBLE_TASKS = 100

const mobileNavOpen = ref(false)
const detailSheetOpen = ref(false)
const selectedTaskId = ref<string | null>(null)

const editorOpen = ref(false)
const editingTask = ref<TaskViewObject | null>(null)
const savingTask = ref(false)

const pendingTaskDelete = ref<TaskViewObject | null>(null)
const deletingTask = ref(false)
const taskDeleteError = ref<string | null>(null)

const projectDialogOpen = ref(false)
const projectDialogMode = ref<'create' | 'rename'>('create')
const projectDialogTarget = ref<ProjectViewObject | null>(null)
const savingProject = ref(false)
const projectDialogError = ref<string | null>(null)

const pendingProjectDelete = ref<ProjectViewObject | null>(null)
const deletingProject = ref(false)
const projectDeleteError = ref<string | null>(null)

const actionError = ref<string | null>(null)

const selectedId = computed(() => projectsStore.selectedId)
const isAllView = computed(() => selectedId.value === null)
const title = computed(() =>
    isAllView.value
        ? tApp('workbench.nav.allTasks')
        : (projectsStore.selectedProject?.name ?? tApp('workbench.nav.allTasks'))
)
const counts = computed(() => {
    const result: Record<string, number> = {}
    for (const task of tasksStore.sortedTasks) {
        const key = task.projectId ?? INBOX_PROJECT_ID
        result[key] = (result[key] ?? 0) + 1
    }
    return result
})
const totalCount = computed(() => tasksStore.sortedTasks.length)
const filteredTasks = computed(() =>
    isAllView.value
        ? tasksStore.sortedTasks
        : tasksStore.sortedTasks.filter((task) => task.projectId === selectedId.value)
)
const visibleTasks = computed(() => filteredTasks.value.slice(0, MAX_VISIBLE_TASKS))
const limitReached = computed(() => filteredTasks.value.length > MAX_VISIBLE_TASKS)
const projectNames = computed(() => {
    const result: Record<string, string> = {}
    for (const project of projectsStore.items) result[project.id] = project.name
    return result
})
const selectedTask = computed(
    () => tasksStore.items.find((task) => task.id === selectedTaskId.value && !task.isDeleted) ?? null
)
const loadError = computed(
    () => tasksStore.error === 'load' || projectsStore.error === 'load'
)
const emptyKind = computed<EmptyKind>(() => {
    if (projectsStore.items.length === 0) return 'no-list'
    return isAllView.value ? 'all' : 'list'
})
const editorError = computed(() =>
    tasksStore.error === 'create' || tasksStore.error === 'update'
        ? tApp('workbench.task.saveFailed')
        : null
)
const defaultListName = computed(() => projectsStore.defaultProject?.name ?? '')
const taskDeleteDescription = computed(() =>
    pendingTaskDelete.value
        ? tApp('workbench.task.deleteBody', {
              name: truncateText(pendingTaskDelete.value.name, 40)
          })
        : ''
)

const replaceProjectQuery = () => {
    const project = selectedId.value ?? 'all'
    if (route.query.project === project) return
    void router.replace({ query: { ...route.query, project } })
}

const applyRouteSelection = () => {
    if (projectsStore.items.length === 0) {
        projectsStore.select(null)
        return
    }
    const project = route.query.project
    if (project === 'all') {
        projectsStore.select(null)
        return
    }
    if (typeof project === 'string' && projectsStore.items.some((item) => item.id === project)) {
        projectsStore.select(project)
        return
    }
    projectsStore.select(projectsStore.defaultProject?.id ?? null)
}

const bootstrap = async () => {
    actionError.value = null
    await Promise.all([projectsStore.load(), tasksStore.load()])
    if (tasksStore.error === 'load' || projectsStore.error === 'load') return
    applyRouteSelection()
    replaceProjectQuery()
}

onMounted(() => {
    void bootstrap()
})

watch(
    () => tasksStore.items,
    () => {
        if (!selectedTaskId.value) return
        if (!tasksStore.items.some((task) => task.id === selectedTaskId.value && !task.isDeleted)) {
            selectedTaskId.value = null
            detailSheetOpen.value = false
        }
    }
)

const selectProject = (id: string | null) => {
    projectsStore.select(id)
    mobileNavOpen.value = false
    actionError.value = null
    replaceProjectQuery()
}

const selectTask = (task: TaskViewObject) => {
    selectedTaskId.value = task.id
    if (window.matchMedia('(max-width: 1023px)').matches) detailSheetOpen.value = true
}

const closeDetail = () => {
    detailSheetOpen.value = false
    selectedTaskId.value = null
}

const openCreateTask = () => {
    if (projectsStore.items.length === 0) {
        openCreateProject()
        return
    }
    editingTask.value = null
    tasksStore.clearError()
    actionError.value = null
    editorOpen.value = true
}

const openEditTask = (task: TaskViewObject) => {
    editingTask.value = task
    tasksStore.clearError()
    actionError.value = null
    editorOpen.value = true
}

const submitTask = async (payload: TaskEditorPayload) => {
    savingTask.value = true
    let ok = false
    const projectId =
        payload.projectId || projectsStore.defaultProject?.id || INBOX_PROJECT_ID
    if (editingTask.value) {
        const updated = await tasksStore.updateTask(editingTask.value.id, {
            name: payload.name,
            description: payload.description,
            projectId,
            priority: payload.priority,
            endAt: toTaskEndAt(payload.dueDate || null)
        })
        ok = updated !== null
    } else {
        const created = await tasksStore.createTask({
            name: payload.name,
            description: payload.description,
            state: payload.state,
            priority: payload.priority,
            startAt: null,
            endAt: toTaskEndAt(payload.dueDate || null),
            projectId,
            tags: [],
            remindAt: null,
            remindRepeat: 'none',
            remindTime: null,
            remindWeekdays: []
        })
        ok = created !== null
        if (created) selectedTaskId.value = created.id
    }
    savingTask.value = false
    if (ok) {
        editorOpen.value = false
        editingTask.value = null
    }
}

const toggleTask = async (task: TaskViewObject) => {
    const ok = await tasksStore.toggleTask(task)
    actionError.value = ok ? null : tApp('workbench.task.saveFailed')
}

const requestDeleteTask = (task: TaskViewObject) => {
    pendingTaskDelete.value = task
    taskDeleteError.value = null
}

const onTaskDeleteOpenChange = (open: boolean) => {
    if (open) return
    pendingTaskDelete.value = null
    taskDeleteError.value = null
}

const confirmDeleteTask = async () => {
    if (!pendingTaskDelete.value) return
    deletingTask.value = true
    const id = pendingTaskDelete.value.id
    const ok = await tasksStore.removeTask(id)
    deletingTask.value = false
    if (ok) {
        if (selectedTaskId.value === id) closeDetail()
        pendingTaskDelete.value = null
        return
    }
    taskDeleteError.value = tApp('workbench.task.deleteFailed')
}

const openCreateProject = () => {
    projectDialogMode.value = 'create'
    projectDialogTarget.value = null
    projectDialogError.value = null
    projectDialogOpen.value = true
}

const openRenameProject = (project: ProjectViewObject) => {
    projectDialogMode.value = 'rename'
    projectDialogTarget.value = project
    projectDialogError.value = null
    projectDialogOpen.value = true
}

const submitProject = async (name: string) => {
    savingProject.value = true
    projectDialogError.value = null
    if (projectDialogMode.value === 'create') {
        const created = await projectsStore.createProject(name)
        if (created) {
            projectsStore.select(created.id)
            replaceProjectQuery()
            projectDialogOpen.value = false
        } else {
            projectDialogError.value = tApp('workbench.project.saveFailed')
        }
    } else if (projectDialogTarget.value) {
        const ok = await projectsStore.renameProject(projectDialogTarget.value.id, name)
        if (ok) projectDialogOpen.value = false
        else projectDialogError.value = tApp('workbench.project.saveFailed')
    }
    savingProject.value = false
}

const requestDeleteProject = (project: ProjectViewObject) => {
    pendingProjectDelete.value = project
    projectDeleteError.value = null
}

const onProjectDeleteOpenChange = (open: boolean) => {
    if (open) return
    pendingProjectDelete.value = null
    projectDeleteError.value = null
}

const confirmDeleteProject = async () => {
    if (!pendingProjectDelete.value) return
    deletingProject.value = true
    const ok = await projectsStore.removeProject(pendingProjectDelete.value.id)
    deletingProject.value = false
    if (ok) {
        pendingProjectDelete.value = null
        replaceProjectQuery()
        await tasksStore.load()
        return
    }
    projectDeleteError.value = tApp('workbench.project.deleteFailed')
}

const signOut = async () => {
    userStore.clearAuthData()
    await router.replace({ name: 'auth-signin' })
}
</script>

<template>
    <div
        class="grid h-dvh grid-cols-1 overflow-hidden bg-background lg:grid-cols-[240px_minmax(0,1fr)_380px] xl:grid-cols-[240px_minmax(0,1fr)_420px]"
    >
        <aside class="hidden min-h-0 border-r lg:block">
            <AppSidebar
                :projects="projectsStore.items"
                :counts="counts"
                :selected-id="selectedId"
                :total-count="totalCount"
                :loading="projectsStore.loading"
                :load-error="projectsStore.error === 'load'"
                @select="selectProject"
                @create-list="openCreateProject"
                @rename-list="openRenameProject"
                @delete-list="requestDeleteProject"
                @sign-out="signOut"
                @retry="bootstrap"
            />
        </aside>

        <TaskListPane
            class="min-h-0"
            :title="title"
            :count="filteredTasks.length"
            :tasks="visibleTasks"
            :project-names="projectNames"
            :show-project-name="isAllView"
            :loading="tasksStore.loading"
            :load-error="loadError"
            :empty-kind="emptyKind"
            :limit-reached="limitReached"
            :show-menu-button="true"
            :action-error="actionError"
            @new="openCreateTask"
            @select="selectTask"
            @toggle="toggleTask"
            @edit="openEditTask"
            @remove="requestDeleteTask"
            @retry="bootstrap"
            @open-menu="mobileNavOpen = true"
            @create-list="openCreateProject"
            @dismiss-error="actionError = null"
        />

        <div class="hidden min-h-0 lg:block">
            <TaskDetailPanel
                class="h-full"
                :task="selectedTask"
                :project-name="
                    selectedTask ? projectNames[selectedTask.projectId ?? ''] : undefined
                "
                @close="closeDetail"
                @edit="openEditTask"
                @remove="requestDeleteTask"
                @toggle="toggleTask"
            />
        </div>

        <Sheet v-model:open="mobileNavOpen">
            <SheetContent side="left" class="w-[288px] max-w-[288px] p-0">
                <DialogTitle class="sr-only">{{ tApp('workbench.nav.menu') }}</DialogTitle>
                <AppSidebar
                    :projects="projectsStore.items"
                    :counts="counts"
                    :selected-id="selectedId"
                    :total-count="totalCount"
                    :loading="projectsStore.loading"
                    :load-error="projectsStore.error === 'load'"
                    @select="selectProject"
                    @create-list="openCreateProject"
                    @rename-list="openRenameProject"
                    @delete-list="requestDeleteProject"
                    @sign-out="signOut"
                    @retry="bootstrap"
                />
            </SheetContent>
        </Sheet>

        <Sheet v-model:open="detailSheetOpen">
            <SheetContent side="right" class="w-full max-w-full p-0 sm:max-w-md">
                <DialogTitle class="sr-only">
                    {{ selectedTask?.name ?? tApp('workbench.detail.panelAria') }}
                </DialogTitle>
                <TaskDetailPanel
                    class="h-full border-l-0"
                    :task="selectedTask"
                    :project-name="
                        selectedTask ? projectNames[selectedTask.projectId ?? ''] : undefined
                    "
                    @close="closeDetail"
                    @edit="openEditTask"
                    @remove="requestDeleteTask"
                    @toggle="toggleTask"
                />
            </SheetContent>
        </Sheet>

        <TaskEditorDialog
            v-model:open="editorOpen"
            :task="editingTask"
            :projects="projectsStore.items"
            :default-project-id="selectedId ?? projectsStore.defaultProject?.id ?? null"
            :saving="savingTask"
            :error-message="editorError"
            @submit="submitTask"
        />

        <ProjectDialog
            v-model:open="projectDialogOpen"
            :mode="projectDialogMode"
            :initial-name="projectDialogTarget?.name ?? ''"
            :saving="savingProject"
            :error-message="projectDialogError"
            @submit="submitProject"
        />

        <AlertDialog :open="pendingTaskDelete !== null" @update:open="onTaskDeleteOpenChange">
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{{ tApp('workbench.task.deleteTitle') }}</AlertDialogTitle>
                    <AlertDialogDescription>{{ taskDeleteDescription }}</AlertDialogDescription>
                </AlertDialogHeader>
                <Alert v-if="taskDeleteError" variant="error" role="alert">
                    {{ taskDeleteError }}
                </Alert>
                <AlertDialogFooter>
                    <AlertDialogCancel>{{ tApp('common.cancel') }}</AlertDialogCancel>
                    <Button
                        variant="destructive"
                        :disabled="deletingTask"
                        @click="confirmDeleteTask"
                    >
                        {{ deletingTask ? tApp('common.saving') : tApp('common.delete') }}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        <AlertDialog
            :open="pendingProjectDelete !== null"
            @update:open="onProjectDeleteOpenChange"
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        {{
                            tApp('workbench.project.deleteTitle', {
                                name: pendingProjectDelete?.name ?? ''
                            })
                        }}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {{
                            tApp('workbench.project.deleteBody', {
                                count: pendingProjectDelete
                                    ? (counts[pendingProjectDelete.id] ?? 0)
                                    : 0,
                                defaultListName
                            })
                        }}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <Alert v-if="projectDeleteError" variant="error" role="alert">
                    {{ projectDeleteError }}
                </Alert>
                <AlertDialogFooter>
                    <AlertDialogCancel>{{ tApp('common.cancel') }}</AlertDialogCancel>
                    <Button
                        variant="destructive"
                        :disabled="deletingProject"
                        @click="confirmDeleteProject"
                    >
                        {{ deletingProject ? tApp('common.saving') : tApp('common.delete') }}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </div>
</template>
