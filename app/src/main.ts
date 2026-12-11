import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { i18n } from '@nao-todo/shared/locales'
import { initRequester } from '@nao-todo/shared/requester'
import { onSessionBoundary } from '@nao-todo/shared/requester/session-boundary'
import { USER_JWT_LOCALSTORAGE_KEY } from '@nao-todo/domain-identity'
import { deletionService } from '@nao-todo/infrastructure/src/persistence-local/deletion/deletion-service'
import { localSession } from '@nao-todo/infrastructure/src/persistence-local/session/local-session'
import router from './router'
import App from './App.vue'
import { env } from './env'
import { useUserStore } from './stores/user'
import { handleAuthExpired } from './lib/session'
import { bindLocalSession, unbindLocalSession } from './lib/local-session'
import { initUiPreferences } from './composables/use-ui-preferences'
import './assets/tailwind.css'

const pinia = createPinia()
const app = createApp(App).use(pinia).use(i18n)

// 请求器必须先于路由装配完成：首屏守卫的冷启动检入（PUT /api/auth/checkin）依赖真实 requester
initRequester({
    name: 'AxiosRequester',
    baseURL: env.apiBaseURL,
    getAuthToken: () => useUserStore().getUserToken() || null,
    onAuthExpired: () => handleAuthExpired(router)
})

const userStore = useUserStore()
bindLocalSession(userStore.getUserToken() || null)
initUiPreferences()
// C-53：上次登出清理若中断（`meta.pendingWipe` 标记）⇒ 启动补清
void deletionService.resumePendingWipe()

/**
 * 同源其它标签已登出 ⇒ 本标签同步登出（P0-A5 / A5-D2）
 * @description 监听 JWT 键被移除（主动登出广播）；不在本标签显示「会话已结束」横幅（主动登出入口）。
 *              跨标签 token 轮换后的刷新属 P2，不在此处理（失效由 10032/10041 兜底）。
 */
const signOutFromOtherTab = async (): Promise<void> => {
    const userId = localSession.getCurrentUserId()
    if (userId) {
        try {
            await deletionService.wipeUserData(userId)
        } catch (error) {
            console.warn('[session] 跨标签登出本地清理失败，等待启动补清', error)
        }
    }
    userStore.clearAuthData()
    onSessionBoundary()
    unbindLocalSession()
    if (router.currentRoute.value.meta.requiresAuth) {
        await router.replace({ name: 'auth-signin' })
    }
}

window.addEventListener('storage', (event) => {
    if (event.key !== USER_JWT_LOCALSTORAGE_KEY) return
    // 写入新值（另一标签检入轮换）⇒ P2；本轮仅处理「被移除 = 登出」
    if (event.newValue) return
    if (!userStore.getUserToken()) return
    void signOutFromOtherTab()
})

app.use(router)
app.mount('#app')
