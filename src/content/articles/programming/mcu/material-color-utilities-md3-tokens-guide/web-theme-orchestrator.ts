import {
    Hct,
    DynamicScheme,
    Variant
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { ImagePixelSampler } from './image-pixel-sampler.ts'
import { DualStageQuantizer } from './dual-stage-quantizer.ts'
import { AestheticScorer } from './aesthetic-scorer.ts'
import { CssThemeCompiler } from './css-theme-compiler.ts'
import { WorkerQuantizerBridge } from './worker-bridge.ts'

export interface OrchestrationOptions {
    variant?: Variant
    isDark?: boolean
    contrastLevel?: number
    targetElement?: HTMLElement
    workerBridge?: WorkerQuantizerBridge
}

/**
 * Web 端到端動態主題調度器
 * 推薦路徑：主線程 createImageBitmap → transfer → Worker 內 OffscreenCanvas 採樣+量化 → 主線程 compile
 */
export class WebThemeOrchestrator {
    /**
     * 從 HTML 圖像元素自動提取色彩並注入動態主題至 DOM
     * 若提供 workerBridge 則走真零拷貝 ImageBitmap 路徑，否則降級主線程採樣
     */
    static async applyThemeFromImage(
        imageElement: HTMLImageElement,
        options: OrchestrationOptions = {}
    ): Promise<number> {
        const isDark = options.isDark ?? (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) ?? false
        const contrastLevel = options.contrastLevel ?? 0.0
        const variant = options.variant ?? Variant.TONAL_SPOT
        const targetElement = options.targetElement ?? document.documentElement

        let primarySeedArgb: number

        if (options.workerBridge) {
            // 推薦：真零拷貝 Worker 路徑
            const bitmap = await createImageBitmap(imageElement)
            const seedColors = await options.workerBridge.quantizeFromImageBitmap(bitmap, 128, 1)
            primarySeedArgb = seedColors[0] ?? 0xff6750a4
        } else {
            // 降級：主線程採樣（會阻塞）
            const width = imageElement.naturalWidth || imageElement.width
            const height = imageElement.naturalHeight || imageElement.height
            const pixelBuffer = ImagePixelSampler.sampleImage(imageElement, width, height)
            const quantizedMap = DualStageQuantizer.quantize(pixelBuffer, 128)
            const seedColors = AestheticScorer.score(quantizedMap, { desiredCount: 1 })
            primarySeedArgb = seedColors[0] ?? 0xff6750a4
        }

        // 構造 DynamicScheme — 2025 全量
        const seedHct = Hct.fromInt(primarySeedArgb)
        const scheme = new DynamicScheme({
            sourceColorHct: seedHct,
            variant,
            isDark,
            contrastLevel,
            specVersion: '2025',
            platform: 'phone'
        } as unknown as ConstructorParameters<typeof DynamicScheme>[0])

        // 編譯 CSS 變量
        const compilerOptions = targetElement === document.documentElement ? { selector: ':root' } : {}
        const css = CssThemeCompiler.compile(scheme, compilerOptions)

        // 注入樣式
        this.injectCss(css)

        return primarySeedArgb
    }

    /**
     * 純真零拷貝入口：直接傳入 ImageBitmap
     */
    static async applyThemeFromBitmap(
        bitmap: ImageBitmap,
        bridge: WorkerQuantizerBridge,
        options: OrchestrationOptions = {}
    ): Promise<number> {
        const isDark = options.isDark ?? (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) ?? false
        const variant = options.variant ?? Variant.TONAL_SPOT
        const contrastLevel = options.contrastLevel ?? 0.0
        const targetElement = options.targetElement ?? document.documentElement

        const seedColors = await bridge.quantizeFromImageBitmap(bitmap, 128, 1)
        const primarySeedArgb = seedColors[0] ?? 0xff6750a4
        const seedHct = Hct.fromInt(primarySeedArgb)
        const scheme = new DynamicScheme({
            sourceColorHct: seedHct,
            variant,
            isDark,
            contrastLevel,
            specVersion: '2025',
            platform: 'phone'
        } as unknown as ConstructorParameters<typeof DynamicScheme>[0])
        const css = CssThemeCompiler.compile(scheme, {
            ...(targetElement === document.documentElement ? { selector: ':root' } : {})
        } as unknown as Parameters<typeof CssThemeCompiler.compile>[1])
        this.injectCss(css)
        return primarySeedArgb
    }

    private static injectCss(css: string): void {
        let styleTag = document.getElementById('dynamic-md3-theme') as HTMLStyleElement | null
        if (!styleTag) {
            styleTag = document.createElement('style')
            styleTag.id = 'dynamic-md3-theme'
            document.head.appendChild(styleTag)
        }
        styleTag.textContent = css
    }
}
