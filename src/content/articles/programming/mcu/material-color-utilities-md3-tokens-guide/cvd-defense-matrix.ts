import {
    Hct,
    hexFromArgb,
    argbFromHex
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export type CvdType = 'protan' | 'deutan' | 'tritan'

/**
 * 色覺障礙（CVD）混淆線檢測與自適應明度/色相避讓器
 */
export class CvdDefenseMatrix {
    /**
     * 檢測兩個色彩在特定色盲類型下是否落入混淆區間
     * 紅綠色盲混淆區間（色相 20°~140°），藍黃色盲混淆區間（色相 180°~260°）
     */
    static isConfusionRisk(hctA: Hct, hctB: Hct, type: CvdType = 'deutan'): boolean {
        const hueA = hctA.hue
        const hueB = hctB.hue

        if (type === 'protan' || type === 'deutan') {
            // 紅/綠色盲：檢測是否在紅/綠危險區間且色調相近
            const isRangeA = (hueA >= 0 && hueA <= 45) || (hueA >= 100 && hueA <= 160)
            const isRangeB = (hueB >= 0 && hueB <= 45) || (hueB >= 100 && hueB <= 160)
            const deltaTone = Math.abs(hctA.tone - hctB.tone)

            return isRangeA && isRangeB && deltaTone < 30.0
        } else {
            // 藍黃色盲
            const isRangeA = (hueA >= 180 && hueA <= 240) || (hueA >= 50 && hueA <= 90)
            const isRangeB = (hueB >= 180 && hueB <= 240) || (hueB >= 50 && hueB <= 90)
            const deltaTone = Math.abs(hctA.tone - hctB.tone)

            return isRangeA && isRangeB && deltaTone < 30.0
        }
    }

    /**
     * 自動避讓調整：當存在混淆風險時，強制拉開 Tone 明度差
     */
    static ensureToneDistinction(
        semanticColorArgb: number,
        backgroundColorArgb: number,
        minDeltaTone: number = 40.0
    ): number {
        const semHct = Hct.fromInt(semanticColorArgb)
        const bgHct = Hct.fromInt(backgroundColorArgb)

        const currentDelta = Math.abs(semHct.tone - bgHct.tone)
        if (currentDelta >= minDeltaTone) {
            return semanticColorArgb
        }

        // 當明度落差不足時，依據背景明度進行強制雙向拉開
        let adjustedTone: number
        if (bgHct.tone >= 50.0) {
            adjustedTone = Math.max(0, bgHct.tone - minDeltaTone)
        } else {
            adjustedTone = Math.min(100, bgHct.tone + minDeltaTone)
        }

        const adjustedHct = Hct.from(semHct.hue, semHct.chroma, adjustedTone)
        return adjustedHct.toInt()
    }
}
