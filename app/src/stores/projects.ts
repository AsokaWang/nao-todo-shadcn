import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { ProjectViewObject } from '@nao-todo/domain-project/src/application/viewobjects/project'
import { getWorkspaceApi, INBOX_PROJECT_ID } from '@/lib/workspace-api'

export type ProjectStoreError = 'load' | 'create' | 'rename' | 'remove'

export const useProjectsStore = defineStore('projects', () => {
    const items = ref<ProjectViewObject[]>([])
    const loading = ref(false)
    const error = ref<ProjectStoreError | null>(null)
    /** null = 全部任务聚合视图 */
    const selectedId = ref<string | null>(null)

    const defaultProject = computed<ProjectViewObject | null>(() => {
        return (
            items.value.find((project) => project.id === INBOX_PROJECT_ID) ??
            items.value[0] ??
            null
        )
    })

    const selectedProject = computed<ProjectViewObject | null>(
        () => items.value.find((project) => project.id === selectedId.value) ?? null
    )

    const clearError = () => {
        error.value = null
    }

    const reset = () => {
        items.value = []
        selectedId.value = null
        loading.value = false
        error.value = null
    }

    const select = (id: string | null) => {
        selectedId.value = id
    }

    const ensureSelection = () => {
        if (selectedId.value === null) return
        if (!items.value.some((project) => project.id === selectedId.value)) {
            selectedId.value = defaultProject.value?.id ?? null
        }
    }

    const load = async (): Promise<boolean> => {
        loading.value = true
        error.value = null
        try {
            items.value = await getWorkspaceApi().listProjects()
            ensureSelection()
            return true
        } catch {
            error.value = 'load'
            return false
        } finally {
            loading.value = false
        }
    }

    const createProject = async (name: string): Promise<ProjectViewObject | null> => {
        error.value = null
        try {
            const created = await getWorkspaceApi().createProject({
                // P0 固定 icon='list'、description=''（T1 D11）
                name: name.trim(),
                icon: 'list',
                description: ''
            })
            items.value = [...items.value, created]
            return created
        } catch {
            error.value = 'create'
            return null
        }
    }

    const renameProject = async (id: string, name: string): Promise<boolean> => {
        error.value = null
        try {
            const updated = await getWorkspaceApi().updateProject(id, { name: name.trim() })
            items.value = items.value.map((project) => (project.id === id ? updated : project))
            return true
        } catch {
            error.value = 'rename'
            return false
        }
    }

    const removeProject = async (id: string): Promise<boolean> => {
        error.value = null
        try {
            await getWorkspaceApi().removeProject(id)
            items.value = items.value.filter((project) => project.id !== id)
            if (selectedId.value === id) selectedId.value = defaultProject.value?.id ?? null
            return true
        } catch {
            error.value = 'remove'
            return false
        }
    }

    return {
        items,
        loading,
        error,
        selectedId,
        selectedProject,
        defaultProject,
        clearError,
        reset,
        select,
        load,
        createProject,
        renameProject,
        removeProject
    }
})
