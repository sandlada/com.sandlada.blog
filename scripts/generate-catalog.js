import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 獲取當前工作目錄與基礎路徑
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

/**
 * 配置項
 */
const CONFIG = {
    articlesDir: path.join(PROJECT_ROOT, 'src', 'content', 'articles'),
    outputFile: path.join(PROJECT_ROOT, 'CATALOG.md'),
    extensions: ['.md', '.mdx'],
};

/**
 * 遞歸獲取指定目錄下的所有文章檔案
 * @param {string} dir
 * @returns {string[]} 檔案絕對路徑清單
 */
function getAllArticleFiles(dir) {
    let results = [];
    if (!fs.existsSync(dir)) {
        return results;
    }

    const list = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of list) {
        const fullPath = path.join(dir, item.name);
        if (item.isDirectory()) {
            results = results.concat(getAllArticleFiles(fullPath));
        } else if (item.isFile() && CONFIG.extensions.includes(path.extname(item.name).toLowerCase())) {
            results.push(fullPath);
        }
    }
    return results;
}

/**
 * 解析 Frontmatter 中的特定欄位（純原生無額外依賴）
 * @param {string} content
 * @returns {{ title: string, id: string, category: string }}
 */
function parseFrontmatter(content) {
    const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!frontmatterMatch) {
        return { title: '未命名文章', id: '', category: '' };
    }

    const fm = frontmatterMatch[1];

    // 匹配 title (優先匹配 meta.title 或頂層 title)
    const titleMatch = fm.match(/^\s*title:\s*(?:"([^"]*)"|'([^']*)'|(.*))$/m);
    let title = '';
    if (titleMatch) {
        title = (titleMatch[1] ?? titleMatch[2] ?? titleMatch[3] ?? '').trim();
    }

    // 匹配 id
    const idMatch = fm.match(/^\s*id:\s*(?:"([^"]*)"|'([^']*)'|(.*))$/m);
    let id = '';
    if (idMatch) {
        id = (idMatch[1] ?? idMatch[2] ?? idMatch[3] ?? '').trim();
    }

    // 匹配 category
    const categoryMatch = fm.match(/^\s*category:\s*\[(.*?)\]/m);
    let category = '';
    if (categoryMatch) {
        category = categoryMatch[1]
            .split(',')
            .map((s) => s.replace(/['"\s]/g, ''))
            .filter(Boolean)
            .join(' / ');
    }

    return {
        title: title || '未命名文章',
        id: id || '-',
        category: category || '-',
    };
}

/**
 * 生成 Markdown 格式目錄表格
 * @param {Array<{ title: string, id: string, category: string, relativePath: string }>} articles
 * @returns {string}
 */
function generateMarkdownTable(articles) {
    const header = [
        '# 文章目錄 (Articles Catalog)',
        '',
        `> 本文件由腳本自動生成，共收錄 **${articles.length}** 篇文章。`,
        '',
        '| # | 標題 | 分類 | 文章 ID | 檔案路徑 |',
        '| :-: | :-- | :-- | :-- | :-- |',
    ];

    const rows = articles.map((article, index) => {
        const titleCell = article.title.replace(/\|/g, '\\|');
        const pathCell = `[\`${article.relativePath}\`](./${article.relativePath})`;
        const idCell = article.id !== '-' ? `\`${article.id}\`` : '-';
        return `| ${index + 1} | ${titleCell} | ${article.category} | ${idCell} | ${pathCell} |`;
    });

    return [...header, ...rows, ''].join('\n');
}

/**
 * 主執行函數
 */
export async function generateCatalog() {
    console.log(`[Catalog] 開始掃描文章目錄: ${CONFIG.articlesDir}`);
    const files = getAllArticleFiles(CONFIG.articlesDir);

    const articles = files.map((filePath) => {
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = parseFrontmatter(content);
        const relativePath = path.relative(PROJECT_ROOT, filePath).replace(/\\/g, '/');

        return {
            ...parsed,
            relativePath,
            fullPath: filePath,
        };
    });

    // 依相對路徑排序
    articles.sort((a, b) => a.relativePath.localeCompare(b.relativePath));

    const markdown = generateMarkdownTable(articles);
    fs.writeFileSync(CONFIG.outputFile, markdown, 'utf-8');

    console.log(`[Catalog] 成功生成 ${articles.length} 篇文章目錄 -> ${CONFIG.outputFile}`);
}

// 支援直接執行
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    generateCatalog().catch((err) => {
        console.error('[Catalog] 生成失敗:', err);
        process.exit(1);
    });
}
