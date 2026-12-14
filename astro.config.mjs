// @ts-check
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

/**
 * Collect article IDs whose frontmatter `status.isVisible` is not `true`
 * so hidden/draft articles are excluded from the generated sitemap.
 * @returns {Set<string>}
 */
function getHiddenArticleIds() {
    const articlesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src', 'content', 'articles')
    /** @type {Set<string>} */
    const hiddenIds = new Set()
    if (!fs.existsSync(articlesDir)) {
        return hiddenIds
    }

    /**
     * @param {string} dir
     * @returns {string[]}
     */
    const collectFiles = (dir) => {
        const entries = fs.readdirSync(dir, { withFileTypes: true })
        /** @type {string[]} */
        const files = []
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name)
            if (entry.isDirectory()) {
                files.push(...collectFiles(fullPath))
            } else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
                files.push(fullPath)
            }
        }
        return files
    }

    for (const filePath of collectFiles(articlesDir)) {
        const content = fs.readFileSync(filePath, 'utf-8')
        const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)
        const fm = fmMatch?.[1]
        if (!fm) {
            continue
        }
        const idMatch = fm.match(/^id:\s*(?:"([^"]*)"|'([^']*)'|([^\s#]+))/m)
        const id = idMatch ? (idMatch[1] ?? idMatch[2] ?? idMatch[3] ?? '').trim() : ''
        if (!id) {
            continue
        }

        const statusBlockMatch = fm.match(/^status:\s*\r?\n((?:[ \t]+.*\r?\n?)*)/m)
        const statusBlock = statusBlockMatch?.[1]
        let isVisible = false
        if (statusBlock) {
            const visibleMatch = statusBlock.match(/^[ \t]+isVisible:\s*(true|false)\b/m)
            if (visibleMatch) {
                isVisible = visibleMatch[1] === 'true'
            }
        }
        if (!isVisible) {
            hiddenIds.add(id)
        }
    }

    return hiddenIds
}

const hiddenArticleIds = getHiddenArticleIds()

// https://astro.build/config
export default defineConfig({
    site: "https://blog.sandlada.com",
    trailingSlash: "always",
    output: "static",
    prefetch: {
        prefetchAll: true,
        defaultStrategy: 'hover',
    },
    integrations: [
        mdx({}),
        sitemap({
            filter: (page) => {
                const pathname = new URL(page).pathname.replace(/\/+$/, '')
                const match = pathname.match(/^\/article\/([^/]+)$/)
                const articleId = match?.[1]
                if (articleId && hiddenArticleIds.has(articleId)) {
                    return false
                }
                return true
            },
        }),
    ],
    vite: {
        resolve: {
            tsconfigPaths: true,
            alias: {
                '@material/material-color-utilities': path.resolve(
                    path.dirname(fileURLToPath(import.meta.url)),
                    'public',
                    'vendor',
                    'material-color-utilities.js',
                ),
            },
        },
        plugins: [tailwindcss()],
    },
    devToolbar: { enabled: false, },
    markdown: {
        shikiConfig: {
            themes: {
                light: 'github-light-high-contrast',
                dark: "github-dark",
            },
            defaultColor: false,
        },
    },
    redirects: {
        "/article/proxy/clash-verge-configuration": "/article/nEY3yeeXWvTN2Qb5SFTN0",
        "/article/english/english-adjective-intro": "/article/Gokx1NjEvB-PW05kzKoZu",
        "/article/english/english-sentence-structures": "/article/S92QymZnQ9khEJNMVNDom",
        "/article/english/noun-phrase": "/article/34OQk74yCup8KKNRYGRT1",
        "/article/general/commonly-used-tolls-and-websites-summary": "/article/dMt_wh1IIylMc5LSjrfbv",
        "/article/general/console-menu": "/article/YD21YBlDyhMP9B2Z56qy6",
        "/article/general/intro-tailwindcss-material-tokens": "/article/xUTaWvVq0vMXVA-Px9GeW",
        "/article/general/intro-taiwan-bopomofo": "/article/YU-ncb9uGs67a926G2hKo",
        "/article/general/intro-widget": "/article/w50O4l8xlj1aTGlQ-uM0Q",
        "/article/general/learn-about-material-design-3-in-simple-terms-and-explore-the-past-and-present-of-material-you": "/article/R8zTHiE0aKeJjxAOmhKrf",
        "/article/general/vue-lifecycle": "/article/OepEXjd5_BSVEztcrc4gx",
        "/article/logic/propositional-logic": "/article/OL9xz3zu_PSPqVag4ds7y",
        "/article/programming/ddd": "/article/BRPf9zYeqAD0Jgg3p-abG",
        "/article/react-learning-notes/01": "/article/dulukHEzRAVSiajMWTLao",
        "/article/react-learning-notes/02": "/article/LxjweVVQLhwDyyYCO0MTO",
        "/article/react-learning-notes/03": "/article/XEziOxkNzFPr3lpC3uSV6",
        "/article/react-learning-notes/04": "/article/dzu7MJQuq-HMQ0Tl3BXZh",
        "/article/react-learning-notes/05": "/article/X-wEeuobC4AZfCFyvvl10",
        "/article/react-learning-notes/06": "/article/nsysHpD9k2cSvO2Asabdu",
    },
})
