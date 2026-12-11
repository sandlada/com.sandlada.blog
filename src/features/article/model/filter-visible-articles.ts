import type { ArticleEntry } from './types'

/**
 * Filters articles to those marked visible.
 */
export function filterVisibleArticles(articles: readonly ArticleEntry[]): ArticleEntry[] {
    return articles.filter((article) => article.data.status.isVisible)
}
