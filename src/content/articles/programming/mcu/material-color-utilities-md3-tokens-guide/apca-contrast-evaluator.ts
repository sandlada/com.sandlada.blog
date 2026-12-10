import {
    redFromArgb,
    greenFromArgb,
    blueFromArgb,
    argbFromHex
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * APCA (Advanced Perceptual Contrast Algorithm) 對比度求解器
 */
export class ApcaContrastEvaluator {
    // sRGB 伽馬加權係數
    private static readonly R_COEFF = 0.2126729
    private static readonly G_COEFF = 0.7151522
    private static readonly B_COEFF = 0.0721750

    /**
     * 計算 32 位 ARGB 色彩的 APCA 輝度 (Y)
     */
    static getApcaLuminance(argb: number): number {
        const r = Math.pow(redFromArgb(argb) / 255.0, 2.4)
        const g = Math.pow(greenFromArgb(argb) / 255.0, 2.4)
        const b = Math.pow(blueFromArgb(argb) / 255.0, 2.4)
        return this.R_COEFF * r + this.G_COEFF * g + this.B_COEFF * b
    }

    /**
     * 計算前景色與背景色的 APCA 對比度值 Lc
     * @returns Lc 數值 (-108 至 +106)，正值表示淺底暗字，負值表示深底亮字
     */
    static calculateLc(textArgb: number, bgArgb: number): number {
        const yTxt = this.getApcaLuminance(textArgb)
        const yBg = this.getApcaLuminance(bgArgb)

        // 軟閾值鉗制 (Soft clamp for low luminance)
        const txtClamped = yTxt > 0.022 ? yTxt : yTxt + Math.pow(0.022 - yTxt, 1.414)
        const bgClamped = yBg > 0.022 ? yBg : yBg + Math.pow(0.022 - yBg, 1.414)

        if (Math.abs(bgClamped - txtClamped) < 0.0005) {
            return 0.0
        }

        let lc: number
        if (bgClamped > txtClamped) {
            // 淺底暗字 (Dark text on light background)
            const sapc = (Math.pow(bgClamped, 0.56) - Math.pow(txtClamped, 0.57)) * 1.14
            lc = sapc < 0.1 ? 0 : (sapc - 0.027) * 100
        } else {
            // 深底亮字 (Light text on dark background)
            const sapc = (Math.pow(bgClamped, 0.65) - Math.pow(txtClamped, 0.62)) * 1.14
            lc = sapc > -0.1 ? 0 : (sapc + 0.027) * 100
        }

        return Number(lc.toFixed(2))
    }

    /**
     * 驗證 APCA 對比度是否滿足給定排版等級
     * Lc >= 60: 大標題 / 粗體
     * Lc >= 75: 正文文本 (16px 常規)
     * Lc >= 90: 小字體 / 精細排版 (14px 以下)
     */
    static checkApcaCompliance(textHex: string, bgHex: string, minLc: number = 75): boolean {
        const textArgb = argbFromHex(textHex)
        const bgArgb = argbFromHex(bgHex)
        const lc = Math.abs(this.calculateLc(textArgb, bgArgb))
        return lc >= minLc
    }
}
