# 个人主页 · GitHub Pages

一个可以直接部署到 GitHub Pages 的单页个人主页：**零构建、零依赖、纯静态**，开箱即可上线。

> **当前状态：已部署** → 线上地址 <https://astroxleduo.github.io/homepage/> ｜ 仓库 `Astroxleduo/homepage`（发布方式：main 分支 / 根目录自动构建）

- 页面结构：个人简介（含头像）、技能标签、项目展示、经历 / GitHub 贡献、联系方式与社交链接
- 设计：极简排版、响应式（手机 / 平板 / 桌面）、浅色 + 深色主题（跟随系统，可手动切换）
- 体验：滚动入场动效、导航高亮、复制邮箱、回到顶部，并完整支持键盘导航与 `prefers-reduced-motion`
- SEO：标题 / 描述 / Open Graph / Twitter Card / JSON-LD 结构化数据

---

## 一、快速开始

```bash
git clone https://github.com/<你的用户名>/<仓库名>.git
cd <仓库名>

# 本地预览（任选一种）
python -m http.server 8000
# 或 npx serve .
```

打开 <http://localhost:8000> 即可。目录结构：

```
.
├── index.html                 # 全部页面内容（个人信息都在这里改）
├── 404.html                   # 404 页面（内联样式，防止子路径下样式丢失）
├── robots.txt
├── .nojekyll                  # 跳过 Jekyll 处理，确保静态资源原样发布
├── CNAME.example              # 自定义域名示例（改完重命名为 CNAME）
├── assets/
│   ├── css/style.css          # 设计令牌 + 全部样式
│   ├── js/main.js             # 主题切换、菜单、滚动动效、GitHub 统计
│   └── img/
│       ├── avatar.svg         # 头像占位图
│       ├── favicon.svg        # 站点图标
│       └── og-cover.png       # 社交分享封面（1200×630）
└── .github/workflows/deploy-pages.yml   # 可选：用 Actions 发布
```

---

## 二、部署到 GitHub Pages

有两种官方支持的方式，**二选一**即可，不要同时配置。

### 方式 A：从分支发布（推荐，最简单）

1. 新建仓库并推送代码：
   ```bash
   git init -b main
   git add .
   git commit -m "feat: personal homepage"
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 打开仓库 → **Settings** → 左侧 **Pages**
3. **Build and deployment** → Source 选择 **Deploy from a branch**
4. Branch 选 **main**，目录选 **/(root)**，点击 **Save**
5. 等 1–2 分钟，页面顶部会出现站点地址：

| 仓库名 | 访问地址 |
| --- | --- |
| `<用户名>.github.io` | `https://<用户名>.github.io/` |
| 任意其他名字（如 `homepage`） | `https://<用户名>.github.io/homepage/` |

> 建议仓库命名为 `<用户名>.github.io`，这样地址最短，也是 GitHub 的「用户主页」约定。
>
> 本项目所有资源都使用**相对路径**，因此放在子路径（`/homepage/`）下同样可以正常访问。
> 唯一例外是 `404.html` 里的「回到首页」链接写的是 `/`，如果部署在子路径，请改成 `/<仓库名>/`。

### 方式 B：用 GitHub Actions 发布（可选）

仓库里已附带 `.github/workflows/deploy-pages.yml`，但它默认只支持**手动触发**，避免和方式 A 冲突。想用 Actions：

1. **Settings → Pages → Source** 选择 **GitHub Actions**
2. 打开工作流文件，取消注释 `push` 触发器：
   ```yaml
   on:
     workflow_dispatch:
     push:
       branches: [main]
   ```
3. 之后每次推送到 `main` 都会自动构建并发布

---

## 三、需要替换的个人信息

所有待替换的地方在代码里都写了 `<!-- ✏️ 需要替换：... -->` 注释。想一次性定位全部位置：

```bash
grep -rn "需要替换" index.html 404.html
# Windows PowerShell：
# Select-String -Path index.html,404.html -Pattern "需要替换"
```

对照清单逐项修改：

