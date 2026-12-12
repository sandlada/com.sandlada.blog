import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
    generateLqipFromFile,
    getImageLqipDataUri,
    resolveImageFsPath,
    type ImageMetadataWithFsPath,
} from '../../src/shared/media/generate-lqip'

describe('generate-lqip', () => {
    let tempDir = ''
    let samplePngPath = ''

    beforeAll(async () => {
        tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lqip-test-'))
        samplePngPath = path.join(tempDir, 'sample.png')
        await sharp({
            create: {
                width: 120,
                height: 60,
                channels: 3,
                background: { r: 32, g: 128, b: 192 },
            },
        })
            .png()
            .toFile(samplePngPath)
    })

    afterAll(async () => {
        if (tempDir) {
            await fs.rm(tempDir, { recursive: true, force: true })
        }
    })

    it('resolves fsPath from ImageMetadata or /@fs/ dev URLs', () => {
        expect(
            resolveImageFsPath({
                src: '/_astro/cover.webp',
                width: 1280,
                height: 640,
                format: 'png',
                fsPath: samplePngPath,
            }),
        ).toBe(samplePngPath)

        expect(
            resolveImageFsPath({
                src: '/@fs/E:/projects/sample.png?origWidth=120',
                width: 120,
                height: 60,
                format: 'png',
            }),
        ).toBe('E:/projects/sample.png')
    })

    it('fails fast when local path cannot be resolved', () => {
        expect(() =>
            resolveImageFsPath({
                src: '/_astro/unknown.webp',
                width: 100,
                height: 100,
                format: 'png',
            }),
        ).toThrow()
    })

    it('generates a compact WebP base64 data URI with Sharp', async () => {
        const dataUri = await generateLqipFromFile(samplePngPath, { width: 24, quality: 20 })
        expect(dataUri.startsWith('data:image/webp;base64,')).toBe(true)

        const base64 = dataUri.slice('data:image/webp;base64,'.length)
        const metadata = await sharp(Buffer.from(base64, 'base64')).metadata()
        expect(metadata.format).toBe('webp')
        expect(metadata.width).toBe(24)
        expect(metadata.height).toBe(12)
    })

    it('skips SVG assets and caches raster LQIP results', async () => {
        const svgMeta: ImageMetadataWithFsPath = {
            src: '/icon.svg',
            width: 48,
            height: 48,
            format: 'svg',
        }
        expect(await getImageLqipDataUri(svgMeta)).toBeNull()

        const rasterMeta: ImageMetadataWithFsPath = {
            src: '/_astro/sample.webp',
            width: 120,
            height: 60,
            format: 'png',
            fsPath: samplePngPath,
        }
        const first = await getImageLqipDataUri(rasterMeta)
        const second = await getImageLqipDataUri(rasterMeta)
        expect(first).toBe(second)
        expect(first?.startsWith('data:image/webp;base64,')).toBe(true)
    })
})
