import type { WorkerRequestData, WorkerResponseData } from './quantizer.worker.ts'

/**
 * 零拷貝 Web Worker 量化橋接器
 */
export class WorkerQuantizerBridge {
    private worker: Worker
    private requestId = 0
    private pendingResolvers = new Map<number, (seeds: number[]) => void>()

    constructor(workerUrl: string | URL) {
        this.worker = new Worker(workerUrl, { type: 'module' })
        this.worker.onmessage = (event: MessageEvent<WorkerResponseData>) => {
            const { id, seedColors } = event.data
            const resolver = this.pendingResolvers.get(id)
            if (resolver) {
                resolver(seedColors)
                this.pendingResolvers.delete(id)
            }
        }
    }

    /**
     * 以 Transferable 方式將 ArrayBuffer 傳送至 Worker 執行量化
     * 真零拷貝僅當 pixelBuffer 未經 subarray 截斷（byteOffset===0 且 byteLength===buffer.byteLength）時達成；
     * 否則需 slice 拷貝對齊邊界，參見 MDX 5.1 時序圖
     */
    async quantizeAsync(
        pixelBuffer: Uint32Array,
        maxColors: number = 128,
        desiredSeeds: number = 4
    ): Promise<number[]> {
        const id = ++this.requestId

        return new Promise<number[]>((resolve) => {
            this.pendingResolvers.set(id, resolve)

            const rawBuffer = pixelBuffer.buffer as ArrayBuffer
            const needsSlice =
                pixelBuffer.byteOffset !== 0 ||
                pixelBuffer.byteLength !== rawBuffer.byteLength
            const buffer = needsSlice
                ? rawBuffer.slice(
                      pixelBuffer.byteOffset,
                      pixelBuffer.byteOffset + pixelBuffer.byteLength
                  )
                : rawBuffer
            const payload: WorkerRequestData = {
                id,
                buffer,
                maxColors,
                desiredSeeds
            }

            this.worker.postMessage(payload, [buffer])
        })
    }

    /**
     * 真零拷貝路徑：傳遞 ImageBitmap 至 Worker，Worker 內以 OffscreenCanvas 採樣+量化
     * 避免主線程 getImageData 阻塞與 ArrayBuffer 拷貝，唯一零拷貝路徑（參見 MDX 5.1）
     */
    async quantizeFromImageBitmap(
        bitmap: ImageBitmap,
        maxColors: number = 128,
        desiredSeeds: number = 4
    ): Promise<number[]> {
        const id = ++this.requestId

        return new Promise<number[]>((resolve) => {
            this.pendingResolvers.set(id, resolve)

            const payload: WorkerRequestData = {
                id,
                bitmap,
                maxColors,
                desiredSeeds
            } as unknown as WorkerRequestData

            this.worker.postMessage(payload, [bitmap])
        })
    }

    terminate(): void {
        this.worker.terminate()
        this.pendingResolvers.clear()
    }
}
