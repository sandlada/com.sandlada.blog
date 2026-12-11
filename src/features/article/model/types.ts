import type { CollectionEntry } from 'astro:content'
import type { TArticle } from '@/content.config'

export type ArticleEntry = CollectionEntry<'articles'>

export type ArticleReferenceInput = TArticle['references'][number]

export type ResolvedReference =
    | { readonly kind: 'internal'; readonly id: string; readonly article: ArticleEntry }
    | { readonly kind: 'unresolved-internal'; readonly id: string }
    | { readonly kind: 'external'; readonly url: string }
