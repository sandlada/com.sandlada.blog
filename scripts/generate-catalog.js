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
 * 去除 YAML 字串外層引號並處理跳脫字元
 * @param {string} raw
 * @returns {string}
 */
function unquoteYamlString(raw) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
        return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    }
    if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
        return trimmed.slice(1, -1).replace(/''/g, "'");
    }
    return trimmed;
}

/**
 * 移除引號外的 YAML 行內註解
 * @param {string} line
 * @returns {string}
 */
function stripYamlComment(line) {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === "'" && !inDouble) {
            inSingle = !inSingle;
        } else if (ch === '"' && !inSingle && line[i - 1] !== '\\') {
            inDouble = !inDouble;
        } else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
            return line.slice(0, i);
        }
    }
    return line;
}

/**
 * 解析 YAML 行內陣列（例如 ["a", "b"]）
 * @param {string} raw
 * @returns {string[]}
 */
function parseInlineArray(raw) {
    const inner = raw.slice(1, -1).trim();
    if (!inner) {
        return [];
    }
    const items = [];
    let current = '';
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < inner.length; i++) {
        const ch = inner[i];
        if (ch === "'" && !inDouble) {
            inSingle = !inSingle;
            current += ch;
        } else if (ch === '"' && !inSingle && inner[i - 1] !== '\\') {
            inDouble = !inDouble;
            current += ch;
        } else if (ch === ',' && !inSingle && !inDouble) {
            const val = unquoteYamlString(current);
            if (val) {
                items.push(val);
            }
            current = '';
        } else {
            current += ch;
        }
    }
    const last = unquoteYamlString(current);
    if (last) {
        items.push(last);
    }
    return items;
}

/**
 * 解析 YAML Frontmatter 為結構化物件（支援巢狀物件與多行陣列）
 * @param {string} fm
 * @returns {Record<string, unknown>}
 */
function parseYamlFrontmatter(fm) {
    /** @type {Record<string, unknown>} */
    const data = {};
    let currentTopKey = null;

    for (const rawLine of fm.split(/\r?\n/)) {
        const cleaned = stripYamlComment(rawLine).replace(/\s+$/, '');
        if (!cleaned.trim()) {
            continue;
        }

        const indentMatch = cleaned.match(/^(\s*)/);
        const indent = indentMatch ? indentMatch[1].length : 0;
        const trimmed = cleaned.trim();

        if (indent === 0) {
            const keyMatch = trimmed.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
            if (!keyMatch) {
                currentTopKey = null;
                continue;
            }
            const [, key, rawVal] = keyMatch;
            currentTopKey = key;
            const val = rawVal.trim();
            if (!val) {
                continue;
            }
            data[key] = val.startsWith('[') && val.endsWith(']')
                ? parseInlineArray(val)
                : unquoteYamlString(val);
        } else if (currentTopKey) {
            if (trimmed.startsWith('- ')) {
                if (!Array.isArray(data[currentTopKey])) {
                    data[currentTopKey] = [];
                }
                /** @type {string[]} */ (data[currentTopKey]).push(unquoteYamlString(trimmed.slice(2)));
                continue;
            }

            const subMatch = trimmed.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
            if (subMatch) {
                const [, subKey, rawSubVal] = subMatch;
                if (typeof data[currentTopKey] !== 'object' || data[currentTopKey] === null || Array.isArray(data[currentTopKey])) {
                    data[currentTopKey] = {};
                }
                const subVal = rawSubVal.trim();
                if (subVal) {
                    /** @type {Record<string, unknown>} */ (data[currentTopKey])[subKey] =
                        subVal.startsWith('[') && subVal.endsWith(']')
                            ? parseInlineArray(subVal)
                            : unquoteYamlString(subVal);
                }
            }
        }
    }

    return data;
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

    const parsed = parseYamlFrontmatter(frontmatterMatch[1]);
    const meta = typeof parsed.meta === 'object' && parsed.meta !== null && !Array.isArray(parsed.meta)
        ? /** @type {Record<string, unknown>} */ (parsed.meta)
        : null;

    const rawTitle = meta && typeof meta.title === 'string'
        ? meta.title
        : (typeof parsed.title === 'string' ? parsed.title : '');
    const rawId = typeof parsed.id === 'string' ? parsed.id : '';
    const rawCategory = Array.isArray(parsed.category)
        ? parsed.category.map((s) => String(s).trim()).filter(Boolean).join(' / ')
        : (typeof parsed.category === 'string' ? parsed.category : '');

    return {
        title: rawTitle.trim() || '未命名文章',
        id: rawId.trim() || '-',
        category: rawCategory || '-',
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
