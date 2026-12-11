import type {
    TaskPriority,
    TaskState
} from '@nao-todo/domain-task/src/domain/constants'

/** 列表空态：具体清单 / 全部任务 / 零清单 */
export type EmptyKind = 'list' | 'all' | 'no-list'

/** 任务编辑对话框提交载荷（日期为 input[type=date] 的 YYYY-MM-DD） */
export type TaskEditorPayload = {
    name: string
    description: string
    projectId: string
    priority: TaskPriority
    dueDate: string
    state: TaskState
}
