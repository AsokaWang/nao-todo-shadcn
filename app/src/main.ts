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
import './assets/tailwind.css'

const pinia = createPinia()
const app = createApp(App).use(pinia).use(router).use(i18n)

initRequester({
    name: 'AxiosRequester',
    baseURL: env.apiBaseURL,
    getAuthToken: () => useUserStore().getUserToken() || null,
    onAuthExpired: () => handleAuthExpired(router)
})

bindLocalSession(useUserStore().getUserToken() || null)

app.mount('#app')
