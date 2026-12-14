/**
 * 构建：宿主半 = 普通 ESM；客户端半 = 单个 CJS 包，外面裹 __ModuleLoader__.load 握手。
 * 与 dsh-notification 同法：@deepseek-ai/* 与 react 全 external（由 profile 的 node_modules
 * 与应用自带模块系统提供），产物 lib/ 是要入库的构建产物（RULES A2）。
 */
import { build } from 'esbuild'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

mkdirSync('lib', { recursive: true })

const dshExternal = ['@deepseek-ai/cordis', '@deepseek-ai/dsh-*']

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'lib/index.js',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: ['node22'],
  sourcemap: true,
  external: dshExternal,
  logLevel: 'info',
})

await build({
  entryPoints: ['src/client/index.ts'],
  outfile: 'lib/client.js',
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: ['es2022'],
  sourcemap: true,
  jsx: 'automatic',
  external: [...dshExternal, 'react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'scheduler'],
  banner: {
    // module id = 裸包名：宿主按 `'<包名>/client'` 去 require，id 带后缀会解析不到。
    js: "window.__ModuleLoader__.load({ id: 'dsh-pin-turn', factory: (require) => { var module = { exports: {} }; var exports = module.exports;",
  },
  footer: {
    js: 'return module.exports; } });',
  },
  logLevel: 'info',
})

// 声明产物（lib/types）是 package.json exports 里 types 字段的落点：经 Node 直接跑 tsc，
// .bin 的 shim 是 POSIX 脚本，本机不可直接执行（同 dsh-notification 的处理）。
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json'], { stdio: 'inherit' })
