import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import {
    createInMemoryWorkspaceApi,
    setWorkspaceApi
} from '@/lib/workspace-api'
import { useTasksStore } from '@/stores/tasks'

const input = (over: Record<string, unknown> = {}) => ({
    name: '任务',
    description: '',
    state: 'todo',
    priority: 'low',
    startAt: null,
    endAt: null,
    projectId: 'inbox',
    tags: [],
    remindAt: null,
    remindRepeat: 'none' as const,
    remindTime: null,
    remindWeekdays: [],
    ...over
})

describe('tasks store', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        setWorkspaceApi(createInMemoryWorkspaceApi({ latencyMs: 0 }))
    })

    it('loads, creates and toggles completion', async () => {
        const store = useTasksStore()
        expect(await store.load()).toBe(true)
        expect(store.items).toHaveLength(0)

        const created = await store.createTask(input({ name: '写周报' }))
        expect(created?.name).toBe('写周报')
        expect(store.sortedTasks).toHaveLength(1)

        expect(await store.toggleTask(store.items[0])).toBe(true)
        expect(store.items[0].state).toBe('done')
        expect(await store.toggleTask(store.items[0])).toBe(true)
        expect(store.items[0].state).toBe('todo')
    })

    it('removes tasks and clears errors on demand', async () => {
        const store = useTasksStore()
        const created = await store.createTask(input())
        expect(created).not.toBeNull()
        expect(await store.removeTask(created!.id)).toBe(true)
        expect(store.items).toHaveLength(0)
        expect(store.error).toBeNull()
    })

    it('maps load failures to a stable error code', async () => {
        const failing = {
            ...createInMemoryWorkspaceApi({ latencyMs: 0 }),
            listTasks: () => Promise.reject(new Error('boom'))
        }
        setWorkspaceApi(failing)
        const store = useTasksStore()
        expect(await store.load()).toBe(false)
        expect(store.error).toBe('load')
        store.clearError()
        expect(store.error).toBeNull()
    })
})
