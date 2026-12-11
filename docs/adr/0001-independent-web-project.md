# ADR 0001：独立 Web 工程与复用边界

- 状态：已采纳（项目评审通过）
- 日期：2026-12-11
- 关联：ADR-01（架构师提议）、S0 兼容性 spike、P0/P1 范围 v0.2

## 背景

owner 要求仿照 `nao-todo` 新建独立工程，用 shadcn-vue + 滴答清单设计语言重做 Web 端并发布；原项目代码保持不变。

上游是 pnpm monorepo（Vue 3 + Vite+ + NueUI + DDD 分层）。`domain-*`、`kernel`、`infrastructure` 与 UI 无关，可复用；`presentation`、`presentation-identity`、`shared/components` 与 NueUI 强耦合，不复用。

私有包使用 `workspace:*`，无法按包名从独立工程安装，因此必须复制依赖闭包。

## 决策

1. 新建独立工程根 `nao-todo-shadcn/`，拥有自己的 pnpm workspace、lockfile、构建配置与产物；原仓只读。
2. 复制 `kernel`、`shared`（剔除 `components`）、`domain-*`、`infrastructure` 的源码闭包，逐包补齐第三方依赖；记录上游 URL/commit/复制范围/修改。
3. 不复用 `presentation*` 与 `shared/components`；应用装配（认证、请求器、仓储、Pinia、路由、i18n）在新工程显式完成。
4. 构建使用纯 Vite 7 + `@tailwindcss/vite` + Tailwind v4 + shadcn-vue（copy-in），不引入 Vite+。
5. NueUI 不得进入源码、锁文件或构建产物；由门禁脚本检查。
6. Node `engines: >=24.16`（服务器现装版本）；上游要求的 24.20 仅记录在 `UPSTREAM.md`。
7. P0 先打通登录 + 任务 CRUD + 清单 + 持久化，再按产品范围扩展。
8. 路由使用 `createWebHistory`；生产 OpenResty 必须加 `try_files $uri $uri/ /index.html`，深链刷新不得 404。
9. 开发服务器只绑 `127.0.0.1:5199`，`/api` 与 `/static/uploads` 经 Vite proxy 到 `127.0.0.1:3302`；生产同源反代，开发/生产口径一致。

## 目录

```text
nao-todo-shadcn/
  app/                  # Vue 入口、路由、页面、主题、i18n
  app/src/components/ui # shadcn-vue copy-in 组件
  packages/             # 复制的上游包及依赖闭包
  docs/                 # ADR、组件映射
  scripts/              # 门禁脚本
  pnpm-workspace.yaml
  package.json / pnpm-lock.yaml
```

## 后果

- 正面：原仓零改动；新工程可独立安装、构建、发布；UI 层完全脱离 NueUI。
- 负面：上游补丁需要手动同步；复制包与新 UI 层之间存在版本漂移风险，需要 `UPSTREAM.md` 与门禁维护。
- 约束：Tailwind v4 浏览器基线为 Safari 16.4+ / Chrome 111+，发布前由 owner 确认；暂不承诺 iOS 15。
