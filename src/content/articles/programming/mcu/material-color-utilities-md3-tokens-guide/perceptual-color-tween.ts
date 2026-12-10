import {
    Hct,
    hexFromArgb
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 感知均勻色彩補間器
 */
export class PerceptualColorTween {
    /**
     * 生成基於 CSS oklch 插值的方法字串
     */
    static getCssTransitionRule(property: string, durationMs: number = 300): string {
        return `${property} ${durationMs}ms cubic-bezier(0.4, 0, 0.2, 1)`
    }

    /**
     * 在 HCT 空間中鎖定 Tone 與 Chroma 進行色相角度最短路徑補間
     * @param fromHct 起始 HCT 色彩
     * @param toHct 目標 HCT 色彩
     * @param progress 插值進度 (0.0 ~ 1.0)
     * @returns 插值後的 32 位 ARGB 整數
     */
    static interpolateHct(fromHct: Hct, toHct: Hct, progress: number): number {
        const t = Math.max(0.0, Math.min(1.0, progress))

        // 計算色相最短角旋轉路徑
        let deltaHue = (toHct.hue - fromHct.hue) % 360
        if (deltaHue > 180) {
            deltaHue -= 360
        } else if (deltaHue < -180) {
            deltaHue += 360
        }

        const interpolatedHue = (fromHct.hue + deltaHue * t + 360) % 360
        const interpolatedChroma = fromHct.chroma + (toHct.chroma - fromHct.chroma) * t
        const interpolatedTone = fromHct.tone + (toHct.tone - fromHct.tone) * t

        const resultHct = Hct.from(interpolatedHue, interpolatedChroma, interpolatedTone)
        return resultHct.toInt()
    }
}
