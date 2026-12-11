import { getCollection } from 'astro:content'
import type { ArticleEntry } from '../model/types'

/**
 * Fetches all article entries from the Astro content collection boundary.
 */
export function getAllArticles(): Promise<ArticleEntry[]> {
    return getCollection('articles')
}
