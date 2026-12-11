import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            redirect: { name: 'tasks' }
        },
        {
            path: '/tasks',
            name: 'tasks',
            component: () => import('@/views/tasks/TasksWorkspace.vue'),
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

router.beforeEach((to) => {
    const userStore = useUserStore()
    if (to.meta.requiresAuth && !userStore.getIsAuthenticated()) {
        return {
            name: 'auth-signin',
            query: { redirect: to.fullPath }
        }
    }
    return true
})

export default router
