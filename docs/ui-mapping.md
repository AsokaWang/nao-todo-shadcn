# NueUI → shadcn-vue 组件映射（P1 全量替换基线）

依据上游 v1.22.4 实际用量统计（195 个 `.vue`，约 1300 处 NueUI 标签）。

| 原组件 | 用量 | shadcn-vue / 方案 | 备注 |
| --- | --- | --- | --- |
| `nue-div` / `nue-text` | 378 / 311 | 原生 `div` / `p` / `span` + Tailwind | 纯容器，重写时做语义化 |
| `nue-button` | 233 | `Button` | 映射 variant / size |
| `nue-icon` | 59 | `lucide-vue-next` | 图标语义逐一映射，禁止复制滴答资产 |
| `nue-input` / `nue-textarea` | 35 / 10 | `Input` / `Textarea` | 表单统一走 shadcn Form |
| `nue-select` / `nue-select-option` | 7 / 13 | `Select` | — |
| `nue-checkbox` / `nue-checkbox-group` | 6 / 2 | `Checkbox` + 自建分组 | — |
| `nue-switch` | 9 | `Switch` | — |
| `nue-dropdown` / `nue-dropdown-item` | 27 / 14 | `DropdownMenu` | 含动作菜单 |
| `nue-dialog` | 26 | `Dialog` / `AlertDialog` | 危险动作走 `AlertDialog` |
| `nue-empty` | 21 | 自建 `EmptyState` | shadcn 无内置空态 |
| `nue-tooltip` | 18 | `Tooltip` | — |
| `nue-link` | 16 | 原生 `a` + `Button asChild` | 保留路由链接语义 |
| `nue-container/main/content/header/footer/aside` | 34 / 34 / 33 / 14 / 6 / 3 | 原生语义布局 + Tailwind | 无 1:1 组件，按新设计重搭外壳 |
| `nue-date-picker` | 10 | `Calendar` + `Popover` | 组合式实现 |
| `nue-drawer` | 6 | `Sheet` | 移动端抽屉 |
| `nue-progress` | 5 | `Progress` | — |
| `nue-button-group` | 5 | `ToggleGroup` 或 `Button` 组合 | — |
| `nue-avatar` / `nue-badge` | 5 / 3 | `Avatar` / `Badge` | — |
| `nue-separator` | 2 | `Separator` | — |
| `nue-table` | 1 | `Table` | — |
| `nue-scroll-bar` | 1 | `ScrollArea` | — |
| `nue-collapse` / `nue-collapse-item` | 3 / 3 | `Accordion` / `Collapsible` | — |
| `nue-infinite-scroll` | 3 | 自建 `IntersectionObserver` 封装 | 逻辑可复用，UI 重写 |
| `NueMessage` / `NueConfirm` / `NuePrompt` | 直接 import | `Sonner` + `AlertDialog` + `Dialog` | 统一 feedback 层 |
| `nue-loading` | 1 | `Skeleton` / `Spinner` | 并入 `LoadingError` 新实现 |

## 需自建、无现成 shadcn 对等件

- 布局外壳：响应式侧栏、安全区、容器系统
- 状态组件：`EmptyState`、`LoadingError`（三态 + 恢复动作）
- 交互组件：`SegmentedSwitch`、`Pager`、`SmartList`、`ComboBox`、`InfiniteScroll`
- 反馈层：`Message` / `Confirm` / `Prompt` 统一封装
- 业务展示件（上游 `shared/components` 37 个）：任务基础/状态/优先级/日期信息、标签色点/选择器、清单卡片/看板、评论行/创建器等；逻辑可复用，展示层全部重写
- 图标体系：iconfont → lucide + 项目自有图标；不复用滴答清单图标资产
