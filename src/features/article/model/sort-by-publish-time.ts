import type { ArticleEntry } from './types'

/**
 * Returns a new array of articles sorted by publish date descending without mutating the input.
 */
export function sortByPublishTime(articles: readonly ArticleEntry[]): ArticleEntry[] {
    return [...articles].sort(
        (a, b) => b.data.meta.publishedAt.valueOf() - a.data.meta.publishedAt.valueOf(),
    )
}
