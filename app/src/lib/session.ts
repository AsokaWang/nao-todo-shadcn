import type { Router } from 'vue-router'
import {
    inferSessionEndCategory,
    writeSessionEndCategory
} from '@nao-todo/shared/requester/session-end-reason'
import { useUserStore } from '@/stores/user'

export const handleAuthExpired = (router: Router) => {
    const userStore = useUserStore()
    const token = userStore.getUserToken()
    writeSessionEndCategory(inferSessionEndCategory('credential-invalid', token))
    userStore.clearAuthData()
    const current = router.currentRoute.value
    if (current.meta.requiresAuth) {
        void router.replace({
            name: 'auth-signin',
            query: { redirect: current.fullPath }
        })
    }
}
