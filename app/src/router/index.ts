import { createRouter, createWebHistory, type NavigationGuard } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { createAuthUseCase } from '@/lib/auth'
import {
    isSessionEstablishedInApp,
    markSessionExpired,
    probeSessionToken,
    validateColdStartSession,
    type ColdStartStatus
} from '@/lib/session'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            redirect: '/tasks'
        },
        {
            path: '/tasks',
            name: 'tasks',
            component: () => import('@/views/tasks/TasksView.vue'),
            meta: { requiresAuth: true }
        },
        {
            path: '/auth',
            component: () => import('@/views/auth/AuthLayout.vue'),
            children: [
                {
                    path: '',
                    redirect: { name: 'auth-signin' }
                },
                {
                    path: 'signin',
                    name: 'auth-signin',
                    component: () => import('@/views/auth/SignInPage.vue')
                },
                {
                    path: 'signup',
                    name: 'auth-signup',
                    component: () => import('@/views/auth/SignUpPage.vue')
                },
                {
                    path: 'checkin',
                    name: 'auth-checkin',
                    component: () => import('@/views/auth/CheckInPage.vue')
                }
            ]
        },
        {
            path: '/:pathMatch(.*)*',
            redirect: '/'
        }
    ]
})

/**
 * 认证守卫（D-05）
 * @description 冷启动带 token 首次进入受保护路由时先检入（`PUT /api/auth/checkin`）：
 *              凭证被撤销 ⇒ 清本地会话并带深链回登录页；网络不可判定 ⇒ 保留 token 放行；
 *              本次应用加载内登录/检入已建立会话 ⇒ 不再重复检入（避免刚登录就被换发）。
 *              检入只跑一次（闭包内单例 promise），失败也复用同一结论直到刷新。
 */
export const createAuthGuard = (): NavigationGuard => {
    let coldStartCheck: Promise<ColdStartStatus> | null = null
    return async (to) => {
        const userStore = useUserStore()
        if (!to.meta.requiresAuth) return true
        const token = userStore.getUserToken()
        if (!token) {
            return { name: 'auth-signin', query: { redirect: to.fullPath } }
        }
        if (!isSessionEstablishedInApp()) {
            if (coldStartCheck === null) {
                const useCase = createAuthUseCase(userStore)
                coldStartCheck = validateColdStartSession({
                    token,
                    checkIn: (value) => useCase.checkIn(value),
                    probe: probeSessionToken
                })
            }
            const status = await coldStartCheck
            if (status === 'expired') {
                markSessionExpired()
                return { name: 'auth-signin', query: { redirect: to.fullPath } }
            }
        }
        if (!userStore.getIsAuthenticated()) {
            return { name: 'auth-signin', query: { redirect: to.fullPath } }
        }
        return true
    }
}

router.beforeEach(createAuthGuard())

export default router
