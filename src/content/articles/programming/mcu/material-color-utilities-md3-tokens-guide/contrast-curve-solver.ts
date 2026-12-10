// @ts-ignore
import { ContrastCurve } from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 對比度曲線真實 API 封裝
 * 對應 MDX 3.2，展示 ContrastCurve 四錨點分段線性求值與 DynamicColor 內的真實用法
 */
export class ContrastCurveSolver {
    /**
     * 構造標準四點對比度曲線
     * low: c=-1.0, normal: c=0.0, medium: c=0.5, high: c=1.0
     */
    static createCurve(low: number, normal: number, medium: number, high: number): ContrastCurve {
        return new ContrastCurve(low, normal, medium, high)
    }

    /**
     * 對給定對比度等級插值求值，返回目標對比度比值
     * 真實 DynamicColor 內部會以此比值呼叫 Contrast.lighter/darker 試探 Tone，直至滿足比值
     */
    static getContrast(curve: ContrastCurve, contrastLevel: number): number {
        return curve.get(contrastLevel)
    }

    /**
     * 範例：以 contrastLevel 解析比值（對應 contrast-curve-solver.ts 在 DynamicColor 中的真實鏈路）
     * MD3 預設語義：isBackground=false 節點會以 background.getTone() 為基準，用目標比值反推前景 Tone
     */
    static resolveExample(): { curve: ContrastCurve; atNormal: number; atMedium: number; atHigh: number } {
        const curve = new ContrastCurve(3.0, 4.5, 7.0, 11.0)
        return {
            curve,
            atNormal: curve.get(0.0),
            atMedium: curve.get(0.5),
            atHigh: curve.get(1.0)
        }
    }
}
