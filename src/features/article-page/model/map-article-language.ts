const LANGUAGE_MAP: Readonly<Record<string, 'simplified-chinese' | 'traditional-chinese' | 'english'>> = {
    'zh-Hans': 'simplified-chinese',
    'zh-Hant': 'traditional-chinese',
    'en': 'english',
}

/**
 * Maps an article BCP-47 language tag to the layout's internal language identifier.
 */
export function mapArticleLanguage(language: string): string {
    return LANGUAGE_MAP[language] ?? language
}
