// 用户 JWT 存储键名
export const USER_JWT_LOCALSTORAGE_KEY = 'USER_JWT'

// 离线身份缓存键名（SHELL-03 C-15：仅白名单字段，明文 localStorage，解锁前可读）
export const USER_PROFILE_CACHE_KEY = 'USER_PROFILE_CACHE'

// 语言存储键名
export const LANGUAGE_KEY = 'USER_LANGUAGE'

// 主题存储键名
export const THEME_MODE_KEY = 'USER_THEME_MODE'

// 用户邮箱正则表达式
export const USER_EMAIL_REGEXP = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// 新口令 8–24 个 Unicode 码点、至少 1 个 Unicode 字母和十进制数字、禁 Unicode 空白；UTF-8 字节上限由 UI 校验
// 登录不适用本规则（仅校验非空，组成对错交服务端）
export const USER_PASSWORD_REGEXP = /^(?=.*\p{L})(?=.*\p{Nd})(?!.*\p{White_Space})\S{8,24}$/u