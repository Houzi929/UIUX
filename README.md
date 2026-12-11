# 吴元畅 · UI/UX 设计师作品集

> 这是 `vibe coding` 的**副本**，原项目完整保留，可随时对比/回退。
> 页面结构：封面视频 → 个人介绍图 → 蓝色文件夹项目目录 → 三个项目展示 → 封底图。

## 页面结构（整页线性滚动，不做吸附翻屏）

| 区块 | 内容 |
| --- | --- |
| `#reel` 封面 | `public/assets/cover.mp4` 视频（1280×720 / 6.08s / 静音自动循环），`cover.webp` 作为加载海报；视频底部 AI 错字区域已裁掉，改用 `cover-labels.png` 显示正确标签 |
| `#profile` 个人介绍 | `0.0.png` 整页图（自我介绍 / 个人信息 / 经历 / 二维码） |
| `#projects` 项目目录 | 蓝色文件夹交互；所有设备统一一个文件夹展开 3 张项目卡，手机端横向整齐排列并加快动画 |
| `#unicus` UNICUS 独立站 | 左小节导航（13 条，吸顶）+ 右侧 13 张作品图连续下滑 |
| `#yixiaoyuan` 易校园 | 左小节导航（12 条，吸顶）+ 右侧 12 张作品图 |
| `#jd-back-to-school` 京东 | 左小节导航（11 条，吸顶）+ 右侧 11 张作品图 |
| `#contact` 封底 | `37.png` 整页图（感谢观看 / 联系方式） |

- 封面使用 MP4 视频静音自动循环播放；个人介绍、封底为整页图片；项目目录恢复为之前的蓝色文件夹交互。
- 项目顺序为 **UNICUS 独立站 → 易校园 → 京东**。所有设备统一一个蓝色文件夹，滚入视口后自动展开，也可以点击手动开合；点击卡片进入对应项目。手机端自动展开更快、卡片横向整齐铺开，不再拆成三个文件夹。
- **进入项目后没有任何文字介绍**：从第一张图开始直接铺图。
- 项目区的左导航由图片自动生成（一张图一个小节，标签取图注前 8 字），点击定位、滚动联动高亮。
- 左导航像飞书文档大纲：**在项目区间内吸顶**（`sticky`，高亮跟着换），离开该项目后随页面滚走；没有边框和底框。
- 作品图**按原始比例铺满右侧内容区**（宽度拉满、高度不限），像长图一样连续往下滚，右侧一直铺到屏幕边缘。
- 窄屏（<1024px）导航降级为顶部横向小标签，图片左右全宽铺满。
- 图片入场用苹果式的「浮起 + 轻微放大 + 去模糊」，进入视口时播放一次，相邻两张错峰 70ms（`index.css` 的 `shot-apple`）。

## 交互

- 右下角悬浮按钮：在某个项目展示区内时「回到项目」定位到该项目开头，不在项目区时「回到顶部」定位到页面最上面
- 键盘 ↑ / ↓ / PageUp / PageDown / 空格 翻一屏，Home / End 回首尾
- 带 hash 打开（刷新 / 分享链接）时定位到对应区块
- 项目区图片全部直接加载（不懒加载），保证锚点定位和滚动位置不跳动
- 封底显示累计访客数；只想看数字不产生新访问时，打开 `https://uiuxzp.netlify.app/api/visit?read=1`

## 本地预览

```bash
npm install
npm run dev     # 默认 http://localhost:5173
```

```bash
npm run build   # 生产构建
npm run preview # 预览构建结果
npm run assets  # 素材变更后重新压缩并自动重新嵌入水印
```

水印工具（详见下文「内容保护」）：

```bash
npm run watermark          # 给 public/assets 下所有 WebP 重新嵌入水印
npm run watermark:check    # 盲水印提取校验（前 6 张）
npm run watermark:attack   # 模拟缩放 + 二次压缩后的鲁棒性测试
npm run watermark:reveal <图片> <输出.png>   # 导出举证增强图
```

