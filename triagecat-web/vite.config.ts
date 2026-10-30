import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(
    {
        plugins: [react()],
        server: {
            port: 55181,
            watch: {
                ignored: [
                    '**/.vs/**',
                    '**/bin/**',
                    '**/obj/**',
                    '**/_ReSharper.Caches/**'
                ]
            }
        },
        optimizeDeps: {
            include: [
                '@fluentui/react-components',
                '@fluentui/react-icons'
            ]
        }
    })