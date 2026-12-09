# learning-space

基于 React + TypeScript + Vite 的模块化学习空间，已配置 Tailwind CSS（`@tailwindcss/vite`）、React Router、Three.js 与 React Three Fiber/Drei。

## 项目结构

- `src/modules/home`：3D 门户首页
- `src/modules/reader`：AI 陪读
- `src/modules/knowledge`：知识库
- `src/modules/dashboard`：工作台
- `src/modules/focus`：番茄钟
- `src/modules/study`：学科自学平台与学科配置
- `src/components`：公共组件
- `src/store`：数据层（预留）

## 开发

```bash
npm install
npm run dev
```

## 新增学科

只需在 `src/modules/study/subjects.ts` 的 `subjects` 数组中添加一项，包含 `id`、`name`、`icon`、`color` 和 `description`。学科选择页、学科路由和学科页面会自动使用该配置。
