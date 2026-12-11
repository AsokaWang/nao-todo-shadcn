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
    'auth.networkFailed': {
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
    'tasks.restore': { zh: '恢复', en: 'Restore' }
} as const

export type AppTextKey = keyof typeof messages

export const tApp = (key: AppTextKey): string => {
    const entry = messages[key]
    return locale.value === 'en-US' ? entry.en : entry.zh
}
