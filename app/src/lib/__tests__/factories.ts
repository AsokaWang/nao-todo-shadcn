import type { TaskViewObject } from '@nao-todo/domain-task/src/application/viewobjects/task'
import type { ProjectViewObject } from '@nao-todo/domain-project/src/application/viewobjects/project'

export const makeTask = (over: Partial<TaskViewObject> = {}): TaskViewObject => ({
    id: 'task-1',
    createdAt: '2026-12-11T10:00:00.000Z',
    updatedAt: '2026-12-11T10:00:00.000Z',
    deletedAt: null,
    parentTaskId: null,
    userId: 'user-1',
    name: '任务',
    description: '',
    state: 'todo',
    priority: 'low',
    startAt: null,
    endAt: null,
    projectId: 'inbox',
    tags: [],
    archivedAt: null,
    starMarkAt: null,
    givenUpAt: null,
    remindAt: null,
    remindRepeat: 'none',
    remindTime: null,
    remindWeekdays: [],
    checkItemCount: 0,
    commentCount: 0,
    subtaskCount: 0,
    sortId: 0,
    isDeleted: false,
    isArchived: false,
    isStarMarked: false,
    isGivenUp: false,
    ...over
})

export const makeProject = (over: Partial<ProjectViewObject> = {}): ProjectViewObject => ({
    id: 'inbox',
    createdAt: '2026-12-11T10:00:00.000Z',
    updatedAt: '2026-12-11T10:00:00.000Z',
    deletedAt: null,
    icon: 'list',
    name: '收集箱',
    description: null,
    archivedAt: null,
    deactivedAt: null,
    sortId: 0,
    taskCount: 0,
    isArchived: false,
    isDeleted: false,
    ...over
})
