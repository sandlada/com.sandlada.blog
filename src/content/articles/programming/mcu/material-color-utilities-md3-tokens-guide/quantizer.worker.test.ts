import { describe, it, expect, vi } from 'vitest'

describe('Quantizer Worker (quantizer.worker.ts)', () => {
    it('should process pixel array and return seed colors via message event', async () => {
        let messageListener: ((e: MessageEvent) => void) | null = null
        const postedMessages: any[] = []

        vi.stubGlobal('self', {
            set onmessage(fn: (e: MessageEvent) => void) {
                messageListener = fn
            },
            postMessage(msg: any) {
                postedMessages.push(msg)
            }
        })

        // 載入 worker 模組以註冊事件
        await import('./quantizer.worker.ts')

        expect(messageListener).toBeTypeOf('function')

        const pixels = new Uint32Array([0xff6750a4, 0xff6750a4, 0xff00ff00])
        const event = {
            data: {
                id: 1,
                buffer: pixels.buffer,
                maxColors: 64,
                desiredSeeds: 2
            }
        } as MessageEvent

        messageListener!(event)

        expect(postedMessages.length).toBe(1)
        expect(postedMessages[0].id).toBe(1)
        expect(postedMessages[0].seedColors.length).toBeGreaterThan(0)

        vi.unstubAllGlobals()
    })
})
