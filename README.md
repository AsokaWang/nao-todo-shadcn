# nao-todo-shadcn

仿照 [nao-todo](https://github.com/Nathan3303/nao-todo) 的独立 Web 重做工程：Vue 3 + Vite 7 + Tailwind v4 + shadcn-vue（copy-in）。上游保持只读，复用 `domain-*` / `kernel` / `infrastructure` 源码闭包，重写展示层。

- 上游版本与复制范围：见 `UPSTREAM.md`
- 架构决策：`docs/adr/0001-independent-web-project.md`
- 组件映射基线：`docs/ui-mapping.md`

## 快速开始

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build
pnpm verify     # install --frozen-lockfile + no-nue-ui + typecheck + test + build + license
```

## 门禁

- `pnpm check:no-nue-ui`：源码、锁文件、构建产物不得出现 `nue-ui`
- `pnpm license:check`：LICENSE、UPSTREAM、包 license 校验
- `pnpm typecheck` / `pnpm test` / `pnpm build`

## 状态

S2：`/auth/signin|signup|checkin` 三路由已接通真实 AuthUseCase（同源 `/api`），登录页按 M2 v1.1 实现；注册页含邀请码字段（后端契约待接入）。任务工作台按 P0 后续批次实现。

开发约束：Vite dev 只绑 `127.0.0.1:5199`，`/api` 与 `/static/uploads` 代理到 `127.0.0.1:3302`；生产 OpenResty 需配置 `try_files $uri $uri/ /index.html`（history 路由）。
