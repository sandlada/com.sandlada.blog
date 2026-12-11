import { sortByPublishTime } from './sort-by-publish-time'
import type { ArticleEntry } from './types'

/**
 * Returns the latest N articles ordered by publish date descending.
 */
export function getLatestArticles(articles: readonly ArticleEntry[], count: number): ArticleEntry[] {
    if (!Number.isInteger(count) || count < 0) {
        throw new RangeError(`Expected non-negative integer count, received: ${count}`)
    }
    return sortByPublishTime(articles).slice(0, count)
}
