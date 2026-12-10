import {
    QuantizerCelebi
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 雙階段混合顏色量化引擎
 * 选型：QuantizerCelebi 內部集成 Wu 快速直方圖粗篩與 Wsmeans (Celebi K-Means) 精煉
 */
export class DualStageQuantizer {
    /**
     * 執行 Wu 空間粗篩與 Celebi K-Means 聚類
     * @param pixelBuffer 32 位 ARGB 像素陣列
     * @param maxColors 聚類目標最大顏色簇數量
     * @returns 顏色直方圖映射表 (ARGB 整數 -> 出現權重/頻次)
     */
    static quantize(pixelBuffer: Uint32Array, maxColors: number = 128): Map<number, number> {
        if (pixelBuffer.length === 0) {
            return new Map<number, number>()
        }

        // QuantizerCelebi.quantize 自動執行 Wu 空間切分與 Wsmeans K-Means 迭代
        return QuantizerCelebi.quantize(pixelBuffer as unknown as number[], maxColors)
    }
}
