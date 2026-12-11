# CI 与本地验收入口

所有命令在工程根执行（Node >= 24.16、pnpm 11）：

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
# 对比度审计（pair 表为单一事实来源；低于阈值 exit 1）
pnpm contrast:audit
```

聚合入口以 `pnpm verify` 为准（前端负责把 `contrast:audit` 接入 verify 链尾）。

发布产物：`app/dist/`。生产由 OpenResty 托管静态目录，`/api` 与 `/static/uploads/` 同源反代到后端。
