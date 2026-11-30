#!/usr/bin/env node
/**
 * 把运行时中文翻译引擎与其词典同步到 public/static/js/i18n.js。
 *
 * 为什么需要这一步：引擎要在 React bundle 之前加载（见 rsbuild.config.mjs 的
 * html.tags），只能作为静态资源直接下发，不能参与模块打包——打包会改变加载顺序，
 * 且引擎本身是 IIFE，不依赖任何模块。
 *
 * 词典源：src/i18n/runtime/dict-zh-CN.json
 * 引擎源：src/i18n/runtime/i18n-runtime.js（由 build_i18n.py 生成）
 *
 * 改动词典后执行：node scripts/sync-i18n-runtime.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, '..');
const src = path.join(appRoot, 'src/i18n/runtime/i18n-runtime.js');
const dstDir = path.join(appRoot, 'public/static/js');
const dst = path.join(dstDir, 'i18n.js');

if (!fs.existsSync(src)) {
  console.error(`[i18n] 引擎源文件不存在: ${src}`);
  process.exit(1);
}
fs.mkdirSync(dstDir, { recursive: true });
fs.copyFileSync(src, dst);

const size = fs.statSync(dst).size;
console.log(`[i18n] 已同步 -> ${path.relative(appRoot, dst)} (${size} 字节)`);
