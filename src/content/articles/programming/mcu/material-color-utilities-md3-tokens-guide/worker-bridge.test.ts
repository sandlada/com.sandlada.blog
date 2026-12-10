import { describe, it, expect, vi, afterEach } from 'vitest'
import { WorkerQuantizerBridge } from './worker-bridge.ts'

describe('WorkerQuantizerBridge (worker-bridge.ts)', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
    })

    it('should post message to worker and resolve seed colors', async () => {
        let messageHandler: ((event: MessageEvent) => void) | null = null
        const postMessageMock = vi.fn((data, _transfer) => {
            setTimeout(() => {
                if (messageHandler) {
                    messageHandler({
                        data: {
                            id: data.id,
                            seedColors: [0xff6750a4, 0xff00ff00]
                        }
                    } as MessageEvent)
                }
            }, 5)
        })
        const terminateMock = vi.fn()

        class MockWorker {
            postMessage = postMessageMock
            terminate = terminateMock
            set onmessage(fn: (event: MessageEvent) => void) {
                messageHandler = fn
            }
        }

        vi.stubGlobal('Worker', MockWorker)

        const bridge = new WorkerQuantizerBridge('dummy-worker-url')
        const pixelBuffer = new Uint32Array([0xff6750a4, 0xff00ff00])
        const seeds = await bridge.quantizeAsync(pixelBuffer, 64, 2)

        expect(seeds).toEqual([0xff6750a4, 0xff00ff00])
        expect(postMessageMock).toHaveBeenCalled()

        bridge.terminate()
        expect(terminateMock).toHaveBeenCalled()
    })
})
