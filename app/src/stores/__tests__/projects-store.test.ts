import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import {
    createInMemoryWorkspaceApi,
    INBOX_PROJECT_ID,
    setWorkspaceApi
} from '@/lib/workspace-api'
import { useProjectsStore } from '@/stores/projects'

describe('projects store', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        setWorkspaceApi(createInMemoryWorkspaceApi({ latencyMs: 0 }))
    })

    it('loads the default list, creates and selects a new list', async () => {
        const store = useProjectsStore()
        expect(await store.load()).toBe(true)
        expect(store.items).toHaveLength(1)
        expect(store.defaultProject?.id).toBe(INBOX_PROJECT_ID)

        const created = await store.createProject('工作')
        expect(created?.name).toBe('工作')
        expect(store.items).toHaveLength(2)
        store.select(created!.id)
        expect(store.selectedProject?.id).toBe(created!.id)
    })

    it('renames a list and falls back to the default list after removal', async () => {
        const store = useProjectsStore()
        await store.load()
        const created = await store.createProject('工作')
        expect(await store.renameProject(created!.id, '工作事项')).toBe(true)
        expect(store.items.find((item) => item.id === created!.id)?.name).toBe('工作事项')

        store.select(created!.id)
        expect(await store.removeProject(created!.id)).toBe(true)
        expect(store.selectedId).toBe(INBOX_PROJECT_ID)
    })

    it('refuses to remove the default list and maps the error code', async () => {
        const store = useProjectsStore()
        await store.load()
        expect(await store.removeProject(INBOX_PROJECT_ID)).toBe(false)
        expect(store.error).toBe('remove')
    })

    it('keeps selection when the selected list still exists after reload', async () => {
        const store = useProjectsStore()
        await store.load()
        const created = await store.createProject('生活')
        store.select(created!.id)
        await store.load()
        expect(store.selectedId).toBe(created!.id)
    })
})
