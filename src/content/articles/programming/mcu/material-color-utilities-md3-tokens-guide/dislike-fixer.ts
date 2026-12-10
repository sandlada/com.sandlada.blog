import {
    Hct,
    DislikeAnalyzer
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * Dislike 厌恶色静默矫正器
 * 对应大纲 2.4，判定 H90-111 & C>16 & T<65 为暗黄绿，提亮至 T=70
 */
export class DislikeFixer {
    /**
     * 判定是否为厌恶色
     */
    static isDisliked(hct: Hct): boolean {
        return DislikeAnalyzer.isDisliked(hct)
    }

    /**
     * 若为厌恶色则返回 T=70 的新 HCT，否则原样返回
     */
    static fixIfDisliked(hct: Hct): Hct {
        return DislikeAnalyzer.fixIfDisliked(hct)
    }

    /**
     * 对 ARGB 便捷封装
     */
    static fixArgbIfDisliked(argb: number): number {
        const hct = Hct.fromInt(argb)
        const fixed = this.fixIfDisliked(hct)
        return fixed.toInt()
    }
}
