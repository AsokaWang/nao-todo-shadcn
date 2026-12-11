import { locale } from '@nao-todo/shared/locales'

export const appMessages = {
    'auth.signUp.inviteCode': { zh: '邀请码', en: 'Invite code' },
    'auth.signUp.inviteCodePlaceholder': {
        zh: '请输入管理员提供的邀请码',
        en: 'Enter the invite code from your admin'
    },
    'auth.signUp.inviteCodeRequired': { zh: '请输入邀请码', en: 'Please enter the invite code' },
    'auth.signUp.inviteCodeInvalid': {
        zh: '邀请码无效或已失效',
        en: 'Invite code is invalid or expired'
    },
    'auth.signUp.registerFailed': {
        zh: '注册失败，请稍后重试',
        en: 'Registration failed. Please try again later.'
    },
    'auth.signUp.emailTaken': { zh: '该邮箱已被注册', en: 'This email is already registered' },
    'auth.signUp.passwordInvalid': {
        zh: '8–24 个 Unicode 字符，至少包含字母和数字，不含空白；UTF-8 编码最多 72 字节',
        en: '8–24 Unicode characters, at least one letter and one digit, no whitespace; at most 72 bytes in UTF-8'
    },
    'auth.passwordRuleHint': {
        zh: '8–24 个 Unicode 字符，至少包含字母和数字，不含空白；UTF-8 编码最多 72 字节',
        en: '8–24 Unicode characters, at least one letter and one digit, no whitespace; at most 72 bytes in UTF-8'
    },
    'auth.signUp.networkFailed': {
        zh: '网络异常，请稍后重试',
        en: 'Network error. Please try again later.'
    },
    'auth.networkFailed': {
        zh: '网络异常，请稍后重试',
        en: 'Network error. Please try again later.'
    },
    'auth.signUp.passwordMismatch': { zh: '两次输入的密码不一致', en: 'Passwords do not match' },
    'auth.signUp.registered': { zh: '注册成功，请登录', en: 'Account created. Please sign in.' },
    'auth.signUp.nicknamePlaceholder': { zh: '昵称', en: 'Nickname' },
    'auth.checkIn.missingCredential': {
        zh: '未找到登录凭据，请重新登录',
        en: 'No credential found. Please sign in again.'
    },
    'auth.checkIn.failed': { zh: '登录状态验证失败', en: 'Session verification failed' },
    'auth.checkIn.backToSignIn': { zh: '返回登录', en: 'Back to sign in' },
    'auth.brand.tagline': {
        zh: '一个简洁的待办任务管理平台',
        en: 'A simple todo task manager'
    },
    'auth.signOut': { zh: '退出登录', en: 'Sign out' },

    'tasks.title': { zh: '所有任务', en: 'All tasks' },
    'tasks.trash': { zh: '垃圾桶', en: 'Trash' },
    'tasks.section.lists': { zh: '清单', en: 'Lists' },
    'tasks.list.all': { zh: '所有任务', en: 'All tasks' },
    'tasks.list.today': { zh: '今天', en: 'Today' },
    'tasks.list.tomorrow': { zh: '明日', en: 'Tomorrow' },
    'tasks.list.week': { zh: '本周', en: 'This week' },
    'tasks.list.inbox': { zh: '收集箱', en: 'Inbox' },
    'tasks.list.overdue': { zh: '已过期', en: 'Overdue' },
    'tasks.list.trash': { zh: '垃圾桶', en: 'Trash' },
    'tasks.count': { zh: '{n} 条 · 本地优先，后台同步', en: '{n} items · local-first, syncing in background' },
    'tasks.back': { zh: '返回任务', en: 'Back to tasks' },
    'tasks.addPlaceholder': { zh: '添加任务，回车确认', en: 'Add a task, press Enter' },
    'tasks.add': { zh: '添加', en: 'Add' },
    'tasks.retry': { zh: '重试', en: 'Retry' },
    'tasks.empty.trash': { zh: '垃圾桶是空的', en: 'Trash is empty' },
    'tasks.empty.active': { zh: '还没有任务', en: 'No tasks yet' },
    'tasks.addFirst': { zh: '添加第一条', en: 'Add the first task' },
    'tasks.nameRequired': { zh: '任务名称不能为空', en: 'Task name is required' },
    'tasks.signOutConfirm.title': { zh: '退出登录', en: 'Sign out' },
    'tasks.signOutConfirm.message': {
        zh: '登出会清除本地数据，未同步的改动可能丢失。',
        en: 'Signing out clears local data; unsynced changes may be lost.'
    },
    'tasks.signOutConfirm.confirm': { zh: '退出登录', en: 'Sign out' },
    'tasks.signOutConfirm.cancel': { zh: '取消', en: 'Cancel' },
    'tasks.priority': { zh: '优先级', en: 'Priority' },
    'tasks.priority.urgent': { zh: '紧急', en: 'Urgent' },
    'tasks.priority.high': { zh: '高', en: 'High' },
    'tasks.priority.medium': { zh: '中', en: 'Medium' },
    'tasks.priority.low': { zh: '低', en: 'Low' },
    'tasks.priorityTitle': { zh: '优先级：{label}', en: 'Priority: {label}' },
    'tasks.complete': { zh: '完成 {name}', en: 'Complete {name}' },
    'tasks.uncomplete': { zh: '取消完成 {name}', en: 'Mark {name} as not done' },
    'tasks.edit': { zh: '编辑 {name}', en: 'Edit {name}' },
    'tasks.delete': { zh: '删除 {name}', en: 'Delete {name}' },
    'tasks.restoreNamed': { zh: '恢复 {name}', en: 'Restore {name}' },
    'tasks.restore': { zh: '恢复', en: 'Restore' },
    'tasks.editor.title': { zh: '标题', en: 'Title' },
    'tasks.editor.start': { zh: '开始时间', en: 'Start time' },
    'tasks.editor.end': { zh: '结束时间', en: 'End time' },
    'tasks.cancel': { zh: '取消', en: 'Cancel' },
    'tasks.save': { zh: '保存', en: 'Save' },

    'sync.status': { zh: '同步状态', en: 'Sync status' },
    'sync.syncing': { zh: '同步中', en: 'Syncing' },
    'sync.failedN': { zh: '同步失败 {n}', en: 'Sync failed {n}' },
    'sync.pendingN': { zh: '待推送 {n}', en: 'Pending {n}' },
    'sync.synced': { zh: '已同步', en: 'Synced' },
    'sync.unsynced': { zh: '未同步', en: 'Not synced' },
    'sync.never': { zh: '尚未同步', en: 'Never synced' },
    'sync.lastSync': { zh: '上次同步：{time}', en: 'Last sync: {time}' },
    'sync.syncNow': { zh: '立即同步', en: 'Sync now' },
    'sync.pendingLine': { zh: '待推送 {n} 条', en: '{n} pending' },
    'sync.failedLine': {
        zh: '失败 {n} 条，可点「立即同步」重试',
        en: '{n} failed; use “Sync now” to retry'
    },
    'sync.conflictLine': { zh: '冲突 {n} 条，点此处理', en: '{n} conflicts, click to resolve' },
    'sync.mirrorIncomplete': {
        zh: '本地数据未完整，部分任务可能缺失；可点「立即同步」重试。',
        en: 'Local data is incomplete; some tasks may be missing. Try “Sync now”.'
    },
    'sync.failedShort': { zh: '同步失败', en: 'Sync failed' },

    'conflict.title': { zh: '同步冲突', en: 'Sync conflicts' },
    'conflict.intro': {
        zh: '每条冲突整体二选一；选择只影响这一条，不会静默覆盖。',
        en: 'Choose one side per record; this affects only this record and never overwrites silently.'
    },
    'conflict.close': { zh: '关闭', en: 'Close' },
    'conflict.loadFailed': { zh: '加载冲突失败', en: 'Failed to load conflicts' },
    'conflict.keepLocalFailed': { zh: '保留失败，请稍后重试', en: 'Failed to keep yours. Try again.' },
    'conflict.keepServerFailed': {
        zh: '采用云端失败，请稍后重试',
        en: 'Failed to use cloud version. Try again.'
    },
    'conflict.autoResolved': {
        zh: '该冲突已在本地更新中解决，已从列表移除',
        en: 'This conflict was already resolved by your local update and has been removed.'
    },
    'conflict.table.tasks': { zh: '任务', en: 'Task' },
    'conflict.table.projects': { zh: '清单', en: 'List' },
    'conflict.table.tags': { zh: '标签', en: 'Tag' },
    'conflict.table.taskEvents': { zh: '检查项', en: 'Check item' },
    'conflict.table.taskComments': { zh: '评论', en: 'Comment' },
    'conflict.table.pomodoroRecords': { zh: '番茄记录', en: 'Focus record' },
    'conflict.fields': { zh: '差异字段：{fields}', en: 'Changed fields: {fields}' },
    'conflict.keepServer': { zh: '采用云端', en: 'Use cloud' },
    'conflict.keepLocal': { zh: '保留我的', en: 'Keep mine' },
    'conflict.later': { zh: '稍后处理', en: 'Later' },

    'settings.title': { zh: '设置', en: 'Settings' },
    'settings.appearance': { zh: '外观', en: 'Appearance' },
    'settings.theme.light': { zh: '亮色', en: 'Light' },
    'settings.theme.dark': { zh: '暗色', en: 'Dark' },
    'settings.theme.system': { zh: '跟随系统', en: 'System' },
    'settings.language': { zh: '语言', en: 'Language' },
    'settings.language.zh': { zh: '简体中文', en: 'Chinese' },
    'settings.language.en': { zh: 'English', en: 'English' },
    'settings.account': { zh: '账户', en: 'Account' },
    'settings.accountHint': {
        zh: '邮箱与昵称当前只读；昵称编辑属 P1。',
        en: 'Email and nickname are read-only. Nickname editing is planned for P1.'
    },
    'settings.loading': { zh: '加载中…', en: 'Loading…' },
    'settings.profileFailed': { zh: '账户信息加载失败', en: 'Failed to load account info' },
    'settings.sessionExpired': { zh: '登录已过期，请重新登录', en: 'Session expired. Please sign in again.' },
    'settings.email': { zh: '邮箱', en: 'Email' },
    'settings.nickname': { zh: '昵称', en: 'Nickname' },
    'settings.changePassword': { zh: '修改密码', en: 'Change password' },
    'settings.oldPassword': { zh: '当前密码', en: 'Current password' },
    'settings.newPassword': { zh: '新密码', en: 'New password' },
    'settings.confirmPassword': { zh: '确认新密码', en: 'Confirm new password' },
    'settings.updatePassword': { zh: '更新密码', en: 'Update password' },
    'settings.passwordMismatch': { zh: '两次输入的新密码不一致', en: 'New passwords do not match' },
    'settings.passwordSuccess': {
        zh: '密码已更新，当前设备保持登录',
        en: 'Password updated. This device stays signed in.'
    },
    'settings.passwordWrong': { zh: '当前密码不正确', en: 'Current password is incorrect' },
    'settings.passwordFailed': { zh: '修改失败，请稍后重试', en: 'Update failed. Please try again.' },
    'settings.networkFailed': { zh: '网络异常，请稍后重试', en: 'Network error. Please try again later.' },
    'settings.about': { zh: '关于', en: 'About' },
    'settings.about.version': { zh: '版本：{version}（shadcn-vue 重建版）', en: 'Version: {version} (shadcn-vue rebuild)' },
    'settings.about.license': {
        zh: 'License：MIT（上游 nao-todo @ ed74ff05）',
        en: 'License: MIT (upstream nao-todo @ ed74ff05)'
    },
    'settings.about.browsers': {
        zh: '浏览器基线：Safari 16.4+ / Chrome 111+',
        en: 'Browser baseline: Safari 16.4+ / Chrome 111+'
    },
    'settings.about.buildTime': { zh: '构建时间：{time}', en: 'Build time: {time}' }
} as const

export type AppTextKey = keyof typeof appMessages

export const tApp = (
    key: AppTextKey,
    params?: Record<string, string | number>
): string => {
    const entry = appMessages[key]
    let text: string = locale.value === 'en-US' ? entry.en : entry.zh
    if (params) {
        for (const [name, value] of Object.entries(params)) {
            text = text.replaceAll(`{${name}}`, String(value))
        }
    }
    return text
}
