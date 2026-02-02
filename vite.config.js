import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
    logLevel: 'error',
    plugins: [
        base44({
            legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
            hmrNotifier: true,
            navigationNotifier: true,
            visualEditAgent: true
        }),
        react(),
    ],
    server: {
        proxy: {
            '/api': {
                target: process.env.VITE_PROXY_TARGET || 'http://127.0.0.1:8000',
                changeOrigin: true,
            },
        },
    },
});