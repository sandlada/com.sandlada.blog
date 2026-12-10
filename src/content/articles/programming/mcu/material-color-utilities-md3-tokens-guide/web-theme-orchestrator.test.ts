import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { WebThemeOrchestrator } from './web-theme-orchestrator.ts'

describe('WebThemeOrchestrator (web-theme-orchestrator.ts)', () => {
    beforeEach(() => {
        document.head.innerHTML = ''
        document.body.innerHTML = ''
    })

    afterEach(() => {
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
    })

    it('should extract color from image, generate theme and inject into DOM', async () => {
        const mockContext = {
            drawImage: vi.fn(),
            getImageData: vi.fn().mockReturnValue({
                data: new Uint8ClampedArray([
                    103, 80, 164, 255,
                    103, 80, 164, 255,
                    103, 80, 164, 255
                ])
            })
        }

        class MockOffscreenCanvas {
            width = 0
            height = 0
            constructor(w: number, h: number) {
                this.width = w
                this.height = h
            }
            getContext() {
                return mockContext
            }
        }

        vi.stubGlobal('OffscreenCanvas', MockOffscreenCanvas)

        const mockImage = {
            naturalWidth: 100,
            naturalHeight: 100,
            width: 100,
            height: 100
        } as HTMLImageElement

        const seedArgb = await WebThemeOrchestrator.applyThemeFromImage(mockImage, {
            isDark: false,
            contrastLevel: 0.0
        })

        expect(seedArgb).toBeTypeOf('number')

        const injectedStyle = document.getElementById('dynamic-md3-theme')
        expect(injectedStyle).not.toBeNull()
        expect(injectedStyle?.textContent).toContain('--md-sys-color-primary:')
    })
})
