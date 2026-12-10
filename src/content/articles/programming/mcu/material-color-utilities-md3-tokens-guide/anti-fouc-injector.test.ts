import { describe, it, expect, beforeEach, vi } from 'vitest'
import { AntiFoucInjector } from './anti-fouc-injector.ts'

describe('AntiFoucInjector (anti-fouc-injector.ts)', () => {
    beforeEach(() => {
        document.head.innerHTML = ''
    })

    it('should generate head inline blocking script string', () => {
        const headScript = AntiFoucInjector.getHeadScript()
        expect(headScript).toContain('<script>')
        expect(headScript).toContain('localStorage.getItem(\'app-theme-mode\')')
    })

    it('should inject CSS into adoptedStyleSheets or fallback to style tag', () => {
        AntiFoucInjector.injectAdoptedCss(':root { --md-sys-color-primary: #6750a4; }')

        if ('adoptedStyleSheets' in document && document.adoptedStyleSheets.length > 0) {
            expect(document.adoptedStyleSheets.length).toBeGreaterThan(0)
        } else {
            const styleTag = document.getElementById('anti-fouc-fallback-theme')
            expect(styleTag).not.toBeNull()
            expect(styleTag?.textContent).toContain('--md-sys-color-primary')
        }
    })
})
