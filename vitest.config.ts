import { defineConfig } from 'vitest/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const mcuBundlePath = path.resolve(__dirname, 'public/vendor/material-color-utilities.js')

export default defineConfig({
    resolve: {
        alias: [
            {
                find: /^https:\/\/esm\.sh\/@material\/material-color-utilities(@.*)?$/,
                replacement: mcuBundlePath
            },
            {
                find: '@material/material-color-utilities',
                replacement: mcuBundlePath
            },
            {
                find: /^https:\/\/esm\.sh\/(.*)$/,
                replacement: '$1'
            }
        ]
    },
    test: {
        environment: 'happy-dom',
        pool: 'vmThreads',
        include: [
            'src/content/articles/**/*.spec.ts',
            'src/content/articles/**/*.test.ts',
            'tests/**/*.spec.ts',
            'tests/**/*.test.ts'
        ],
        reporters: ['default'],
        globals: true
    }
})
