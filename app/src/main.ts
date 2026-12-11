import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { i18n } from '@nao-todo/shared/locales'
import { initRequester } from '@nao-todo/shared/requester'
import router from './router'
import App from './App.vue'
import { env } from './env'
import { useUserStore } from './stores/user'
import { handleAuthExpired } from './lib/session'
import { bindLocalSession } from './lib/local-session'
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

bindLocalSession(useUserStore().getUserToken() || null)
initUiPreferences()

app.use(router)
app.mount('#app')
