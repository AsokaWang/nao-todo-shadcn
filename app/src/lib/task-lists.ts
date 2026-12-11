import type { AppTextKey } from '@/locales/app-text'

export const TASK_LIST_KEYS = [
    'all',
    'today',
    'tomorrow',
    'week',
    'inbox',
    'overdue',
    'trash'
] as const

export type TaskListKey = (typeof TASK_LIST_KEYS)[number]

export const taskListLabelKey = (key: TaskListKey): AppTextKey => {
    return `tasks.list.${key}` as AppTextKey
}
