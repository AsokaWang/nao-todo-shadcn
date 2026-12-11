# UPSTREAM

本工程是 `nao-todo` Web 端的独立重做版本，原仓保持只读。

## 上游

- URL: https://github.com/Nathan3303/nao-todo
- Commit: `ed74ff05eacef76e3b9f54d68b353ce5e2421bb5`
- Version: `1.22.4`
- License: MIT（见根目录 `LICENSE`）

## 复制的包（未修改源码）

- `packages/kernel`
- `packages/shared`（**剔除** `shared/components/**`）
- `packages/domain-base`
- `packages/domain-built-in-project`
- `packages/domain-identity`
- `packages/domain-pomodoro`
- `packages/domain-project`
- `packages/domain-tag`
- `packages/domain-task`
- `packages/infrastructure`

> 字体不复制、不引入 Poppins：按设计 M2 v1 使用系统字体栈（含 PingFang SC / Microsoft YaHei / Noto Sans SC）。

## 复制时做的修改

- 删除 `packages/shared/components/**`：全部 NueUI 依赖集中在此目录，不进入新工程。
- 删除所有 `__tests__/**`：其中的跨目录断言依赖上游 `apps/web`、`packages/presentation`，不适用于独立工程。
- 不复制各包 `tsconfig.json`：统一使用根 `tsconfig.json` 的 paths/类型配置。
- 不复制 `packages/presentation*`、`apps/web`、`apps/desktop`：展示层重写，不继承 NueUI。
- 给缺少 `license` 字段的 `packages/domain-*` 补写 `"license": "MIT"`（仅元数据，代码未改）。
- 复制包的业务源码未做任何修改。

## 第三方依赖补齐

复制包原先依赖上游根级隐式依赖，新工程改为显式声明：

- 根：`vue`、`vue-router`、`vue-i18n`、`pinia`、`axios`、`dayjs`、`dexie`、`nanoid`
- 新 UI 层：`tailwindcss@4`、`@tailwindcss/vite`、`reka-ui`、`class-variance-authority`、`clsx`、`tailwind-merge`、`lucide-vue-next`、`tw-animate-css`
- 类型工具链：`typescript@5.9.3` + `vue-tsc@3.4.1`（上游 5.4.5 无法识别复制代码中的泛型 `Uint8Array<ArrayBuffer>` 与推断类型谓词；仅升级工具链，未改业务源码）
- 运行时类型：`@types/node@24.19.5`（匹配服务器 Node 24.x，并满足 vitest 5 peer）

## 同步策略

- 上游按 commit 固定，不做自动跟随。
- 需要同步时：对比上游对应包与本地副本，逐文件 review 后手动合并，并更新本文件中的 commit。

## Node

- 上游要求 Node `>=24.20.0`；本工程实测在 `24.16.0` 可完成 install/build，`engines` 暂定 `>=24.16`。若后续构建失败，优先升级 Node。
