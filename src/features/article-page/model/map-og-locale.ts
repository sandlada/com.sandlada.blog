const OG_LOCALE_MAP: Readonly<Record<string, string>> = {
    'zh-TW': 'zh_TW',
    'zh-Hant': 'zh_TW',
    'zh-CN': 'zh_CN',
    'zh-Hans': 'zh_CN',
    'en': 'en_US',
    'en-US': 'en_US',
    'en-GB': 'en_GB',
}

/**
 * Maps an article language tag to an OpenGraph locale string.
 */
export function mapOgLocale(language: string): string {
    return OG_LOCALE_MAP[language] ?? language.replace('-', '_')
}