| # | 文件 / 位置 | 要改什么 |
| --- | --- | --- |
| 1 | `index.html` `<head>` 的 `<title>`、`description`、`author`、`canonical` | 站点标题、简介、你的域名 |
| 2 | `index.html` `og:*` / `twitter:*` 标签 | 分享卡片标题、描述与图片地址（需绝对 URL） |
| 3 | `index.html` JSON-LD（`application/ld+json`） | 结构化数据里的姓名、职位、邮箱、社交链接 |
| 4 | `<body data-github-user="...">` | 你的 GitHub 用户名，用于实时拉取仓库数 / 关注者 |
| 5 | Hero 区 `<h1>`、`.role`、`.intro` | 姓名、职位定位、2–3 句个人简介 |
| 6 | Hero 区 `<img class="avatar">` | 头像：把照片放到 `assets/img/`，把 `src` 改成它（建议 600×600 以上方图） |
| 7 | `.hero-meta` | 所在城市、当前状态（如「开放远程合作」） |
| 8 | `.hero-actions`、`.social-row` | 主按钮文案与社交链接 |
| 9 | `.skill-grid` 四个 `.skill-card` | 技能分组与标签，增删 `<li>` 即可 |
| 10 | `.project-grid` 四个 `.project-card` | 项目名、描述、技术标签、Star/Fork 数、仓库或演示链接 |
| 11 | `.timeline` 四个 `<li>` | 工作 / 学习经历（时间、公司、成果） |
| 12 | `.gh-card` | 「参与项目」「开源年数」两项需手填，其余自动获取 |
| 13 | `.section-contact` | 邮箱（按钮文字 + `href` + `data-email` 三处要一致）、各社交账号 |
| 14 | `.contact-list` | 社交平台与账号展示文字 |
| 15 | `assets/img/avatar.svg`、`favicon.svg`、`og-cover.png` | 换成自己的头像、图标与分享封面 |
| 16 | `404.html` | 「访问 GitHub」链接，以及子路径部署时的首页地址 |
| 17 | `robots.txt` | 如需 Sitemap，加一行 `Sitemap: https://你的域名/sitemap.xml` |

> 改完记得刷新页面，深色模式下也要看一眼（右上角月亮 / 太阳图标）。

---

## 四、自定义域名（可选）

1. 把 `CNAME.example` 重命名为 `CNAME`，文件内容只写域名一行，例如：
   ```
   www.example.com
   ```
2. 在域名服务商处添加解析（以 `www` 子域为例）：
   - `CNAME` 记录：`www` → `<你的用户名>.github.io`
   - 若用根域名（`example.com`），改为添加 4 条 `A` 记录，指向 GitHub Pages 的 IP：
     `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`
3. 仓库 **Settings → Pages → Custom domain** 填入同一域名并保存，勾选 **Enforce HTTPS**（证书签发通常需要几分钟到几小时）

> 注意：仅提交 `CNAME` 文件不会自动启用域名，仍必须在 Pages 设置里填写一次。

---

## 五、常见问题

**改了内容但线上没变？**
等 1–2 分钟；再确认 Settings → Pages 里显示的最近一次部署状态。浏览器缓存可用 `Ctrl/Cmd + Shift + R` 强制刷新。

**页面 404 / 样式丢失？**
- 确认发布目录是 `/(root)` 而不是 `/docs`；
- 确认 `.nojekyll` 文件已提交（它能让以 `_` 开头的文件正常发布）；
- 如果用 Actions 发布，请确认 Pages 的 Source 已切换为 **GitHub Actions**。

**GitHub 统计显示 `—`？**
只有把 `<body data-github-user>` 改成真实用户名后才会请求 API；未登录调用有速率限制（每小时 60 次），失败时会静默保留占位符，不影响页面其余部分。

**想加博客或第二个页面？**
新建 `about.html` 等文件，复用 `assets/css/style.css` 与 `assets/js/main.js`，导航里加链接即可，无需构建工具。

---

## 六、说明

- 代码可自由修改与商用；页面中的文字、头像与经历为示例内容，请替换为你自己的信息。
- 页面无第三方依赖、无外部字体与追踪脚本，首屏体积约 20 KB（不含头像），Lighthouse 各项通常接近满分。
