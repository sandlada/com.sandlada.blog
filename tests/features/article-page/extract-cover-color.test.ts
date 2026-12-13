import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
    extractCoverColor,
    extractCoverColorFromFile,
    resolveCoverImageFsPath,
} from '../../../src/features/article-page/model/extract-cover-color'
import type { ImageMetadataWithFsPath } from '../../../src/shared/media/generate-lqip'

describe('extract-cover-color', () => {
    let tempDir = ''
    let vibrantBluePngPath = ''
    let transparentPngPath = ''
    let sampleSvgPath = ''

    beforeAll(async () => {
        tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cover-color-test-'))

        vibrantBluePngPath = path.join(tempDir, 'blue.png')
        await sharp({
            create: {
                width: 160,
                height: 80,
                channels: 3,
                background: { r: 24, g: 112, b: 224 },
            },
        })
            .png()
            .toFile(vibrantBluePngPath)

        transparentPngPath = path.join(tempDir, 'transparent.png')
        await sharp({
            create: {
                width: 32,
                height: 32,
                channels: 4,
                background: { r: 0, g: 0, b: 0, alpha: 0 },
            },
        })
            .png()
            .toFile(transparentPngPath)

        sampleSvgPath = path.join(tempDir, 'cover.svg')
        await fs.writeFile(sampleSvgPath, '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>', 'utf8')
    })

    afterAll(async () => {
        if (tempDir) {
            await fs.rm(tempDir, { recursive: true, force: true })
        }
    })

    it('extracts a valid ARGB source color from a raster PNG file', async () => {
        const argb = await extractCoverColorFromFile(vibrantBluePngPath)
        expect(typeof argb).toBe('number')
        expect(Number.isInteger(argb)).toBe(true)
        // Alpha channel should be opaque (0xff) and blue channel dominant
        const alpha = ((argb as number) >>> 24) & 0xff
        const red = ((argb as number) >>> 16) & 0xff
        const blue = (argb as number) & 0xff
        expect(alpha).toBe(255)
        expect(blue).toBeGreaterThan(red)
    })

    it('returns null for SVG files, missing paths, empty strings, and transparent images', async () => {
        expect(await extractCoverColorFromFile(sampleSvgPath)).toBeNull()
        expect(await extractCoverColorFromFile(path.join(tempDir, 'does-not-exist.png'))).toBeNull()
        expect(await extractCoverColorFromFile('')).toBeNull()
        expect(await extractCoverColorFromFile(null)).toBeNull()
        expect(await extractCoverColorFromFile(transparentPngPath)).toBeNull()
    })

    it('resolves fsPath and /@fs/ URLs and returns null for unresolvable metadata', () => {
        expect(
            resolveCoverImageFsPath({
                src: '/_astro/blue.webp',
                width: 160,
                height: 80,
                format: 'png',
                fsPath: vibrantBluePngPath,
            }),
        ).toBe(vibrantBluePngPath)

        expect(
            resolveCoverImageFsPath({
                src: `/@fs/${vibrantBluePngPath}?origWidth=160`,
                width: 160,
                height: 80,
                format: 'png',
            }),
        ).toBe(vibrantBluePngPath)

        expect(
            resolveCoverImageFsPath({
                src: '/_astro/unknown.webp',
                width: 100,
                height: 100,
                format: 'png',
            }),
        ).toBeNull()

        expect(resolveCoverImageFsPath(null)).toBeNull()
    })

    it('skips SVG and null metadata, and caches extracted cover colors', async () => {
        expect(await extractCoverColor(null)).toBeNull()
        expect(await extractCoverColor(undefined)).toBeNull()

        const svgMeta: ImageMetadataWithFsPath = {
            src: '/cover.svg',
            width: 100,
            height: 100,
            format: 'svg',
            fsPath: sampleSvgPath,
        }
        expect(await extractCoverColor(svgMeta)).toBeNull()

        const rasterMeta: ImageMetadataWithFsPath = {
            src: '/_astro/blue.webp',
            width: 160,
            height: 80,
            format: 'png',
            fsPath: vibrantBluePngPath,
        }
        const first = await extractCoverColor(rasterMeta)
        const second = await extractCoverColor(rasterMeta)
        expect(first).not.toBeNull()
        expect(first).toBe(second)
    })
})