## 目录

```
src/data/site.js                ← 文案 + 图片/视频清单，改内容只改这里
src/pages/ScrollPage.jsx        ← 页面编排、键盘翻屏、hash 定位、悬浮跳转
src/sections/
  ReelScreen.jsx                ← 封面视频（poster 使用 cover.webp）
  ProfileScreen.jsx             ← 个人介绍整页图
  ProjectsScreen.jsx            ← 蓝色文件夹项目目录 + 项目卡片
  ProjectGallery.jsx            ← 项目展示区：左小节导航 + 右图片列表
  ContactSection.jsx            ← 封底整页图 + 访客数
src/components/
  ScreenShell.jsx               ← 整屏外壳（至少一屏高 + 下滑提示）
  Reveal.jsx                     ← 进入视口浮现
  Folder.jsx / Folder.css       ← 蓝色文件夹展开、卡片抽出与拖拽惯性交互
  VisitorCounter.jsx            ← 封底累计访客数
src/lib/visitCounter.js         ← 访客数上报（只上报一次，不采集 IP / 设备）
src/lib/protect.js              ← 静默劝阻层（禁图片右键/拖拽/长按/保存快捷键）
scripts/watermark.mjs          ← 盲水印 + 极淡平铺文字 + EXIF 版权元数据
scripts/watermark-cli.mjs      ← 水印批量/校验/举证命令
netlify/functions/visit.mjs     ← 访客计数接口，数据存 Netlify Blobs
netlify/edge-functions/guard-assets.js  ← 防盗链 / 限流守卫（/assets/*）
src/index.css                   ← .container-page / .screen-block / .screen-pad
```

`src/components/` 下仍保留原交互组件源码（BubbleMenu / BounceCards 等）；Folder 已重新用于项目目录页。

## 素材与性能

- 页面使用的 40 张高清 PNG（约 50MB）已压成 WebP（原约 4.83MB，嵌水印后约 5.87MB），保持原 1920 宽、质量 80/82
- 素材源为 `桌面/作品集/12.04`，按展示顺序连续编号：
  - 整页图：`0.0.0 → cover.webp`、`0.0 → profile.webp`、`0 → projects.webp`、`37 → back-cover.webp`
  - 项目图：独立站 `1～13 → 01～13.webp`、易校园 `14～25 → 14～25.webp`、京东 `26～36 → 26～36.webp`
- 封面视频为 `public/assets/cover.mp4`（约 1.8MB），原 `cover.webp` 保留作为 poster；运行 `npm run assets` 只重新生成 WebP，不会改动视频

### 素材缓存与更新（保证访客看到最新版本）

- **不要用 immutable**：早期 `/assets/*` 设过 `max-age=31536000, immutable`，导致素材换掉后老访客浏览器一年内都用旧图。现在 `netlify.toml` 改为 `Cache-Control` 与 `Netlify-CDN-Cache-Control` 都是 `public, max-age=0, must-revalidate`：每次带 ETag 复核，内容没变返回 304（几乎不耗流量），内容一变立刻拿新文件。
- **换素材记得递增版本号**：`src/data/site.js` 的 `ASSET_VERSION`（当前 `20261211b`）会给所有素材 URL 加 `?v=...`。旧访客浏览器里已缓存的 immutable 图片无法由服务器远程清除，换 URL 是唯一能让他们立即刷新的办法；改完 `npm run assets` 后把版本号 +1 再提交即可。
- 服务器无法主动清除访客浏览器缓存；本地自查可用 Ctrl+F5 强刷、无痕窗口，或 DevTools → Network → Disable cache。

## 访客计数

