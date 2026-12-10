/// <reference lib="webworker" />
// quantizer.worker.ts — 真零拷貝路徑：接收 ImageBitmap → OffscreenCanvas 採樣 → 量化 → 評分
import {
    QuantizerCelebi,
    Score
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface WorkerRequestData {
    id: number
    buffer?: ArrayBuffer
    bitmap?: ImageBitmap
    maxColors?: number
    desiredSeeds?: number
}

export interface WorkerResponseData {
    id: number
    seedColors: number[]
}

declare const self: DedicatedWorkerGlobalScope

function sampleBitmapToArgb(bitmap: ImageBitmap, targetSize = 128): Uint32Array {
    const scale = Math.min(targetSize / bitmap.width, targetSize / bitmap.height, 1.0)
    const drawWidth = Math.max(1, Math.round(bitmap.width * scale))
    const drawHeight = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = new OffscreenCanvas(drawWidth, drawHeight)
    const ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D
    if (!ctx) throw new Error('無法創建 2D 渲染上下文')
    ctx.drawImage(bitmap, 0, 0, drawWidth, drawHeight)
    const imageData = ctx.getImageData(0, 0, drawWidth, drawHeight)
    const data = imageData.data
    const argbPixels = new Uint32Array(drawWidth * drawHeight)
    let validCount = 0
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i]!
        const g = data[i + 1]!
        const b = data[i + 2]!
        const a = data[i + 3]!
        if (a >= 250) {
            argbPixels[validCount++] =
                (((a & 0xff) << 24) | ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff)) >>> 0
        }
    }
    return argbPixels.subarray(0, validCount)
}

self.onmessage = (event: MessageEvent<WorkerRequestData>) => {
    const { id, buffer, bitmap, maxColors = 128, desiredSeeds = 4 } = event.data

    let pixelArray: Uint32Array
    if (bitmap) {
        pixelArray = sampleBitmapToArgb(bitmap)
        bitmap.close()
    } else if (buffer) {
        pixelArray = new Uint32Array(buffer)
    } else {
        self.postMessage({ id, seedColors: [] } as WorkerResponseData)
        return
    }

    const celebiResult = QuantizerCelebi.quantize(pixelArray as unknown as number[], maxColors)

    const seedColors = Score.score(celebiResult, {
        desired: desiredSeeds,
        filter: true
    })

    const response: WorkerResponseData = {
        id,
        seedColors
    }

    self.postMessage(response)
}
