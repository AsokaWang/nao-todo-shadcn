import { describe, expect, it } from 'vitest'
import {
    createInMemoryWorkspaceApi,
    INBOX_PROJECT_ID,
    WorkspaceApiError
} from '@/lib/workspace-api'

const makeApi = () => createInMemoryWorkspaceApi({ latencyMs: 0 })

const createTaskInput = (over: Record<string, unknown> = {}) => ({
    name: '写周报',
    description: '',
    state: 'todo',
    priority: 'low',
    startAt: null,
    endAt: null,
    projectId: INBOX_PROJECT_ID,
    tags: [],
    remindAt: null,
    remindRepeat: 'none' as const,
    remindTime: null,
    remindWeekdays: [],
    ...over
})

describe('in-memory workspace api (T2 stub)', () => {
    it('seeds the default inbox and fills domain read fields', async () => {
        const api = makeApi()
        const projects = await api.listProjects()
        expect(projects).toHaveLength(1)
        expect(projects[0].id).toBe(INBOX_PROJECT_ID)

        const created = await api.createTask(createTaskInput())
        expect(created.name).toBe('写周报')
        expect(created.state).toBe('todo')
        expect(created.isDeleted).toBe(false)
        expect(created.checkItemCount).toBe(0)

        const [project] = await api.listProjects()
        expect(project.taskCount).toBe(1)
    })

    it('validates task name and description against domain limits', async () => {
        const api = makeApi()
        await expect(api.createTask(createTaskInput({ name: '   ' }))).rejects.toMatchObject({
            code: 'task-name-empty'
        })
        await expect(
            api.createTask(createTaskInput({ name: 'x'.repeat(129) }))
        ).rejects.toMatchObject({ code: 'task-name-too-long' })
        await expect(
            api.createTask(createTaskInput({ description: 'x'.repeat(257) }))
        ).rejects.toMatchObject({ code: 'task-desc-too-long' })
    })

    it('rejects duplicate project names and protects the inbox', async () => {
        const api = makeApi()
        await api.createProject({ name: '工作', icon: 'list', description: '' })
        await expect(
            api.createProject({ name: '工作', icon: 'list', description: '' })
        ).rejects.toMatchObject({ code: 'project-name-taken' })
        await expect(api.removeProject(INBOX_PROJECT_ID)).rejects.toBeInstanceOf(
            WorkspaceApiError
        )
        await expect(api.removeProject(INBOX_PROJECT_ID)).rejects.toMatchObject({
            code: 'project-inbox-immutable'
        })
    })

    it('moves tasks to the inbox when a project is removed', async () => {
        const api = makeApi()
        const project = await api.createProject({ name: '工作', icon: 'list', description: '' })
        const task = await api.createTask(createTaskInput({ projectId: project.id }))
        await api.removeProject(project.id)
        const tasks = await api.listTasks()
        expect(tasks.find((item) => item.id === task.id)?.projectId).toBe(INBOX_PROJECT_ID)
    })

    it('soft-deletes tasks and supports partial updates', async () => {
        const api = makeApi()
        const task = await api.createTask(createTaskInput())
        const updated = await api.updateTask(task.id, { state: 'done', priority: 'high' })
        expect(updated.state).toBe('done')
        expect(updated.priority).toBe('high')
        await api.removeTask(task.id)
        expect(await api.listTasks()).toHaveLength(0)
        await expect(api.updateTask(task.id, { name: 'x' })).rejects.toMatchObject({
            code: 'task-not-found'
        })
    })
})
