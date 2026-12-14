const LEGACY_LANGUAGE_MAP: Readonly<Record<string, string>> = {
    'simplified-chinese': 'zh-Hans',
    'traditional-chinese': 'zh-Hant',
    'english': 'en',
};

/**
 * Normalizes an article or layout language value into a valid BCP-47 tag
 * (e.g., `zh_Hant` -> `zh-Hant`, `simplified-chinese` -> `zh-Hans`).
 */
export function mapArticleLanguage(language: string): string {
    const trimmed = language.trim();
    if (!trimmed) {
        return 'zh-Hant';
    }
    const lower = trimmed.toLowerCase();
    if (lower in LEGACY_LANGUAGE_MAP) {
        return LEGACY_LANGUAGE_MAP[lower]!;
    }
    return trimmed.replaceAll('_', '-');
}

