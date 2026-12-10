/**
 * 現代 View Transitions 圓形漣漪擴散（Circular Reveal）動效調度器
 */
export class CircularRevealTransition {
    private static isTransitioning = false
    private static activeAnimation: Animation | null = null

    /**
     * 計算點擊坐標到視窗四角的最遠距離（外接圓半徑）
     */
    static calculateMaxRadius(x: number, y: number, width: number = typeof window !== 'undefined' ? window.innerWidth : 0, height: number = typeof window !== 'undefined' ? window.innerHeight : 0): number {
        const maxX = Math.max(x, width - x)
        const maxY = Math.max(y, height - y)
        return Math.hypot(maxX, maxY)
    }

    /**
     * 執行圓形擴散主題切換動效（含併發防抖與 Abort 守衛）
     * @param clickEvent 觸發事件（用於提取坐標）
     * @param updateCallback 主題狀態變更回調
     */
    static async startReveal(
        clickEvent: MouseEvent | { clientX: number; clientY: number },
        updateCallback: () => void | Promise<void>
    ): Promise<void> {
        const x = clickEvent.clientX
        const y = clickEvent.clientY

        if (typeof document === 'undefined' || !document.startViewTransition) {
            await updateCallback()
            return
        }

        // 併發防抖守衛：若上一次過渡尚未結束，同步執行回調並返回，避免多實例競爭引發 AbortError 崩潰
        if (this.isTransitioning) {
            await updateCallback()
            return
        }

        this.isTransitioning = true

        try {
            const endRadius = this.calculateMaxRadius(x, y)

            const transition = document.startViewTransition(async () => {
                await updateCallback()
            })

            await transition.ready

            if (this.activeAnimation) {
                try {
                    this.activeAnimation.cancel()
                } catch {
                    // 忽略舊動畫取消異常
                }
                this.activeAnimation = null
            }

            // 在 ::view-transition-new(root) 偽元素上應用圓形裁切擴散動畫
            const anim = document.documentElement.animate(
                {
                    clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${endRadius}px at ${x}px ${y}px)`
                    ]
                },
                {
                    duration: 450,
                    easing: 'cubic-bezier(0.05, 0.7, 0.1, 1.0)',
                    pseudoElement: '::view-transition-new(root)',
                    fill: 'forwards'
                }
            )
            this.activeAnimation = anim

            await Promise.allSettled([anim.finished, transition.finished])
        } catch {
            await updateCallback()
        } finally {
            this.activeAnimation = null
            this.isTransitioning = false
        }
    }
}
