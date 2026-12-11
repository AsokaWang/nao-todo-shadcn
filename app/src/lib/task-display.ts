import dayjs from 'dayjs'
import { locale } from '@nao-todo/shared/locales'
import type { TaskViewObject } from '@nao-todo/domain-task/src/application/viewobjects/task'
import {
    DEFAULT_TASK_PRIORITY,
    TASK_PRIORITIES,
    type TaskPriority
} from '@nao-todo/domain-task/src/domain/constants'
import { tApp, type AppTextKey } from '@/locales/app-text'

/** 完成判定：仅 state === 'done'；in-progress 视为未完成（T3 v1.2 §6） */
export const isTaskDone = (task: Pick<TaskViewObject, 'state'>): boolean =>
    task.state === 'done'

export const toTaskPriority = (value: string | null | undefined): TaskPriority =>
    TASK_PRIORITIES.includes(value as TaskPriority)
        ? (value as TaskPriority)
        : DEFAULT_TASK_PRIORITY

/** 行内优先级圆点：low 不显示（T3 §6） */
export const priorityDotClass: Partial<Record<TaskPriority, string>> = {
    urgent: 'bg-p1',
    high: 'bg-p2',
    medium: 'bg-p3'
}

export const priorityLabelKey: Record<TaskPriority, AppTextKey> = {
    urgent: 'workbench.priority.urgent',
    high: 'workbench.priority.high',
    medium: 'workbench.priority.medium',
    low: 'workbench.priority.low'
}

/** 展示排序：done 置底，组内 createdAt 倒序（T1 v1.1 / T3 §7.5） */
export const sortTasksForDisplay = (tasks: TaskViewObject[]): TaskViewObject[] =>
    [...tasks].sort((a, b) => {
        const doneDiff = Number(isTaskDone(a)) - Number(isTaskDone(b))
        if (doneDiff !== 0) return doneDiff
        return b.createdAt.localeCompare(a.createdAt)
    })

/** DateChip 文案：今天 / 明天 / MM-DD（跨年 YYYY-MM-DD），T3 §7.6 */
export const formatTaskDate = (endAt: string | null): string => {
    if (!endAt) return ''
    const date = dayjs(endAt)
    if (!date.isValid()) return ''
    const today = dayjs()
    if (date.isSame(today, 'day')) return tApp('workbench.today')
    if (date.isSame(today.add(1, 'day'), 'day')) return tApp('workbench.tomorrow')
    const crossYear = date.year() !== today.year()
    if (locale.value === 'en-US') return date.format(crossYear ? 'MMM D, YYYY' : 'MMM D')
    return date.format(crossYear ? 'YYYY-MM-DD' : 'MM-DD')
}

/** 单日期 → endAt：本地 23:59:59.999 的 ISO 串（T1 v1.1 对齐口径） */
export const toTaskEndAt = (dateString: string | null): string | null => {
    if (!dateString) return null
    const date = dayjs(dateString)
    return date.isValid() ? date.endOf('day').toISOString() : null
}

/** endAt → input[type=date] 的 YYYY-MM-DD */
export const toDateInputValue = (endAt: string | null): string => {
    if (!endAt) return ''
    const date = dayjs(endAt)
    return date.isValid() ? date.format('YYYY-MM-DD') : ''
}

export const truncateText = (text: string, max = 40): string =>
    text.length > max ? `${text.slice(0, max)}…` : text
