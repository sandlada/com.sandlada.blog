import {
    redFromArgb,
    greenFromArgb,
    blueFromArgb
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface StateLayerOpacities {
    hover: number
    focus: number
    pressed: number
    dragged: number
}

export const DEFAULT_STATE_OPACITIES: StateLayerOpacities = {
    hover: 0.08,
    focus: 0.10,
    pressed: 0.10,
    dragged: 0.16
}

/**
 * 狀態層 (State Layer) Token 生成器
 */
export class StateLayerGenerator {
    /**
     * 生成基於 CSS color-mix() 的現代原生聲明
     */
    static generateCssMixRule(colorVarName: string, state: keyof StateLayerOpacities): string {
        const percentage = Math.round(DEFAULT_STATE_OPACITIES[state] * 100)
        return `color-mix(in srgb, var(${colorVarName}) ${percentage}%, transparent)`
    }

    /**
     * 編譯期 Alpha 預合成算子（在 TS 端將前景色與狀態透明度疊加至背景色）
     */
    static blendStateArgb(
        backgroundArgb: number,
        contentColorArgb: number,
        opacity: number
    ): number {
        const bgR = redFromArgb(backgroundArgb)
        const bgG = greenFromArgb(backgroundArgb)
        const bgB = blueFromArgb(backgroundArgb)

        const fgR = redFromArgb(contentColorArgb)
        const fgG = greenFromArgb(contentColorArgb)
        const fgB = blueFromArgb(contentColorArgb)

        const alpha = Math.max(0.0, Math.min(1.0, opacity))

        const r = Math.round(fgR * alpha + bgR * (1 - alpha))
        const g = Math.round(fgG * alpha + bgG * (1 - alpha))
        const b = Math.round(fgB * alpha + bgB * (1 - alpha))

        return (0xff << 24) | ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff)
    }
}
