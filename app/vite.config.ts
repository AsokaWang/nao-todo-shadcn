import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
    plugins: [vue(), tailwindcss()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    server: {
        host: '127.0.0.1',
        port: 5199,
        strictPort: true,
        proxy: {
            '/api': {
                target: 'http://127.0.0.1:3302',
                changeOrigin: true,
                configure(proxy) {
                    proxy.on('proxyReq', (proxyReq) => {
                        proxyReq.removeHeader('origin')
                        proxyReq.removeHeader('referer')
                    })
                }
            },
            '/static/uploads': {
                target: 'http://127.0.0.1:3302',
                changeOrigin: true,
                configure(proxy) {
                    proxy.on('proxyReq', (proxyReq) => {
                        proxyReq.removeHeader('origin')
                        proxyReq.removeHeader('referer')
                    })
                }
            }
        }
    },
    build: {
        outDir: 'dist',
        cssCodeSplit: true
    }
})
