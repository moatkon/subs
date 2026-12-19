# Moatkon’s Sub

[我的订阅账本](https://subs.moatkon.com/) 是一个用 Astro、TypeScript 和 Markdown 搭建的静态站点。首页直接输出订阅清单，浏览器负责更新到期状态、搜索、排序和切换视图。

## 本地运行

```sh
npm install
npm run dev
```

运行 `npm run build` 生成 `dist/`，再用 `npm run preview` 检查生产构建。站点域名和根路径由 `astro.config.mjs` 指定，规范链接和分享链接都读取同一配置。

## 维护订阅

在 `src/content/subscriptions/` 下为每个订阅保存一个 Markdown 文件。例如：

```yaml
---
title: 示例服务
service: 服务提供商
price: 120
currency: CNY
billingCycle: yearly
nextBillingDate: 2027-12-31
category: 工具
website: https://example.com
isActive: true
---
```

- 到期日使用 `YYYY-MM-DD`。续费后手动更新日期并重新构建。日期过后记录仍显示，停用时将 `isActive` 设为 `false`。
- `website` 为可选的公开续费地址。页面及公开仓库均可能被索引，请勿写入私人凭据、令牌或私密账单。
- `category` 为「域名」时归入域名，「租赁」或「房贷」归入生活开支，其余归入数字服务。修改分组、汇率及周期换算请看 `src/lib/ledger.ts`。
- `billingCycle` 支持 `weekly`、`monthly`、`quarterly`、`half-yearly`、`yearly`。金额为每个周期的价格，周付按每年 52 周折算。
- 月均支出包含所有启用记录，包括日期已过的项目。人民币直接计入，美元按 7.2 元估算，其他币种保留原价并排除在合计之外。
- 到期状态按上海自然日计算，包含今天及未来 7 天。关闭 JavaScript 时显示构建日的状态，订阅和续费链接仍可阅读。

## 页面和素材

- `src/pages/index.astro` 负责账本、个人介绍及外链，`src/lib/controls.ts` 处理筛选、排序、分享和弹窗。只有视图偏好保存在浏览器本地。
- `src/components/Naonao.astro` 使用 `public/naonao.webp` 和 `public/meadow.png`。点击闹闹会依次切换坐姿、歪头、睡觉和正面笑脸。四个姿势共用一张透明图。
- 分享预览图是独立的 `public/share.png`，不含金额。更换品牌或域名时需同步更新。

## 许可证

MIT License
