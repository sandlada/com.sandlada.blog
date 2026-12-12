import fs from 'node:fs/promises'
import type { ImageMetadata } from 'astro'
import sharp from 'sharp'

export interface LqipOptions {
    width?: number
    quality?: number
}

export type ImageMetadataWithFsPath = ImageMetadata & {
    fsPath?: string
}

const DEFAULT_LQIP_WIDTH = 24
const DEFAULT_LQIP_QUALITY = 20

const lqipCache = new Map<string, Promise<string | null>>()

/**
 * Resolves the local filesystem path for an Astro-imported image asset.
 */
export function resolveImageFsPath(image: ImageMetadataWithFsPath): string {
    if (typeof image.fsPath === 'string' && image.fsPath.length > 0) {
        return image.fsPath
    }

    if (image.src.startsWith('/@fs/')) {
        const withoutPrefix = image.src.slice('/@fs/'.length)
        const queryIndex = withoutPrefix.indexOf('?')
        return queryIndex === -1 ? withoutPrefix : withoutPrefix.slice(0, queryIndex)
    }

    throw new Error(`Unable to resolve local filesystem path for image "${image.src}".`)
}

/**
 * Generates an inline WebP base64 data URI placeholder from a local image file.
 */
export async function generateLqipFromFile(filePath: string, options: LqipOptions = {}): Promise<string> {
    const width = options.width ?? DEFAULT_LQIP_WIDTH
    const quality = options.quality ?? DEFAULT_LQIP_QUALITY

    if (!Number.isInteger(width) || width <= 0) {
        throw new Error(`LQIP width must be a positive integer, received ${width}.`)
    }
    if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
        throw new Error(`LQIP quality must be an integer between 1 and 100, received ${quality}.`)
    }

    const inputBuffer = await fs.readFile(filePath)
    const webpBuffer = await sharp(inputBuffer)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 4 })
        .toBuffer()

    return `data:image/webp;base64,${webpBuffer.toString('base64')}`
}

/**
 * Generates and caches a low-resolution WebP data URI for an Astro `ImageMetadata` object.
 * Returns `null` for vector SVG assets that do not require raster placeholders.
 */
export function getImageLqipDataUri(
    image: ImageMetadataWithFsPath,
    options: LqipOptions = {},
): Promise<string | null> {
    if (image.format === 'svg') {
        return Promise.resolve(null)
    }

    const filePath = resolveImageFsPath(image)
    const width = options.width ?? DEFAULT_LQIP_WIDTH
    const quality = options.quality ?? DEFAULT_LQIP_QUALITY
    const cacheKey = `${filePath}:${width}:${quality}`

    const cached = lqipCache.get(cacheKey)
    if (cached) {
        return cached
    }

    const pending = generateLqipFromFile(filePath, { width, quality })
    lqipCache.set(cacheKey, pending)
    return pending
}
