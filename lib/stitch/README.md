# Stitch 导出 → React Native 对照说明

## 流程

1. 将 Stitch **`.zip`** 解压到仓库 [`项目开发/工程开发/stitch-export/`](../../../项目开发/工程开发/stitch-export/)（见该目录 `README.md`）。
2. 在 zip 内找到页面级入口（如 `App.tsx`、路由页、`pages/*`），按 **ScreenID** 与 Expo Router 路由对应：

| 策划 / Stitch ScreenID | Expo 路由（当前工程） |
|------------------------|----------------------|
| Onboarding | `app/onboarding/index.tsx` |
| Home | `app/(tabs)/index.tsx` |
| Growth | `app/(tabs)/growth.tsx` |
| Square | `app/(tabs)/square.tsx` |
| Tasks | `app/(tabs)/tasks.tsx` |
| Profile | `app/(tabs)/profile.tsx` |
| 委托进行中 | `app/demo-task.tsx`（示例，可拆分为正式 task 流） |

3. **不要**直接运行 Stitch 的 Web 依赖；只借鉴 **DOM 层级 → RN `View` 嵌套**、**间距与字号 → `OckiTheme`**。
4. 样式在 RN 侧用 `StyleSheet` + `Flexbox` 重写；图标用 `@expo/vector-icons` 或后续替换为品牌资源。

## 设计令牌

统一从 `@/constants/OckiTheme` 引用，与 [OCKI-V1-UIUX设计需求-Stitch输入.md](../../../项目开发/OCKI-V1-UIUX设计需求-Stitch输入.md) 同步更新。

## 组件库（策划 §四）

建议在 `components/ui/` 下逐步实现：`PrimaryButton`（已有）、`TaskCard`、`TopStatusBar` 等，避免在页面内堆叠重复样式。
