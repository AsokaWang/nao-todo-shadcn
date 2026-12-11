import dayjs from 'dayjs'
import { nanoid } from 'nanoid'
import { t } from '@nao-todo/shared/locales'
import type {
    CreateTaskViewObject,
    TaskViewObject,
    UpdateTaskViewObject
} from '@nao-todo/domain-task/src/application/viewobjects/task'
import {
    DEFAULT_TASK_PRIORITY,
    DEFAULT_TASK_STATE,
    TASK_DESC_MAX_LENGTH,
    TASK_NAME_MAX_LENGTH,
    TASK_PRIORITIES,
    TASK_STATES,
    type TaskPriority,
    type TaskState
} from '@nao-todo/domain-task/src/domain/constants'
import type {
    CreateProjectViewObject,
    ProjectViewObject,
    UpdateProjectViewObject
} from '@nao-todo/domain-project/src/application/viewobjects/project'

/**
 * 默认清单本地哨兵。
 * 口径与 infrastructure/src/persistence-sync/sync-normalize.ts 的 INBOX_PROJECT_ID 一致；
 * T2 V1 实测确认前，默认清单以该哨兵兜底（T1 v1.1 V1）。
 */
export const INBOX_PROJECT_ID = 'inbox'

/** 清单名上限，与 domain-project CreateProjectValueObject.validate 的 64 保持一致 */
export const PROJECT_NAME_MAX_LENGTH = 64

export type WorkspaceApiErrorCode =
    | 'task-name-empty'
    | 'task-name-too-long'
    | 'task-desc-too-long'
    | 'task-state-invalid'
    | 'task-priority-invalid'
    | 'task-not-found'
    | 'project-name-empty'
    | 'project-name-too-long'
    | 'project-name-taken'
    | 'project-not-found'
    | 'project-inbox-immutable'
    | 'project-last'

export class WorkspaceApiError extends Error {
    constructor(public readonly code: WorkspaceApiErrorCode) {
        super(code)
        this.name = 'WorkspaceApiError'
    }
}

/**
 * P0 工作台动作集合（T2 契约冻结前的本地接口桩）。
 * 契约冻结后用 HTTP 实现替换 setWorkspaceApi，UI 与 stores 不需要改动。
 */
export interface WorkspaceApi {
    listProjects(): Promise<ProjectViewObject[]>
    createProject(input: CreateProjectViewObject): Promise<ProjectViewObject>
    updateProject(id: string, patch: UpdateProjectViewObject): Promise<ProjectViewObject>
    removeProject(id: string): Promise<void>
    listTasks(): Promise<TaskViewObject[]>
    createTask(input: CreateTaskViewObject): Promise<TaskViewObject>
    updateTask(id: string, patch: UpdateTaskViewObject): Promise<TaskViewObject>
    removeTask(id: string): Promise<void>
}

type InMemoryOptions = {
    latencyMs?: number
}

const nowIso = () => new Date().toISOString()

const assertTaskName = (name: string) => {
    if (!name.trim()) throw new WorkspaceApiError('task-name-empty')
    if (name.length > TASK_NAME_MAX_LENGTH) throw new WorkspaceApiError('task-name-too-long')
}

const assertTaskDescription = (description: string) => {
    if (description.length > TASK_DESC_MAX_LENGTH)
        throw new WorkspaceApiError('task-desc-too-long')
}

const assertProjectName = (name: string) => {
    if (!name.trim()) throw new WorkspaceApiError('project-name-empty')
    if (name.length > PROJECT_NAME_MAX_LENGTH)
        throw new WorkspaceApiError('project-name-too-long')
}

