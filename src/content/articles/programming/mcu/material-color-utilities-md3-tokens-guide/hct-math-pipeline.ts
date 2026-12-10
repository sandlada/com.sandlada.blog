import {
    Hct,
    argbFromHex,
    hexFromArgb,
    alphaFromArgb,
    redFromArgb,
    greenFromArgb,
    blueFromArgb,
    argbFromRgb
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 32 位 ARGB 整數算子集合
 * 聚合说明：本文件聚合 1.1 ARGB 位算子与 1.2 HCT 求解二职责，对应大纲 1.2-1.3，
 * 保持单文件以降低索引成本，若后续正文超限可拆为 argb-bitwise.ts / hct-solver.ts
 */
export class ArgbBitwise {
    /**
     * 從 32 位 ARGB 整數中提取 Alpha 通道 (0-255)
     */
    static getAlpha(argb: number): number {
        return (argb >>> 24) & 0xff
    }

    /**
     * 從 32 位 ARGB 整數中提取 Red 通道 (0-255)
     */
    static getRed(argb: number): number {
        return (argb >>> 16) & 0xff
    }

    /**
     * 從 32 位 ARGB 整數中提取 Green 通道 (0-255)
     */
    static getGreen(argb: number): number {
        return (argb >>> 8) & 0xff
    }

    /**
     * 從 32 位 ARGB 整數中提取 Blue 通道 (0-255)
     */
    static getBlue(argb: number): number {
        return argb & 0xff
    }

    /**
     * 打包 RGBA 通道為 32 位 ARGB 整數
     */
    static pack(r: number, g: number, b: number, a: number = 255): number {
        return (((a & 0xff) << 24) | ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff)) >>> 0
    }

    /**
     * 線性 sRGB 亮度計算 (CIELAB L* 基礎)
     */
    static sRgbToLinear(channel: number): number {
        const normalized = channel / 255.0
        return normalized <= 0.04045
            ? normalized / 12.92
            : Math.pow((normalized + 0.055) / 1.055, 2.4)
    }
}

/**
 * HCT 坐標解算與感知對比度防禦器
 */
export class HctCoordinateSolver {
    /**
     * 構造 HCT 實例
     */
    static solve(hue: number, chroma: number, tone: number): Hct {
        return Hct.from(hue, chroma, tone)
    }

    /**
     * 計算兩個 Tone 之間的感知對比度落差
     */
    static getToneDelta(toneA: number, toneB: number): number {
        return Math.abs(toneA - toneB)
    }

    /**
     * 驗證對比度是否滿足給定 WCAG 級別不變量
     */
    static meetsContrastLevel(
        toneA: number,
        toneB: number,
        level: 'UI_3_0' | 'AA_4_5' | 'AAA_7_0'
    ): boolean {
        const delta = this.getToneDelta(toneA, toneB)
        switch (level) {
            case 'UI_3_0':
                return delta >= 40.0
            case 'AA_4_5':
                return delta >= 50.0
            case 'AAA_7_0':
                return delta >= 70.0
            default:
                return false
        }
    }

    /**
     * 動態 Tone 避讓：確保前景色與背景色具備足夠 Delta Tone
     */
    static clampForegroundTone(bgTone: number, targetDelta: number = 50.0): number {
        if (bgTone >= 50.0) {
            const desired = bgTone - targetDelta
            return desired >= 0 ? desired : 0
        } else {
            const desired = bgTone + targetDelta
            return desired <= 100 ? desired : 100
        }
    }

    /**
     * 映射 HCT 坐標至 CSS Display-P3 與 OKLCH 字串
     * 警告：此為示意近似，不可直接用於生產廣色域。
     * display-p3 軌需經 sRGB linear → XYZ → P3 矩陣正確轉換，否則視覺等同 sRGB；
     * oklch 軌需經 Oklab 轉換，Tone/Chroma 線性縮放僅為演示。
     * 真實轉換請使用 colorjs.io 或 culori 完成，參見 https://colorjs.io/docs/gamut-mapping
     */
    static toModernCssGamut(hct: Hct): { displayP3: string; oklch: string } {
        const argb = hct.toInt()
        const r = ArgbBitwise.getRed(argb) / 255.0
        const g = ArgbBitwise.getGreen(argb) / 255.0
        const b = ArgbBitwise.getBlue(argb) / 255.0

        // 警告：以下僅為演示近似，生產請走 colorjs.io sRGB→P3 矩陣
        // OKLCH 近似映射：L 映射 Tone (0~1), C 映射 Chroma (歸一化), H 映射 Hue
        const oklchL = (hct.tone / 100).toFixed(4)
        const oklchC = (hct.chroma / 150).toFixed(4)
        const oklchH = hct.hue.toFixed(2)

        return {
            displayP3: `color(display-p3 ${r.toFixed(4)} ${g.toFixed(4)} ${b.toFixed(4)})`,
            oklch: `oklch(${oklchL} ${oklchC} ${oklchH})`
        }
    }
}
