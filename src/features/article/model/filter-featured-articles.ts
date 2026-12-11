import type { ArticleEntry } from './types'

/**
 * Filters articles to those marked featured.
 */
export function filterFeaturedArticles(articles: readonly ArticleEntry[]): ArticleEntry[] {
    return articles.filter((article) => article.data.status.isFeatured)
}
