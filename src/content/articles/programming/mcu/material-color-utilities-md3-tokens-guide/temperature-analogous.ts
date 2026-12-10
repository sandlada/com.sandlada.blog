import {
    Hct,
    TemperatureCache
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 温度学色彩推演器
 * 封装 TemperatureCache 的 analogous/complement，对应大纲 3.3 Variant 矩阵常数来源
 */
export class TemperatureAnalogous {
    /**
     * 基于 inputHct 的温度缓存获取类比色阵列
     */
    static analogous(hct: Hct, count = 5, divisions = 12): Hct[] {
        const cache = new TemperatureCache(hct)
        return cache.analogous(count, divisions)
    }

    /**
     * 获取互补色（冷暖对立最远端）
     */
    static complement(hct: Hct): Hct {
        const cache = new TemperatureCache(hct)
        return cache.complement
    }

    /**
     * 计算原始温度值
     */
    static rawTemperature(hct: Hct): number {
        return TemperatureCache.rawTemperature(hct)
    }

    /**
     * 相对温度 0-1（CAM16 熱力學梯度，analogous/complement 基礎）
     * 兼容不同 MCU 版本：優先 getter，無則回退 rawTemperature 歸一化
     */
    static relativeTemperature(hct: Hct): number {
        const cache = new TemperatureCache(hct) as unknown as Record<string, unknown>
        const getter = cache['relativeTemperature']
        if (typeof getter === 'number') return getter as number
        if (typeof getter === 'function') {
            try {
                return (getter as (h: Hct) => number).call(cache, hct) as unknown as number
            } catch {
                // fallthrough
            }
        }
        return TemperatureCache.rawTemperature(hct) / 100
    }
}
