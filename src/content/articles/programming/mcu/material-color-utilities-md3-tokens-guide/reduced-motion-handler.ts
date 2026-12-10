/**
 * 動態偏好防禦器（prefers-reduced-motion）
 */
export class ReducedMotionHandler {
    /**
     * 檢測當前環境是否啟用了減少動態效果偏好
     */
    static isReducedMotion(): boolean {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return false
        }
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    }

    /**
     * 包裝主題切換執行邏輯，自動適配動態減弱
     */
    static async executeAdaptiveTransition(
        animatedFn: () => Promise<void>,
        instantFn: () => Promise<void> | void
    ): Promise<void> {
        if (this.isReducedMotion()) {
            await instantFn()
        } else {
            await animatedFn()
        }
    }
}
