import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginBabel } from '@rsbuild/plugin-babel';
import { pluginStyledComponents } from '@rsbuild/plugin-styled-components';
import { pluginSass } from '@rsbuild/plugin-sass';
import { pluginNodePolyfill } from '@rsbuild/plugin-node-polyfill';
import { pluginRemoteImages } from './plugins/remote-images/index.mjs';

const require = createRequire(import.meta.url);
const swaggerUiDir = path.dirname(require.resolve('swagger-ui-react'));
const swaggerImmutable = require.resolve('immutable', { paths: [swaggerUiDir] });

const codemirrorUtilsDir = fileURLToPath(new URL('./src/utils/codemirror/', import.meta.url));
const generatedScriptApiManifest = path.join(codemirrorUtilsDir, 'generated', 'script-api-manifest.json');
const hasGeneratedScriptApiManifest = fs.existsSync(generatedScriptApiManifest);
if (!hasGeneratedScriptApiManifest && process.env.NODE_ENV === 'production') {
  throw new Error(`Missing ${generatedScriptApiManifest}. Run \`npm run generate:script-api-manifest\` from the repo root before a production build.`);
}
const scriptApiManifest = hasGeneratedScriptApiManifest
  ? generatedScriptApiManifest
  : path.join(codemirrorUtilsDir, 'script-api-manifest.empty.json');

const remoteImageDomains = (process.env.BRUNO_REMOTE_IMAGE_DOMAINS || 'd3icksk7srk4uh.cloudfront.net')
  .split(',')
  .map((d) => d.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [
    pluginNodePolyfill(),
    pluginReact(),
    pluginStyledComponents(),
    pluginSass(),
    pluginBabel({
      include: /\.(?:js|jsx|tsx)$/,
      babelLoaderOptions(opts) {
        opts.plugins?.unshift('babel-plugin-react-compiler');
      }
    }),
    pluginRemoteImages({
      domains: remoteImageDomains,
      include: [/\.md$/]
    })
  ],
  source: {
    define: {
      __BRUNO_BENCHMARK__: JSON.stringify(process.env.BRUNO_BENCHMARK === 'true')
    },
    tsconfigPath: './jsconfig.json', // Specifies the path to the JavaScript/TypeScript configuration file,
    exclude: [
      '**/test-utils/**',
      '**/*.test.*',
      '**/*.spec.*'
    ],
  },
  resolve: {
    // swagger-ui-react nests immutable@3 (CJS default export). sass hoists
    // immutable@5 to the repo root, which dropped that default; redux-immutable
    // is also hoisted there, so without this alias it loads v5 and crashes.
    alias: {
      immutable$: swaggerImmutable,
      'script-api-manifest$': scriptApiManifest
    }
  },
  html: {
    title: '探云 API',
    // 运行时中文翻译引擎。必须是普通脚本（不加 defer）且排在业务 bundle 之前
    // 执行：它靠劫持 DOM 写入接口（textContent / setAttribute / createTextNode）
    // 在 React 渲染时就把文案换成中文，晚于 React 装载就只能靠 MutationObserver
    // 兜底，首屏会闪英文。
    // 源文件：src/i18n/runtime/i18n-runtime.js，由 scripts/sync-i18n-runtime.mjs 同步到 public/。
    // 用 append:false 而非 prepend：rsbuild 的 HtmlTag 类型只有 append，prepend 是无效
    // 字段会被静默忽略，回落 append:true 排到 head 末尾（v2.0.0 即此形态）。
    // 注：src 虽写 './static/js/i18n.js'，rsbuild 用 posix.join(assetPrefix, url) 拼接，
    // 产物会规范化成 'static/js/i18n.js'；file:// 下两者等价，不必纠正。
    tags: [
      { tag: 'script', attrs: { src: './static/js/i18n.js' }, head: true, append: false }
    ]
  },
  // 产物由 Electron 以 file:// 打开（见 bruno-electron/src/utils/trusted-url.js）。
  // 默认 assetPrefix 是 '/'，在 file:// 下会解析成盘符根目录，导致
  // ERR_FILE_NOT_FOUND 白屏。必须是相对前缀。
  output: {
    assetPrefix: './'
  },
  tools: {
    rspack: {
      module: {
        parser: {
          javascript: {
            // This loads the JavaScript contents from a library along with the main JavaScript bundle.
            dynamicImportMode: "eager",
          },
        }
      },
      ignoreWarnings: [
        (warning) => warning.message.includes('Critical dependency: the request of a dependency is an expression') && warning?.moduleDescriptor?.name?.includes('flow-parser')
      ],
      // Add externals configuration to exclude Node.js libraries
      externals: {
        // List specific Node.js modules you want to exclude
        // Format: 'module-name': 'commonjs module-name'
        'node:worker_threads': 'commonjs worker_threads',
        // 'path': 'commonjs path'
      },
      optimization: {
        splitChunks: {
          cacheGroups: {
            // CodeMirror's modes/addons/themes + codemirror-graphql are all
            // required upfront (pages/Bruno/index.js) but rarely change —
            // pulling them into their own initial chunk lets the browser
            // fetch it in parallel with the main bundle instead of inflating
            // one monolithic file.
            codemirror: {
              test: /[\\/]node_modules[\\/]codemirror(-.*)?[\\/]/,
              name: 'lib-codemirror',
              chunks: 'all',
              priority: 10
            }
          }
        }
      }
    },
  }
});