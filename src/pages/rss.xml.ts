import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { getAllArticles } from '../features/article/data/get-all-articles'
import { filterVisibleArticles } from '../features/article/model/filter-visible-articles'
import { sortByPublishTime } from '../features/article/model/sort-by-publish-time'

export async function GET(context: APIContext) {
    if (!context.site) {
        throw new Error('Astro site configuration is required to generate the RSS feed.')
    }

    const articles = sortByPublishTime(filterVisibleArticles(await getAllArticles()))

    return rss({
        title: "Kai Orion's Blog",
        description:
            'A blog focusing on front-end development and personal hobbies. Study notes, hobbies and interests!',
        site: context.site,
        items: articles.map((article) => ({
            title: article.data.meta.title,
            description: article.data.meta.description,
            pubDate: article.data.meta.publishedAt,
            link: `/article/${article.data.id}/`,
            categories: [...article.data.category],
            author: article.data.meta.authors.join(', '),
        })),
    })
}
