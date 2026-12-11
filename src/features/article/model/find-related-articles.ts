import type { ArticleEntry } from './types'

/**
 * Resolves the related article entries for a given article ID.
 */
export function findRelatedArticles(
    allArticles: readonly ArticleEntry[],
    articleId: string,
): ArticleEntry[] {
    if (!articleId) {
        throw new Error('articleId must be a non-empty string')
    }

    const byId = new Map(allArticles.map((article) => [article.data.id, article]))
    const current = byId.get(articleId)
    if (!current) {
        return []
    }

    return current.data.related
        .map((relatedId) => byId.get(relatedId))
        .filter((entry): entry is ArticleEntry => entry !== undefined)
}
