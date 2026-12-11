<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ProjectViewObject } from '@nao-todo/domain-project/src/application/viewobjects/project'
import type { TaskViewObject } from '@nao-todo/domain-task/src/application/viewobjects/task'
import { X } from 'lucide-vue-next'
import {
    DEFAULT_TASK_PRIORITY,
    DEFAULT_TASK_STATE,
    TASK_DESC_MAX_LENGTH,
    TASK_NAME_MAX_LENGTH,
    TASK_PRIORITIES,
    type TaskPriority,
    type TaskState
} from '@nao-todo/domain-task/src/domain/constants'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog'
import { priorityLabelKey, toDateInputValue, toTaskPriority } from '@/lib/task-display'
import type { TaskEditorPayload } from '@/lib/workbench-types'
import { nativeSelectClass } from '@/lib/ui-classes'
import { INBOX_PROJECT_ID } from '@/lib/workspace-api'
import { tApp } from '@/locales/app-text'

const props = defineProps<{
    open: boolean
    task: TaskViewObject | null
    projects: ProjectViewObject[]
    defaultProjectId: string | null
    saving: boolean
    errorMessage: string | null
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
    submit: [payload: TaskEditorPayload]
}>()

const openModel = computed({
    get: () => props.open,
    set: (value: boolean) => emit('update:open', value)
})

const name = ref('')
const description = ref('')
const projectId = ref<string>(INBOX_PROJECT_ID)
const priority = ref<TaskPriority>(DEFAULT_TASK_PRIORITY)
const dueDate = ref('')
const state = ref<TaskState>(DEFAULT_TASK_STATE)
const nameError = ref<string | null>(null)

const resetForm = () => {
    const task = props.task
    name.value = task?.name ?? ''
    description.value = task?.description ?? ''
    const candidate = task?.projectId ?? props.defaultProjectId ?? INBOX_PROJECT_ID
    projectId.value = props.projects.some((project) => project.id === candidate)
        ? candidate
        : (props.projects[0]?.id ?? INBOX_PROJECT_ID)
    priority.value = toTaskPriority(task?.priority)
    dueDate.value = toDateInputValue(task?.endAt ?? null)
    state.value = (task?.state as TaskState) ?? DEFAULT_TASK_STATE
    nameError.value = null
}

watch(
    () => props.open,
    (open) => {
        if (open) resetForm()
    }
)

const submit = () => {
    const trimmed = name.value.trim()
    if (!trimmed) {
        nameError.value = tApp('workbench.field.titleRequired')
        return
    }
    if (trimmed.length > TASK_NAME_MAX_LENGTH) {
        nameError.value = tApp('workbench.detail.titleTooLong')
        return
    }
    nameError.value = null
    emit('submit', {
        name: trimmed,
        description: description.value,
        projectId: projectId.value,
        priority: priority.value,
        dueDate: dueDate.value,
        state: state.value
    })
}
</script>

<template>
    <Dialog v-model:open="openModel">
        <DialogContent class="max-w-lg">
            <DialogHeader>
                <DialogTitle>
                    {{
                        props.task
                            ? tApp('workbench.task.editTitle')
                            : tApp('workbench.task.new')
                    }}
                </DialogTitle>
            </DialogHeader>

            <Alert v-if="props.errorMessage" variant="error" role="alert">
                {{ props.errorMessage }}
            </Alert>

            <form class="grid gap-4" @submit.prevent="submit">
                <div class="grid gap-1.5">
                    <Label for="task-name">{{ tApp('workbench.detail.title') }}</Label>
                    <Input
                        id="task-name"
                        v-model="name"
                        :maxlength="TASK_NAME_MAX_LENGTH"
                        :placeholder="tApp('workbench.detail.titlePlaceholder')"
                        :aria-invalid="nameError ? true : undefined"
                        autofocus
                    />
                    <p v-if="nameError" class="text-xs text-destructive">{{ nameError }}</p>
                </div>

                <div class="grid gap-1.5">
                    <Label for="task-description">{{ tApp('workbench.detail.notes') }}</Label>
                    <Textarea
                        id="task-description"
                        v-model="description"
                        :maxlength="TASK_DESC_MAX_LENGTH"
                        :placeholder="tApp('workbench.detail.notesPlaceholder')"
                    />
                    <p class="text-right text-xs text-muted-foreground">
                        {{ description.length }}/{{ TASK_DESC_MAX_LENGTH }}
                    </p>
                </div>

                <div class="grid gap-4 sm:grid-cols-2">
                    <div class="grid gap-1.5">
                        <Label for="task-project">{{ tApp('workbench.detail.project') }}</Label>
                        <select id="task-project" v-model="projectId" :class="nativeSelectClass">
                            <option
                                v-for="project in props.projects"
                                :key="project.id"
                                :value="project.id"
                            >
                                {{ project.name }}
                            </option>
                        </select>
                    </div>
                    <div class="grid gap-1.5">
                        <Label for="task-priority">{{ tApp('workbench.detail.priority') }}</Label>
                        <select id="task-priority" v-model="priority" :class="nativeSelectClass">
                            <option v-for="value in TASK_PRIORITIES" :key="value" :value="value">
                                {{ tApp(priorityLabelKey[value]) }}
                            </option>
                        </select>
                    </div>
                </div>

                <div class="grid gap-1.5">
                    <Label for="task-date">{{ tApp('workbench.detail.date') }}</Label>
                    <div class="flex items-center gap-2">
                        <Input id="task-date" v-model="dueDate" type="date" class="flex-1" />
                        <Button
                            v-if="dueDate"
                            type="button"
                            variant="ghost"
                            size="icon"
                            :aria-label="tApp('workbench.detail.dateClear')"
                            @click="dueDate = ''"
                        >
                            <X class="size-4" />
                        </Button>
                    </div>
                </div>

                <DialogFooter class="mt-1">
                    <Button type="button" variant="outline" @click="openModel = false">
                        {{ tApp('common.cancel') }}
                    </Button>
                    <Button type="submit" :disabled="props.saving">
                        {{ props.saving ? tApp('common.saving') : tApp('common.save') }}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
</template>
