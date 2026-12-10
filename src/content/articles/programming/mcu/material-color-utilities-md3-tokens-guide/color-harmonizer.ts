import {
    Blend,
    Hct,
    hexFromArgb,
    argbFromHex
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 色彩調和（Harmonization）計算內核
 */
export class ColorHarmonizer {
    /**
     * 對業務自定義顏色與主種子色執行 CAM16 向量調和
     * @param designColorArgb 自定義設計色彩 (32 位 ARGB)
     * @param sourceColorArgb 基礎主種子色彩 (32 位 ARGB)
     * @returns 調和後的 32 位 ARGB 色彩
     */
    static harmonize(designColorArgb: number, sourceColorArgb: number): number {
        return Blend.harmonize(designColorArgb, sourceColorArgb)
    }

    /**
     * 比較調和前後的 HCT 坐標變化與色相旋轉角度
     */
    static inspectHarmonization(
        designHex: string,
        sourceHex: string
    ): {
        original: { hex: string; hue: number; chroma: number; tone: number }
        harmonized: { hex: string; hue: number; chroma: number; tone: number }
        hueDelta: number
    } {
        const designArgb = argbFromHex(designHex)
        const sourceArgb = argbFromHex(sourceHex)
        const harmonizedArgb = this.harmonize(designArgb, sourceArgb)

        const origHct = Hct.fromInt(designArgb)
        const harmHct = Hct.fromInt(harmonizedArgb)

        const hueDelta = Math.abs(harmHct.hue - origHct.hue)

        return {
            original: {
                hex: designHex,
                hue: origHct.hue,
                chroma: origHct.chroma,
                tone: origHct.tone
            },
            harmonized: {
                hex: hexFromArgb(harmonizedArgb),
                hue: harmHct.hue,
                chroma: harmHct.chroma,
                tone: harmHct.tone
            },
            hueDelta
        }
    }
}
