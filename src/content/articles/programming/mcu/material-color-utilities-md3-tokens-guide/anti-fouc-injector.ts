/**
 * 原生防閃爍（Anti-FOUC）與 Constructed Stylesheets 注入器
 */
export class AntiFoucInjector {
    private static sheet: CSSStyleSheet | null = null

    /**
     * 生成放置於 HTML <head> 內部的微型同步阻塞防閃爍腳本
     */
    static getHeadScript(): string {
        return `
<script>
(function() {
  try {
    const savedTheme = localStorage.getItem('app-theme-color')
    const isDark = localStorage.getItem('app-theme-mode') === 'dark' ||
      (!localStorage.getItem('app-theme-mode') && window.matchMedia('(prefers-color-scheme: dark)').matches)
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  } catch (e) {}
})()
</script>
`.trim()
    }

    /**
     * 利用 Constructed Stylesheets 實現微秒級零重排樣式熱替換
     */
    static injectAdoptedCss(cssText: string): void {
        if ('adoptedStyleSheets' in document && typeof CSSStyleSheet !== 'undefined') {
            try {
                if (!this.sheet) {
                    this.sheet = new CSSStyleSheet()
                    document.adoptedStyleSheets = [...document.adoptedStyleSheets, this.sheet]
                }
                this.sheet.replaceSync(cssText)
            } catch {
                // replaceSync 同步抛异常时回退至 style 标签
                let fallbackTag = document.getElementById('anti-fouc-fallback-theme') as HTMLStyleElement | null
                if (!fallbackTag) {
                    fallbackTag = document.createElement('style')
                    fallbackTag.id = 'anti-fouc-fallback-theme'
                    document.head.appendChild(fallbackTag)
                }
                fallbackTag.textContent = cssText
            }
            return
        } else {
            // 降級方案：<style> 標籤注入
            let styleTag = document.getElementById('anti-fouc-fallback-theme') as HTMLStyleElement | null
            if (!styleTag) {
                styleTag = document.createElement('style')
                styleTag.id = 'anti-fouc-fallback-theme'
                document.head.appendChild(styleTag)
            }
            styleTag.textContent = cssText
        }
    }
}
