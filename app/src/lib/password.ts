export const isOldPasswordMismatch = (message: unknown): boolean =>
    typeof message === 'string' && message.endsWith('密码错误')