export const createInMemoryWorkspaceApi = (options: InMemoryOptions = {}): WorkspaceApi => {
    const latency = options.latencyMs ?? 120
    const wait = () =>
        latency > 0 ? new Promise<void>((resolve) => setTimeout(resolve, latency)) : Promise.resolve()

    const makeProject = (
        input: CreateProjectViewObject & { id?: string }
    ): ProjectViewObject => ({
        id: input.id ?? nanoid(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
        deletedAt: null,
        icon: input.icon || 'list',
        name: input.name,
        description: input.description ?? null,
        archivedAt: null,
        deactivedAt: null,
        sortId: 0,
        taskCount: 0,
        isArchived: false,
        isDeleted: false
    })

    const makeTask = (input: CreateTaskViewObject): TaskViewObject => ({
        id: nanoid(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
        deletedAt: null,
        parentTaskId: input.parentTaskId ?? null,
        userId: 'stub-user',
        name: input.name,
        description: input.description,
        state: input.state,
        priority: input.priority,
        startAt: input.startAt ?? null,
        endAt: input.endAt ?? null,
        projectId: input.projectId ?? INBOX_PROJECT_ID,
        tags: input.tags ?? [],
        archivedAt: null,
        starMarkAt: null,
        givenUpAt: null,
        remindAt: input.remindAt ?? null,
        remindRepeat: input.remindRepeat ?? 'none',
        remindTime: input.remindTime ?? null,
        remindWeekdays: input.remindWeekdays ?? [],
        checkItemCount: 0,
        commentCount: 0,
        subtaskCount: 0,
        sortId: 0,
        isDeleted: false,
        isArchived: false,
        isStarMarked: false,
        isGivenUp: false
    })

    let projects: ProjectViewObject[] = [
        makeProject({ id: INBOX_PROJECT_ID, name: t('builtin.inbox'), icon: 'inbox' })
    ]
    let tasks: TaskViewObject[] = []

    const activeProjects = () => projects.filter((project) => !project.isDeleted)
    const activeTasks = () => tasks.filter((task) => !task.isDeleted)

    const findTask = (id: string) => {
        const task = tasks.find((item) => item.id === id && !item.isDeleted)
        if (!task) throw new WorkspaceApiError('task-not-found')
        return task
    }

    const findProject = (id: string) => {
        const project = projects.find((item) => item.id === id && !item.isDeleted)
        if (!project) throw new WorkspaceApiError('project-not-found')
        return project
    }

    return {
        async listProjects() {
            await wait()
            return activeProjects().map((project) => ({
                ...project,
                taskCount: activeTasks().filter((task) => task.projectId === project.id).length
            }))
        },

        async createProject(input) {
            await wait()
            const name = input.name.trim()
            assertProjectName(name)
            if (activeProjects().some((project) => project.name === name))
                throw new WorkspaceApiError('project-name-taken')
            const created = makeProject({ ...input, name })
            projects = [...projects, created]
            return { ...created }
        },

        async updateProject(id, patch) {
            await wait()
            const project = findProject(id)
            if (id === INBOX_PROJECT_ID)
                throw new WorkspaceApiError('project-inbox-immutable')
            const name = patch.name?.trim()
            if (name !== undefined) {
                assertProjectName(name)
                if (
                    activeProjects().some(
                        (item) => item.id !== id && item.name === name
                    )
                )
                    throw new WorkspaceApiError('project-name-taken')
            }
            Object.assign(project, patch, name !== undefined ? { name } : {}, {
                updatedAt: nowIso()
            })
            return { ...project }
        },

        async removeProject(id) {
            await wait()
            findProject(id)
            if (id === INBOX_PROJECT_ID)
                throw new WorkspaceApiError('project-inbox-immutable')
            if (activeProjects().length <= 1) throw new WorkspaceApiError('project-last')
            const project = projects.find((item) => item.id === id)
            if (project) {
                project.isDeleted = true
                project.deletedAt = nowIso()
                project.updatedAt = nowIso()
            }
            // V2 待 T2 实测；T1 D1 默认口径：任务迁移至默认清单
            for (const task of tasks) {
                if (task.projectId === id && !task.isDeleted) {
                    task.projectId = INBOX_PROJECT_ID
                    task.updatedAt = nowIso()
                }
            }
        },

        async listTasks() {
            await wait()
            return activeTasks().map((task) => ({ ...task }))
        },

        async createTask(input) {
            await wait()
            const name = input.name.trim()
            assertTaskName(name)
            assertTaskDescription(input.description)
            if (!TASK_STATES.includes(input.state as TaskState))
                throw new WorkspaceApiError('task-state-invalid')
            if (!TASK_PRIORITIES.includes(input.priority as TaskPriority))
                throw new WorkspaceApiError('task-priority-invalid')
            const projectId = input.projectId ?? INBOX_PROJECT_ID
            findProject(projectId)
            const created = makeTask({ ...input, name, projectId })
            tasks = [created, ...tasks]
            return { ...created }
        },

        async updateTask(id, patch) {
            await wait()
            const task = findTask(id)
            if (patch.name !== undefined) {
                const name = patch.name.trim()
                assertTaskName(name)
                patch = { ...patch, name }
            }
            if (patch.description !== undefined) assertTaskDescription(patch.description)
            if (patch.state !== undefined && !TASK_STATES.includes(patch.state as TaskState))
                throw new WorkspaceApiError('task-state-invalid')
            if (
                patch.priority !== undefined &&
                !TASK_PRIORITIES.includes(patch.priority as TaskPriority)
            )
                throw new WorkspaceApiError('task-priority-invalid')
            if (patch.projectId !== undefined && patch.projectId !== null)
                findProject(patch.projectId)
            Object.assign(task, patch, { updatedAt: nowIso() })
            return { ...task }
        },

        async removeTask(id) {
            await wait()
            const task = findTask(id)
            task.isDeleted = true
            task.deletedAt = nowIso()
            task.updatedAt = nowIso()
        }
    }
}

let workspaceApi: WorkspaceApi = createInMemoryWorkspaceApi()

export const getWorkspaceApi = (): WorkspaceApi => workspaceApi

/** 契约冻结后用 HTTP 实现替换；测试可注入失败桩 */
export const setWorkspaceApi = (api: WorkspaceApi) => {
    workspaceApi = api
}

export const resetWorkspaceApi = () => {
    workspaceApi = createInMemoryWorkspaceApi()
}

export type { CreateProjectViewObject, ProjectViewObject, UpdateProjectViewObject }
export type { CreateTaskViewObject, TaskViewObject, UpdateTaskViewObject }
export { DEFAULT_TASK_PRIORITY, DEFAULT_TASK_STATE, TASK_PRIORITIES, TASK_STATES }
export type { TaskPriority, TaskState }
export { TASK_DESC_MAX_LENGTH, TASK_NAME_MAX_LENGTH }
