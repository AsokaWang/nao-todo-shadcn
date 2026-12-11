import type { Go } from '@nao-todo/kernel'

/**
 * 登录值对象
 * @description 登录值对象，包含邮箱和密码
 */
export class SignInValueObject {
    /**
     * 登录值对象构造函数
     * @param email 邮箱
     * @param password 密码
     */
    constructor(
        public email: string,
        public password: string
    ) {}

    /**
     * 登录值对象数据校验
     * @description 登录值对象数据校验，校验邮箱和密码是否为空
     *              **不校验口令组成**（D-1 产品口径）：登录必须接受任何历史/API 创建的已存口令，
     *              对错交服务端（10010/10012 → 「账号或密码错误」）；长度上限由输入框约束（≤64）。
     * @returns 错误信息
     */
    validate(): Go<void> {
        if (this.email === '') return '请输入邮箱'
        if (this.password === '') return '请输入密码'
        return null
    }
}