- 只统计**独立访客数**：按客户端 IP 去重（同一 IP 换浏览器、清 Cookie、无痕访问都只算 1 个）；搜索引擎和爬虫不计入。
- 只存 IP 的 SHA-256 哈希（加固定盐）用于去重，**不存明文 IP**；不采集设备、地理位置、姓名等信息，浏览器端只调用一次 `/api/visit`。
- 数据存在 Netlify Blobs 的 `portfolio-visits` store：`total` 为累计访客数，`day:YYYY-MM-DD` 为当日访客数，`ip:{hash}` 记录已见过的 IP。
- 只看数字不计数：访问 `https://uiuxzp.netlify.app/api/visit?read=1`，返回 `{"total":N,"today":M}`。
- 本地开发没有 Functions，前端会静默隐藏计数，不影响页面。

## 内容保护（访客基本无感）

采用「劝阻 + 溯源 + 访问控制 + 版权声明」四层，**不弹窗、不提示、不加可见遮罩**，正常浏览与交互完全不受影响。必须说明：**纯静态站点无法 100% 防下载**，浏览器能渲染的内容理论上都能被保存；这套方案的目标是抬高搬运门槛、让盗用可举证，而不是绝对阻止。

水印内容为**姓名 + 邮箱**：`吴元畅 WU YUANCHANG · 326099685@qq.com`。可见文字用「亮度自适应」方式叠加——亮背景压暗、暗背景提亮，恒定约 26/255 的对比差，因此白底页面和深色页面都能隐约读到，且不引入彩色、不遮挡画面内容；盲水印载荷与 EXIF Copyright/Artist 同步写入同样的姓名和邮箱。

| 层 | 实现 | 说明 |
| --- | --- | --- |
| ① 劝阻 | `src/lib/protect.js` + `index.css` | 只拦图片/视频上的右键、拖拽、选中、长按菜单，以及 Ctrl+S / Ctrl+U / F12 / PrintScreen；空白处右键仍可用，不影响翻译、复制链接等浏览器功能。调试时地址加 `?noprotect=1` 可临时停用 |
| ② 溯源 | `scripts/watermark.mjs` | 每张 WebP 内嵌三种标记：patchwork 盲水印（8×8 块组均值差编码，跳块嵌入 `stride=12`、`delta=24`）、亮度自适应斜向平铺文字（姓名 + 邮箱，白底/黑底均隐约可见，举证时增强对比度更清晰）、EXIF Copyright/Artist 元数据。40 张图合计 4.83MB → 5.87MB（约 +21%） |
| ③ 访问控制 | `netlify/edge-functions/guard-assets.js` | Edge Function 在 CDN 缓存前拦截 `/assets/*`：`Referer` 白名单（本站 / 部署预览 / 本地）、拒绝地址栏直接打开图片、拒绝命令行/爬虫直链、对可疑请求按 IP 哈希做 60 秒 300 次的限流（存在 `portfolio-guard` store）。**全程 fail-open**，任何异常都放行，不会让图片挂掉 |
| ④ 版权声明 | `index.html` / `public/robots.txt` | author / copyright meta、`noimageindex`、robots 声明权属与授权投诉邮箱 |

**举证流程**：拿到疑似盗用的图片 → `npm run watermark:check -- <图片>` 尝试还原盲水印文本；若对方做过缩放/二次压缩导致盲水印失效（块网格被打乱，预期内），用 `npm run watermark:reveal -- <图片> <输出.png>` 导出增强图，斜向重复的「吴元畅 WU YUANCHANG · 326099685@qq.com」文字仍可辨认，配合 EXIF 元数据作为权属证据。

**额度**：全部在 Netlify 免费计划内，无需新服务、无需信用卡，域名不变。Edge Function 每次 `/assets/*` 请求调用一次，正常浏览带合法 Referer 时零存储开销。

## 待确认（搜索 TODO）

- `contact.email` / `wechat` / `qq` / `phone`：旧数据仍留在 `site.js`，封底图里已写联系方式，复制交互已移除
- 项目里的 37.5% / 63.7% 等数据来自 OCR，需对照素材复核
