import {
    Contrast
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 官方 Contrast 精确比值封装
 * 基于 yFromLstar 的精确比值，对应大纲 1.3，区别于 ΔTone 启发式
 */
export class ContrastCalculator {
    /**
     * 计算两 Tone 的精确对比度比值 (1-21)
     */
    static ratioOfTones(toneA: number, toneB: number): number {
        return Contrast.ratioOfTones(toneA, toneB)
    }

    /**
     * 返回满足比值的更浅 Tone，色域内无解返回 -1
     */
    static lighter(tone: number, ratio: number): number {
        return Contrast.lighter(tone, ratio)
    }

    /**
     * 返回满足比值的更深 Tone，色域内无解返回 -1
     */
    static darker(tone: number, ratio: number): number {
        return Contrast.darker(tone, ratio)
    }

    /**
     * 钳制版 lighter，无解时返回 100 但可能不满足比值
     */
    static lighterUnsafe(tone: number, ratio: number): number {
        return Contrast.lighterUnsafe(tone, ratio)
    }

    /**
     * 钳制版 darker，无解时返回 0 但可能不满足比值
     */
    static darkerUnsafe(tone: number, ratio: number): number {
        return Contrast.darkerUnsafe(tone, ratio)
    }
}
