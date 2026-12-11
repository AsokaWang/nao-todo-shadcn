import { locale } from '@nao-todo/shared/locales'

const messages = {
    'auth.signUp.inviteCode': { zh: '邀请码', en: 'Invite code' },
    'auth.signUp.inviteCodePlaceholder': {
        zh: '请输入管理员提供的邀请码',
        en: 'Enter the invite code from your admin'
    },
    'auth.signUp.inviteCodeRequired': {
        zh: '请输入邀请码',
        en: 'Please enter the invite code'
    },
    'auth.signUp.inviteCodeInvalid': {
        zh: '邀请码无效或已失效',
        en: 'Invite code is invalid or expired'
    },
    'auth.signUp.registerFailed': {
        zh: '注册失败，请稍后重试',
        en: 'Registration failed. Please try again later.'
    },
    'auth.signUp.emailTaken': {
        zh: '该邮箱已被注册',
        en: 'This email is already registered'
    },
    'auth.signUp.passwordInvalid': {
        zh: '密码格式有误，需要 8 至 24 位且包含字母与数字',
        en: 'Password must be 8–24 characters and include letters and digits'
    },
    'auth.signUp.networkFailed': {
        zh: '网络异常，请稍后重试',
        en: 'Network error. Please try again later.'
    },
    'auth.signUp.passwordMismatch': {
        zh: '两次输入的密码不一致',
        en: 'Passwords do not match'
    },
    'auth.signUp.registered': {
        zh: '注册成功，请登录',
        en: 'Account created. Please sign in.'
    },
    'auth.signUp.nicknamePlaceholder': { zh: '昵称', en: 'Nickname' },
    'auth.checkIn.missingCredential': {
        zh: '未找到登录凭据，请重新登录',
        en: 'No credential found. Please sign in again.'
    },
    'auth.checkIn.failed': {
        zh: '登录状态验证失败',
        en: 'Session verification failed'
    },
    'auth.checkIn.backToSignIn': { zh: '返回登录', en: 'Back to sign in' },
    'auth.brand.tagline': {
        zh: '一个简洁的待办任务管理平台',
        en: 'A simple todo task manager'
    },
    'auth.signOut': { zh: '退出登录', en: 'Sign out' },

    // 工作台导航
    'workbench.nav.allTasks': { zh: '全部任务', en: 'All tasks' },
    'workbench.nav.lists': { zh: '清单', en: 'Lists' },
    'workbench.nav.openMenu': { zh: '打开菜单', en: 'Open menu' },
    'workbench.nav.menu': { zh: '导航', en: 'Navigation' },
    'workbench.user.account': { zh: '账户', en: 'Account' },

    // 清单
    'workbench.project.new': { zh: '新建清单', en: 'New list' },
    'workbench.project.rename': { zh: '重命名清单', en: 'Rename list' },
    'workbench.project.namePlaceholder': { zh: '清单名称', en: 'List name' },
    'workbench.project.empty': { zh: '还没有清单', en: 'No lists yet' },
    'workbench.project.nameRequired': { zh: '请输入清单名称', en: 'Enter a list name' },
    'workbench.project.nameTooLong': {
        zh: '清单名称最多 64 个字符',
        en: 'List name must be 64 characters or fewer'
    },
    'workbench.project.deleteTitle': { zh: '删除清单「{name}」？', en: 'Delete list "{name}"?' },
    'workbench.project.deleteBody': {
        zh: '其中 {count} 个任务将移至{defaultListName}',
        en: '{count} tasks will be moved to {defaultListName}'
    },
    'workbench.project.saveFailed': {
        zh: '保存清单失败，请重试',
        en: 'Failed to save the list. Please try again.'
    },
    'workbench.project.deleteFailed': {
        zh: '删除清单失败，请重试',
        en: 'Failed to delete the list. Please try again.'
    },

    // 任务
    'workbench.task.new': { zh: '新建任务', en: 'New task' },
    'workbench.task.editTitle': { zh: '编辑任务', en: 'Edit task' },
    'workbench.task.count': { zh: '共 {count} 个任务', en: '{count} tasks' },
    'workbench.task.emptyList': {
        zh: '{name}还没有任务，去创建',
        en: '{name} is empty. Create a task.'
    },
    'workbench.task.emptyAll': {
        zh: '暂无任务，点击新建开始',
        en: 'No tasks yet. Create one to get started.'
    },
    'workbench.task.emptyNoList': {
        zh: '先新建一个清单，再添加任务',
        en: 'Create a list first, then add tasks'
    },
    'workbench.task.completeAria': { zh: '完成任务：{name}', en: 'Complete task: {name}' },
    'workbench.task.uncompleteAria': {
        zh: '取消完成：{name}',
        en: 'Mark as not done: {name}'
    },
    'workbench.task.moreAria': { zh: '更多操作：{name}', en: 'More actions for {name}' },
    'workbench.task.deleteTitle': { zh: '删除任务？', en: 'Delete task?' },
    'workbench.task.deleteBody': {
        zh: '「{name}」将被删除，此操作不可撤销。',
        en: '"{name}" will be permanently deleted.'
    },
    'workbench.task.deleteFailed': {
        zh: '删除失败，请重试',
        en: 'Delete failed. Please try again.'
    },
    'workbench.task.saveFailed': {
        zh: '保存失败，请重试',
        en: 'Save failed. Please try again.'
    },
    'workbench.task.loadFailedBody': {
        zh: '任务加载失败，请检查网络后重试',
        en: 'Failed to load tasks. Check your network and try again.'
    },
    'workbench.task.edit': { zh: '编辑', en: 'Edit' },
    'workbench.task.delete': { zh: '删除', en: 'Delete' },
    'workbench.limit.notice': {
        zh: '仅显示最近 100 条',
        en: 'Showing the latest 100 tasks only'
    },

    // 详情
    'workbench.detail.empty': {
        zh: '选择一个任务查看详情',
        en: 'Select a task to see details'
    },
    'workbench.detail.title': { zh: '标题', en: 'Title' },
    'workbench.detail.panelAria': { zh: '任务详情', en: 'Task details' },
    'workbench.detail.close': { zh: '关闭详情', en: 'Close details' },
    'workbench.detail.titlePlaceholder': { zh: '任务标题', en: 'Task title' },
    'workbench.detail.titleTooLong': {
        zh: '标题最多 128 个字符',
        en: 'Title must be 128 characters or fewer'
    },
    'workbench.detail.notes': { zh: '备注', en: 'Notes' },
    'workbench.detail.notesPlaceholder': { zh: '添加备注…', en: 'Add notes…' },
    'workbench.detail.project': { zh: '清单', en: 'List' },
    'workbench.detail.priority': { zh: '优先级', en: 'Priority' },
    'workbench.detail.date': { zh: '日期', en: 'Date' },
    'workbench.detail.dateSet': { zh: '设置日期', en: 'Set date' },
    'workbench.detail.dateClear': { zh: '清除日期', en: 'Clear date' },
    'workbench.detail.delete': { zh: '删除', en: 'Delete' },
    'workbench.detail.noNotes': { zh: '暂无备注', en: 'No notes' },
    'workbench.field.titleRequired': { zh: '请输入任务标题', en: 'Title is required' },

    // 优先级
    'workbench.priority.low': { zh: '低', en: 'Low' },
    'workbench.priority.medium': { zh: '中', en: 'Medium' },
    'workbench.priority.high': { zh: '高', en: 'High' },
    'workbench.priority.urgent': { zh: '紧急', en: 'Urgent' },

    'workbench.today': { zh: '今天', en: 'Today' },
    'workbench.tomorrow': { zh: '明天', en: 'Tomorrow' },

    // 通用
    'common.retry': { zh: '重试', en: 'Retry' },
    'common.cancel': { zh: '取消', en: 'Cancel' },
    'common.delete': { zh: '删除', en: 'Delete' },
    'common.save': { zh: '保存', en: 'Save' },
    'common.saving': { zh: '保存中…', en: 'Saving…' },
    'common.loading': { zh: '加载中…', en: 'Loading…' },
    'common.loadFailed': { zh: '加载失败', en: 'Failed to load' },
    'common.close': { zh: '关闭', en: 'Close' }
} as const

export type AppTextKey = keyof typeof messages

export const tApp = (
    key: AppTextKey,
    params?: Record<string, string | number>
): string => {
    const entry = messages[key]
    let text: string = locale.value === 'en-US' ? entry.en : entry.zh
    if (params) {
        for (const [name, value] of Object.entries(params)) {
            text = text.split(`{${name}}`).join(String(value))
        }
    }
    return text
}
