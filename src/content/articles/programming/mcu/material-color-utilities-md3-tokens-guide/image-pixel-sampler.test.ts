import { describe, it, expect, vi, afterEach } from 'vitest'
import { ImagePixelSampler } from './image-pixel-sampler.ts'

describe('ImagePixelSampler (image-pixel-sampler.ts)', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
    })

    it('should downsample and filter transparent pixels', () => {
        const mockContext = {
            drawImage: vi.fn(),
            getImageData: vi.fn().mockReturnValue({
                data: new Uint8ClampedArray([
                    255, 0, 0, 255,   // Valid Red
                    0, 255, 0, 100,   // Alpha 100 (Filtered)
                    0, 0, 255, 255    // Valid Blue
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

        const mockImg = { width: 100, height: 100 } as CanvasImageSource
        const pixels = ImagePixelSampler.sampleImage(mockImg, 100, 100, {
            targetWidth: 2,
            targetHeight: 2,
            alphaThreshold: 200
        })

        expect(pixels.length).toBe(2)
        expect(pixels[0]).toBe((0xff << 24 | 0xff << 16) >>> 0)
    })
})
