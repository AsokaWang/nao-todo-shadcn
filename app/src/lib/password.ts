import { USER_PASSWORD_REGEXP } from '@nao-todo/domain-identity'

export const isOldPasswordMismatch = (message: unknown): boolean =>
    typeof message === 'string' && message.endsWith('密码错误')

export const isValidNewPassword = (password: string): boolean =>
    USER_PASSWORD_REGEXP.test(password) && new TextEncoder().encode(password).byteLength <= 72
