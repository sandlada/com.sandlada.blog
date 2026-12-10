import {
    Score,
    Hct
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface ScorerOptions {
    desiredCount?: number
    fallbackArgb?: number
    filterContent?: boolean
}

/**
 * 種子色美學評分矩陣
 */
export class AestheticScorer {
    /**
     * 執行美學評分算法，從量化直方圖提取最優種子色清單
     * @param quantizedColors 量化後的顏色直方圖映射表
     * @param options 評分篩選配置
     * @returns 排序後的 ARGB 種子色陣列
     */
    static score(
        quantizedColors: Map<number, number>,
        options: ScorerOptions = {}
    ): number[] {
        const desiredCount = options.desiredCount ?? 4
        const fallbackArgb = options.fallbackArgb ?? 0xff6750a4 // 默認 MD3 紫色基準
        const filterContent = options.filterContent ?? true

        if (quantizedColors.size === 0) {
            return [fallbackArgb]
        }

        // 調用 MCU 核心 Score.score 美學雙因子矩陣
        const rankedColors = Score.score(quantizedColors, {
            desired: desiredCount,
            fallbackColorARGB: fallbackArgb,
            filter: filterContent
        })

        return rankedColors.length > 0 ? rankedColors : [fallbackArgb]
    }

    /**
     * 獲取候選色的詳細 HCT 屬性與權重分析
     */
    static inspectCandidate(argb: number): { hue: number; chroma: number; tone: number; hex: string } {
        const hct = Hct.fromInt(argb)
        const hex = `#${(argb & 0x00ffffff).toString(16).padStart(6, '0')}`
        return {
            hue: hct.hue,
            chroma: hct.chroma,
            tone: hct.tone,
            hex
        }
    }
}
