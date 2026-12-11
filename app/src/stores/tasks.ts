import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { TaskViewObject } from '@nao-todo/domain-task/src/application/viewobjects/task'
import type { CreateTaskViewObject, UpdateTaskViewObject } from '@/lib/workspace-api'
import { getWorkspaceApi } from '@/lib/workspace-api'
import { sortTasksForDisplay } from '@/lib/task-display'

export type TaskStoreError = 'load' | 'create' | 'update' | 'remove'

export const useTasksStore = defineStore('tasks', () => {
    const items = ref<TaskViewObject[]>([])
    const loading = ref(false)
    const error = ref<TaskStoreError | null>(null)

    const loadingRef = computed(() => loading.value)
    const sortedTasks = computed(() =>
        sortTasksForDisplay(items.value.filter((task) => !task.isDeleted))
    )

    const clearError = () => {
        error.value = null
    }

    const reset = () => {
        items.value = []
        loading.value = false
        error.value = null
    }

    const load = async (): Promise<boolean> => {
        loading.value = true
        error.value = null
        try {
            items.value = await getWorkspaceApi().listTasks()
            return true
        } catch {
            error.value = 'load'
            return false
        } finally {
            loading.value = false
        }
    }

    const createTask = async (input: CreateTaskViewObject): Promise<TaskViewObject | null> => {
        error.value = null
        try {
            const created = await getWorkspaceApi().createTask(input)
            items.value = [created, ...items.value]
            return created
        } catch {
            error.value = 'create'
            return null
        }
    }

    const updateTask = async (
        id: string,
        patch: UpdateTaskViewObject
    ): Promise<TaskViewObject | null> => {
        error.value = null
        try {
            const updated = await getWorkspaceApi().updateTask(id, patch)
            items.value = items.value.map((task) => (task.id === id ? updated : task))
            return updated
        } catch {
            error.value = 'update'
            return null
        }
    }

    const toggleTask = async (task: TaskViewObject): Promise<boolean> => {
        const nextState = task.state === 'done' ? 'todo' : 'done'
        return (await updateTask(task.id, { state: nextState })) !== null
    }

    const removeTask = async (id: string): Promise<boolean> => {
        error.value = null
        try {
            await getWorkspaceApi().removeTask(id)
            items.value = items.value.filter((task) => task.id !== id)
            return true
        } catch {
            error.value = 'remove'
            return false
        }
    }

    return {
        items,
        loading,
        loadingRef,
        error,
        sortedTasks,
        clearError,
        reset,
        load,
        createTask,
        updateTask,
        toggleTask,
        removeTask
    }
})
