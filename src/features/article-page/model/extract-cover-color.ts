import fs from 'node:fs/promises'
import path from 'node:path'
import { QuantizerCelebi, Score } from '@material/material-color-utilities'
import sharp from 'sharp'
import type { ImageMetadataWithFsPath } from '../../../shared/media/generate-lqip'

const SAMPLE_MAX_DIMENSION = 64
const MAX_QUANTIZER_COLORS = 128

const coverColorCache = new Map<string, Promise<number | null>>()

/**
 * Resolves the local filesystem path for an Astro-imported image asset,
 * returning `null` when no local path can be determined.
 */
export function resolveCoverImageFsPath(image: ImageMetadataWithFsPath | null | undefined): string | null {
    if (!image) {
        return null
    }

    if (typeof image.fsPath === 'string' && image.fsPath.length > 0) {
        return image.fsPath
    }

    if (typeof image.src === 'string' && image.src.startsWith('/@fs/')) {
        const withoutPrefix = image.src.slice('/@fs/'.length)
        const queryIndex = withoutPrefix.indexOf('?')
        const resolved = queryIndex === -1 ? withoutPrefix : withoutPrefix.slice(0, queryIndex)
        return resolved.length > 0 ? resolved : null
    }

    return null
}

function rgbaBufferToOpaqueArgbPixels(data: Buffer): number[] {
    const pixels: number[] = []
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const a = data[i + 3]
        if (r === undefined || g === undefined || b === undefined || a === undefined || a < 255) {
            continue
        }
        const argb = ((255 << 24) | ((r & 255) << 16) | ((g & 255) << 8) | (b & 255)) >>> 0
        pixels.push(argb)
    }
    return pixels
}

/**
 * Extracts a Material 3 source color (ARGB integer) from a local raster image file.
 * Downscales to at most 64x64 RGBA before quantization for fast build-time execution.
 * Returns `null` for SVG assets, missing/unreadable files, or fully transparent images.
 */
export async function extractCoverColorFromFile(filePath: string | null | undefined): Promise<number | null> {
    if (typeof filePath !== 'string' || filePath.trim().length === 0) {
        return null
    }

    if (path.extname(filePath).toLowerCase() === '.svg') {
        return null
    }

    let inputBuffer: Buffer
    try {
        inputBuffer = await fs.readFile(filePath)
    } catch {
        return null
    }

    try {
        const { data } = await sharp(inputBuffer)
            .rotate()
            .resize({
                width: SAMPLE_MAX_DIMENSION,
                height: SAMPLE_MAX_DIMENSION,
                fit: 'inside',
                withoutEnlargement: true,
            })
            .ensureAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true })

        const pixels = rgbaBufferToOpaqueArgbPixels(data)
        if (pixels.length === 0) {
            return null
        }

        const quantized = QuantizerCelebi.quantize(pixels, MAX_QUANTIZER_COLORS)
        const ranked = Score.score(quantized)
        return ranked[0] ?? null
    } catch {
        return null
    }
}

/**
 * Extracts and caches the Material 3 source color (ARGB integer) for an Astro `ImageMetadata` cover.
 * Gracefully returns `null` for nullish inputs, SVG assets, or unresolvable paths.
 */
export function extractCoverColor(image: ImageMetadataWithFsPath | null | undefined): Promise<number | null> {
    if (!image || image.format === 'svg') {
        return Promise.resolve(null)
    }

    const filePath = resolveCoverImageFsPath(image)
    if (!filePath) {
        return Promise.resolve(null)
    }

    const cached = coverColorCache.get(filePath)
    if (cached) {
        return cached
    }

    const pending = extractCoverColorFromFile(filePath)
    coverColorCache.set(filePath, pending)
    return pending
}
