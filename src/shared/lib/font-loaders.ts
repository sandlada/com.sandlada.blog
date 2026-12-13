import notoSansScCssUrl from '@fontsource-variable/noto-sans-sc/index.css?url'
import notoSerifCssUrl from '@fontsource-variable/noto-serif/index.css?url'
import notoSerifScCssUrl from '@fontsource-variable/noto-serif-sc/index.css?url'
import notoSerifTcCssUrl from '@fontsource-variable/noto-serif-tc/index.css?url'

export type ArticleFontStyle = 'sans' | 'serif'

export const FONT_STORAGE_KEY = 'article-font-style'

export const readStoredArticleFont = (): ArticleFontStyle => {
    try {
        return localStorage.getItem(FONT_STORAGE_KEY) === 'serif' ? 'serif' : 'sans'
    } catch {
        return 'sans'
    }
}

export const writeStoredArticleFont = (font: ArticleFontStyle): void => {
    try {
        localStorage.setItem(FONT_STORAGE_KEY, font)
    } catch {
        // Ignore storage quota or privacy-mode errors
    }
}

const stylesheetPromises = new Map<string, Promise<void>>()

const hasExistingStylesheet = (href: string): boolean => {
    const links = document.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
    const resolvedHref = new URL(href, document.baseURI).href

    for (const link of links) {
        if (link.getAttribute('href') === href || link.href === resolvedHref) {
            return true
        }
    }

    return false
}

const loadStylesheet = (href: string): Promise<void> => {
    if (typeof document === 'undefined' || !document.head) {
        return Promise.resolve()
    }

    if (hasExistingStylesheet(href)) {
        return stylesheetPromises.get(href) ?? Promise.resolve()
    }

    const promise = new Promise<void>((resolve) => {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = href
        link.addEventListener('load', () => resolve(), { once: true })
        link.addEventListener('error', () => resolve(), { once: true })
        document.head.appendChild(link)
    })

    stylesheetPromises.set(href, promise)
    return promise
}

export const loadSansScFonts = (): Promise<void> => loadStylesheet(notoSansScCssUrl)

export const loadSerifFonts = (): Promise<void> =>
    Promise.all([
        loadStylesheet(notoSerifCssUrl),
        loadStylesheet(notoSerifTcCssUrl),
        loadStylesheet(notoSerifScCssUrl),
    ]).then(() => undefined)
