/**
 * 圖像像素採樣與幾何降採樣防禦器
 * 主線程 fallback 用 sampleImage；零拷貝推薦路徑為主線程 createImageBitmap → transfer → Worker 內 OffscreenCanvas 採樣
 */
export interface SamplerOptions {
    targetWidth?: number
    targetHeight?: number
    alphaThreshold?: number
}

export class ImagePixelSampler {
    /**
     * 從 HTML 圖像源採樣像素並下採樣至約束尺寸
     * 警告：主線程 getImageData 會阻塞，僅作降級；首選 Worker 內 OffscreenCanvas 採樣
     */
    static sampleImage(
        image: CanvasImageSource,
        sourceWidth: number,
        sourceHeight: number,
        options: SamplerOptions = {}
    ): Uint32Array {
        const targetWidth = options.targetWidth ?? 128
        const targetHeight = options.targetHeight ?? 128
        const alphaThreshold = options.alphaThreshold ?? 250

        // 計算等比例縮放邊界，小圖不放大以避免插值偽色
        const scale = Math.min(targetWidth / sourceWidth, targetHeight / sourceHeight, 1.0)
        const drawWidth = Math.max(1, Math.round(sourceWidth * scale))
        const drawHeight = Math.max(1, Math.round(sourceHeight * scale))

        const canvas =
            typeof OffscreenCanvas !== 'undefined'
                ? new OffscreenCanvas(drawWidth, drawHeight)
                : document.createElement('canvas')

        canvas.width = drawWidth
        canvas.height = drawHeight

        const ctx = canvas.getContext('2d', { willReadFrequently: true } as unknown as CanvasRenderingContext2DSettings) as
            | CanvasRenderingContext2D
            | OffscreenCanvasRenderingContext2D
        if (!ctx) {
            throw new Error('無法創建 2D 渲染上下文')
        }

        ctx.drawImage(image, 0, 0, drawWidth, drawHeight)
        const imageData = ctx.getImageData(0, 0, drawWidth, drawHeight)
        const data = imageData.data
        const totalPixels = drawWidth * drawHeight

        // 預分配 ARGB 像素緩衝區
        const argbPixels = new Uint32Array(totalPixels)
        let validCount = 0

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i]!
            const g = data[i + 1]!
            const b = data[i + 2]!
            const a = data[i + 3]!

            // Alpha 剪枝：過濾半透明與透明像素，防止背景噪點污染直方圖
            if (a >= alphaThreshold) {
                const argb = ((a & 0xff) << 24) | ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff)
                argbPixels[validCount++] = argb >>> 0
            }
        }

        return argbPixels.subarray(0, validCount)
    }

    /**
     * 零拷貝推薦：主線程僅 createImageBitmap，傳遞至 Worker 內採樣
     */
    static async createTransferableBitmap(image: HTMLImageElement): Promise<ImageBitmap> {
        return await createImageBitmap(image)
    }
}
