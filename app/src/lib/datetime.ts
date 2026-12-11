import { locale } from '@nao-todo/shared/locales'

export const formatDateTime = (
    value: string | null | undefined,
    options: Intl.DateTimeFormatOptions = {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }
): string => {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    const tag = locale.value === 'en-US' ? 'en-US' : 'zh-CN'
    return new Intl.DateTimeFormat(tag, options).format(date)
}
