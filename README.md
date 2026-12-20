# 灵感棱镜 INSPRISM

把好设计拆开，看看它为什么好。—— 一个帮助寻找创意的灵感库站点，视觉上做成一本「深海科考手记 / 编辑部档案」。

- 纯静态单页站点（`index.html` 内联 CSS、`assets/app.js` 承载脚本与内联 SVG 图标、字体自托管在 `assets/fonts/`、视频转码与播放器放在 `assets/video/` 与 `assets/vendor/`），部署在 GitHub Pages：<https://wangbulaw.github.io/>
- 深海背景（纯代码实时合成，无图片素材）：页面顶部是海面的天光、波光焦散与光柱，向下滚动即一路下潜到 10,935 m 的超深渊带，海水由灰青渐变为墨黑
  - `#ocean-bg`：WebGL 片元着色器，按深度插值水色、光柱随深度衰减、深海雾状暗流
  - `#ocean-life`：2D Canvas 粒子层，包含水面随机景物（冰山 / 帆船 / 渔船 / 灯塔 / 浮标 / 海鸥，见下文）、海面气泡、克制的海雪与发光浮游生物、按深度分层随机偶遇的 15 种海洋生物（见下文），点击空白水域会荡开声呐涟漪并惊动附近生物；生物与水面景物的剪影取自开源图标库 [game-icons/icons](https://github.com/game-icons/icons)，在页面里离线着色合成（见文末「开源素材与许可」）
  - 初始水线：首次进入时落在画面中间偏上（距顶部约 37%–42%，每次刷新随机），上方留出完整天空；手机端首屏先展示天空与水上景物，大标题从水线下方开始
- 顶部导航是一块克制的悬浮液态玻璃横条（`#nav-glass`，纯代码 WebGL 着色器）：与搜索框、卡片统一使用 Apple 式连续曲率圆角（`corner-shape: squircle`，20px）；只保留 1px 中性白轮廓线、迎光侧薄内沿提亮与一层贴壁柔光，不做色散彩边、内部水光、斜向扫光、底边唇边和指针光斑；高 52px、半透明深墨底、单色文字按钮（灵感库 / 我的收藏 / 随机 / MC），品牌区只留小印章与「灵感棱镜」字标（去掉 INSPRISM 英文副标、MC 描边方框与草方块图标、收藏数 0 时隐藏计数）；向下滚动时收起，向上滚动或回到顶部时滑回，键盘焦点进入导航时也会自动唤出
- 顶部搜索框的外框是一圈 WebGL 片元着色器实时合成的连续圆角液态玻璃，走极简路线：只保留 1px 中性白镜面轮廓线、迎光侧薄薄一层内沿提亮，以及唯一一层贴着边缘的柔光；不做色散彩边、第二条内壁亮线、流动光束和指针光斑。框体更窄更矮，占位词缩短为「搜点什么…」，去掉右侧 `/` 按键徽标（键盘 `/` 快捷键仍然可用），中间输入区保持干净的深墨色（纯代码，无图片素材）
- 每张卡片也是一块纯代码合成的液态玻璃：着色器直接读取 CSS 计算出的圆角半径与 `corner-shape`，用同一套连续圆角距离场画轮廓，光晕、镜面高光带和内壁反射都严丝合缝地贴着真实裁剪边缘；左上角偏冷、右上角偏暖的角部光，配顶部窗光、缓慢扫光与斜向窗光；悬停时柔光跟着指针移动，点击时荡开一圈涟漪
- 卡片墙是浅浅的 3D 球面：卡片居中排在一颗大球正面，JS 按每张卡片离球心的距离写入水平 / 垂直小偏角（最大 9° / 4.5°）与沿球面的后退量，卡片越多整体仍只是一段小弧面；悬停时卡片朝观众微微浮起
- 字体系统（3 套字体分工）：`Noto Serif SC` 宋体用于主标题、分区标题、卡片与弹层标题、品牌字标；`Noto Sans SC` 用于导航、按钮、正文与说明文字；`IBM Plex Mono` 等宽字用于编号、深度数字、计数与小型标记
- 交互：搜索框悬停时外框上靠近指针的一段变亮，聚焦时整圈外框变亮，点击时从落点沿外框荡开一圈涟漪；卡片悬停时柔光随指针移动，点击时荡开一圈涟漪并通过搜索框回应
- 灵感库目前只收录一张真实作品卡片《吉羊·如意》，网格末尾的空白 ＋ 卡片是留给下一张灵感的位置；详情弹层里的视频做了 5 档 HLS 自适应码率，弱网会自动降到 180P 继续流畅播放（见下文「弱网视频播放」）
- 添加新卡片：把素材放进 `assets/`，在 `assets/app.js` 的 `INSPIRATIONS` 数组里按现有格式补一条记录即可

## 反 AI 感设计（参考高星标开源规则）

为了去掉「一眼 AI」的模板感，写代码前先调研了 GitHub 上高星标的设计品味 / 反 AI-slop 项目，再按它们总结的反模式逐条对照重做：

- [Nutlope/hallmark](https://github.com/Nutlope/hallmark)（约 7.1 万★）：Anti-AI-slop design skill，整理 21 种页面结构与 slop-test 检查项
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable)（约 12.8 万★）：59 条 AI design tells，覆盖排版、配色、布局、动效与响应式
- [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)：The Anti-Slop Frontend Framework for AI Agents
- [petergyang/no-ai-slop](https://github.com/petergyang/no-ai-slop)、[yetone/kill-ai-slop](https://github.com/yetone/kill-ai-slop)：文案与视觉 AI 口头禅清单

对照后做的主要改动：

- **配色**：放弃「暗蓝 + 霓虹青 + 紫蓝渐变」的 AI 默认配色，改为暖纸白 `#f1ecdf` + 墨色 `#122021` + 少量朱砂印章红 `#cf4a30` / 琥珀 `#e6b36a`；海面到深海的色阶整体降饱和
- **排版**：字体从 5 套减到 3 套并各司其职；去掉渐变文字（`background-clip:text`）、全大写宽字距 eyebrow、斜体大标题、✦ emoji 与发光球 Logo；Logo 换成「棱」字朱砂印章，favicon 同步
- **首屏**：从「居中标题 + 双实心按钮 + 玻璃胶囊导航」改为左对齐非对称版面 + 右侧页边批注，只保留一个实心主按钮，MC 入口收进导航描边按钮与右侧文字链接
- **组件**：导航与搜索框、卡片统一为克制的纯代码液态玻璃（不做发光胶囊），并加入下滑收起、上滑滑回；分类 chips 从玻璃胶囊改为文字下划线标签；关于区已整段移除（连同导航里的「关于」入口），页面收束到首屏与灵感库；详情弹层也改为可读的暖白纸页
- **背景与动效**：粒子数量与亮度减半，去掉「星空感」；WebGL 海面去掉高饱和青蓝；卡片着色器去掉满屏焦散网纹，只留细色散边、柔和扫光与克制水光
- **文案**：减少隐喻堆叠和技术自夸，改成具体、克制的说明

## 液态玻璃的光晕与 Apple 连续圆角（本轮重做）

针对「光晕不够好」，先查了 Apple 官方对 Liquid Glass 的说明，再对照 GitHub 上高星标的 Web 液态玻璃实现重写了导航、搜索框外框与卡片三套着色器（全部纯手写 GLSL，只借鉴设计思路，未复制源码、未引入新的运行时库）：

- **Apple 官方设计依据**
  - WWDC25 [Meet Liquid Glass（Session 219）](https://developer.apple.com/videos/play/wwdc2025/219/)：Liquid Glass 由高光（highlights）、阴影、折射（lensing）与交互内发光分层组成；高光会随交互或设备移动沿材质轮廓游走，从而勾出轮廓（lights travel around the material, defining its silhouette）；触摸时玻璃从内部亮起；形状要嵌入硬件的连续圆角（concentricity）
  - WWDC25 [Platforms State of the Union（Session 102）](https://developer.apple.com/videos/play/wwdc2025/102/) 与 [HIG · App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons/)：specular highlights、refraction、translucency 与同心圆角
  - CSS 连续圆角：[WebKit · WebKit Features in Safari 27.3](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/)、[MDN / caniuse · corner-shape](https://caniuse.com/mdn-css_properties_corner-shape_squircle)、[squircle.js 博客](https://squircle.js.org/blog/squircles-in-css)：`corner-shape: squircle` 即 superellipse(2)，角部曲线为 n=4 的超椭圆（`|x|⁴+|y|⁴=1`），同等视觉圆角深度约为普通圆角的 1.84 倍
- **GitHub 同类项目参考（只作思路与参数对照）**
  - [Oliverrr2424/webgl-apple-liquid-glass](https://github.com/Oliverrr2424/webgl-apple-liquid-glass)（MIT）：squircle SDF → Fresnel 边缘、meniscus rim、key highlight 与 hair highlight 的分层
  - [AndrewPrifer/liquid-dom](https://github.com/AndrewPrifer/liquid-dom)（约 2,624★，MIT）：超椭圆距离场、法线梯度、按屏幕导数缩放的 rim 带宽与 rim specular
  - [iyinchao/liquid-glass-studio](https://github.com/iyinchao/liquid-glass-studio)（约 904★，MIT）：连续圆角 SDF 与 Apple Liquid Glass UI 的分层光照
  - [0kzh/glisse](https://github.com/0kzh/glisse)（约 2,579★，MIT）、[bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)（约 7,343★，MIT）、[rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react)（约 6,976★）、[dashersw/liquid-glass-js](https://github.com/dashersw/liquid-glass-js)（约 2,018★，MIT）、[shuding/liquid-glass](https://github.com/shuding/liquid-glass)（约 1,256★）等作为折射 / 高光分层的对照
- **本轮实现要点**
  - **连续圆角与着色器同步**：`@supports (corner-shape: squircle)` 时导航 / 搜索框 / 卡片分别为 20 / 20 / 28px squircle（卡片内媒体 18px 同心圆角），不支持时退回普通圆角；JS 从 `getComputedStyle` 读取实际内圆角半径与 `CSS.supports('corner-shape','squircle')`，通过 `u_radius` / `u_squircle` 传给着色器。`sdGlass()` 与解析法线 `glassNormal()` 在 `sqn=1` 时用 n=4 超椭圆范数（两次 `sqrt` 代替 `pow`，性能更好），`sqn=0` 时退回圆形圆角
  - **光沿轮廓游走**：根据连续圆角距离场的解析法线，左上主光与右侧辅光随法线连续旋转；横向缓慢移动的光池再对主光加权，使亮边在轮廓上滑动
  - **边缘光学分层**（由外到内）：1px 级微弱色散发丝线（R/G/B 仅错开 ±0.45～0.5 设备像素，避免廉价彩虹边）→ 迎光侧有厚度的镜面高光带 → 冷白 / 暖白内壁反射 → 贴壁光晕与宽幅内发光；光晕全部收敛在各自玻璃壁内（搜索框不再往输入区漏光，卡片不再被 CSS 圆角裁掉高光）。搜索框与导航随后进一步做了极简版：只留一条 1px 中性白轮廓线 + 薄内沿提亮 + 一层贴壁柔光，不再叠色散、内壁第二条线与流动光束；导航同步精简为 52px 高度、纯文字入口与隐藏的零收藏计数，品牌去掉英文副标，MC 入口去掉描边方框和草方块图标
  - **交互内发光**：悬停 / 聚焦 / 指针靠近时增强对应区域的光晕与镜面高光，点击保持原有涟漪；卡片保留指针柔光、顶部窗光、扫光与各卡片自身的冷暖色调
- **浏览器支持与回退**：`corner-shape` 支持 Chrome / Edge 139+、Safari 27.3+、Firefox 165+（约 72.8%）；不支持的浏览器保持普通 `border-radius`，着色器自动退回 n=2 圆形圆角距离场，WebGL 不可用时卡片退回 1px 亮边

## 性能优化（参考 GitHub 开源项目）

为了让首屏更快出现、滚动与动效更稳，调研并借鉴了 GitHub 上的字体分包与 Web 性能项目：

- [KonghaYao/cn-font-split](https://github.com/KonghaYao/cn-font-split)（约 1,273★，中文网字计划字体分包器）：中文字体按字符集拆分、`unicode-range` 按需加载的思路
- [fontsource/fontsource](https://github.com/fontsource/fontsource)（约 6,345★）：自托管开源字体分发包；`IBM Plex Mono` 400 / 500 直接采用其 latin 子集 woff2
- [fonttools/fonttools](https://github.com/fonttools/fonttools)：把 `Noto Sans SC` / `Noto Serif SC` 可变字体按本站实际用到的 906 个字符裁剪为单文件 woff2（保留 100–900 / 200–900 全字重可变轴，`--desubroutinize --no-hinting`）
- [davidsonfellipe/awesome-wpo](https://github.com/davidsonfellipe/awesome-wpo)（约 9,240★）：Web 性能优化清单，用于对照检查关键渲染路径项

具体做了这些改动：

- **自托管字体、去掉阻塞渲染的外链样式**：此前 `<head>` 里阻塞渲染的字体 CSS 用 Chrome UA 请求约 673 KB（616 个 `@font-face` 分片）并指向第三方 CDN；现在 `Noto Serif SC`（约 337 KB）+ `Noto Sans SC`（约 255 KB）+ `IBM Plex Mono` 400/500（各约 15 KB）全部本地托管，`@font-face` 内联进 `<head>`，两套中文字体 `preload`，`font-display: swap` 先显示系统字体再切换，外链请求降为 0
- **拆分脚本并延后执行**：内联脚本移到 `assets/app.js`（约 171 KB，gzip 约 58 KB），`<link rel="preload" as="script">` + `<script defer>`，HTML 从约 200 KB 降到约 44 KB（gzip 约 13 KB），首屏解析不再被脚本阻塞
- **视觉层延后到首屏绘制之后启动**：`bootVisuals()` 用两次 `requestAnimationFrame` + `requestIdleCallback`（带 1.5 s 兜底）再编译 WebGL 着色器、构建生物精灵并启动海面 / 玻璃循环，先让标题与正文完成首帧绘制
- **自适应画质与按需渲染**：海面着色器根据真实帧间隔每 40 帧调整一次 `renderScale`（0.62–1.0），首帧开始即监控；海面与 2D 粒子层初始 DPR 上限由 2 降到 1.5，并分别封顶 240 万像素；搜索框 / 导航 / 卡片玻璃 DPR 上限同样为 1.5；搜索框与导航玻璃在离屏（`IntersectionObserver`）、导航收起或标签页隐藏时完全跳过着色器绘制；卡片玻璃在后台标签页暂停
- **减少每帧布局读取与样式写入**：滚动高度改为缓存值（`ResizeObserver` 触发更新），不再每帧读 `document.scrollHeight`
- **压缩封面图**：`assets/jiyang-cover.jpg` 1988×1491 / 306 KB 生成为 `assets/jiyang-cover-opt.jpg` 900×675 / 85 KB（约 −72%），并加 `loading="lazy" decoding="async" fetchpriority="low"`

本机无头 Chrome 实测（1600×900，本地 HTTP，修改前后同一环境）：FCP 1,368 ms → 684 ms；DOMContentLoaded 1,610 ms → 89 ms；`load` 1,716 ms → 109 ms；首屏阻塞的外部样式请求由 1 个（673 KB CSS）降为 0；DPR=2 时海面 / 粒子画布由 3200×1800 降到 2066×1162，rAF 中位帧间隔保持 16.7 ms。注：GitHub Pages 本身的 TTFB 受网络线路影响，无法通过前端代码改变。

## 弱网视频播放（HLS 自适应码率）

详情弹层里的《吉羊·如意》原是一个 15 MB 的单文件 MP4（约 2 Mbps、关键帧稀疏），弱网下只能干等且无法降质。现在改为 **多码率 HLS 自适应流 + 兜底 MP4**，让 200–500 kbps 的差网络也能边下边播：

- 播放器采用 GitHub 上星标最高的 HLS 播放库 [video-dev/hls.js](https://github.com/video-dev/hls.js)（约 17,100★，Apache-2.0）的 **1.7.5 light 构建**（`assets/vendor/hls.light.min.js`，原始 389 KB / gzip 约 120 KB，许可文件同目录 `hls.js.LICENSE.txt`）
  - 不占首屏：页面 `load` 后空闲时低优先级预取；鼠标悬停 / 手指触摸到视频卡片时也会提前预热；`saveData` 或 2G 网络跳过预取
  - Chrome / Edge / Firefox / Android 用 hls.js（MSE）接管，保证起始码率、缓冲上限与升降档策略可控；Safari 与 iOS 浏览器走原生 HLS 播放
  - 关闭弹层即销毁 hls.js 实例并停止后续分片请求
- 用 `ffmpeg` 8.0.1 把源视频转成 5 档码率（2 秒分片、每档 31 段、独立关键帧、VOD，总约 25.4 MB 放在 `assets/video/`，源文件 `assets/jiyang-video.mp4` 保留不再被页面引用）：

| 档位 | 分辨率 | 实测视频+音频码率 | 2 秒分片 | 整段 60 秒流量 |
| --- | --- | --- | --- | --- |
| 180P | 320×180 | 约 145 kbps | 约 34–48 KB | 约 1.0 MB |
| 240P | 426×240 | 约 286 kbps | 约 70–100 KB | 约 2.0 MB |
| 360P | 640×360 | 约 482 kbps | 约 100–170 KB | 约 3.5 MB |
| 480P | 854×480 | 约 749 kbps | 约 160–275 KB | 约 5.4 MB |
| 720P | 1280×720 | 约 1,275 kbps | 约 230–440 KB | 约 9.1 MB |

  另转了一份 `assets/video/fallback-360.mp4`（360P，3.3 MB，faststart），在 hls.js 脚本加载失败、不支持 MSE 或多次重试仍失败时自动接管，原生 `<video>` 直接播放。
- 一律从最低档 180P 秒开，随后完全交给 hls.js 的 ABR 根据实测分片速度自动逐档升清（首次线上实测发现浏览器自带的「网络很好」估计对 GitHub Pages 长线路不可靠，按它从 360P 起播会白等 5 秒；180P 首片只有约 35 KB，先出画面再升清最稳）
- 策略偏保守：`abrEwmaDefaultEstimate 420 kbps`、升档阈值 `abrBandWidthUpFactor 0.58`（要留足约 1.7 倍余量才升档）、最多预取 24 秒且缓冲不超过 2.4 MB、分片最多重试 8 次；`MEDIA_ERROR` 先 `recoverMediaError()`、`NETWORK_ERROR` 先 `startLoad()`，仍失败再切兜底 MP4
- 播放器界面：左上角画质角标实时显示 `自动画质 · 360P`（≤ 240P 时圆点转为琥珀色提示网络较弱）；缓冲时显示「缓冲中… 网络较慢时会自动降低清晰度」浮层；`preload="none"` 只在打开弹层时才请求视频
- 视频转码由 `agent/build_hls.py` 完成，本机验证脚本为 `agent/gzip_server.py`（带 gzip 的本地静态服务）与 `agent/video_probe.mjs`（无头 Chrome + CDP 网络节流）

本机无头 Chrome 用 CDP 做网络节流实测（同时用本地 gzip 静态服务近似 GitHub Pages 的压缩传输；桌面 1600×900，除标注外为预热后打开弹层）：

| 场景 | 画质变化 | 结果 |
| --- | --- | --- |
| 正常网络（无节流） | 180P 起播 → 720P | 13 秒内播完 12.96 秒，0 次缓冲，缓冲水位约 24 秒 |
| 500 kbps / RTT 300 ms | 180P 起播 → 240P | 9 秒内播完 8.96 秒，0 次缓冲 |
| 250 kbps / RTT 600 ms | 全程 180P | 10 秒内播完 9.61 秒，仅开头缓冲 1 次 |
| 播放中从高速突降到 200 kbps / RTT 600 ms | 先用满 720P 的缓冲，后续分片自动切到 180P | 16 秒内播完 15.95 秒，0 次缓冲 |
| 拦截 hls.js 脚本（模拟加载失败） | 自动切换 `fallback-360.mp4` | 360P 正常播放，0 次缓冲 |

注：真实手机弱网、Safari / iOS 原生 HLS 路径尚未在真机验证；若整个页面首次打不开，瓶颈在 GitHub Pages 的线路延迟与首屏资源，与视频播放器无关。

## 站内 MC 专区（Minecraft 26.4 单人版）

顶部导航的「MC 26.4」和首屏右侧的「Minecraft 26.4 单人版」链接进入 <https://wangbulaw.github.io/mc/>，在浏览器里直接启动单人版《Minecraft》（Eaglercraft 26.4 `zeus/master`）：

- 开源选型调研过的同类项目：[chiikabu/webcraft](https://github.com/chiikabu/webcraft)（Minecraft Java 26.3 → WasmGC + WebGPU，★ 源码需自行用正版 Java 版构建，无现成可部署包）、[boingusling/eaglercraft-26.4](https://github.com/boingusling/eaglercraft-26.4)（官方 26.4 离线单文件客户端的 GitHub 镜像，最终采用）、[TheScrunkliest82/eaglercraft-versions](https://github.com/TheScrunkliest82/eaglercraft-versions)、[BeamAviation50/EaglerCraft26.4](https://github.com/BeamAviation50/EaglerCraft26.4)；官方版本清单见 <https://eaglercraft.com/downloads> 与 <https://eaglercraft.com/play>（最新 26.4：`dl/26.4/eaglercraft-26.4-d52980f1.zip`）
- 全部运算在本机浏览器完成：WASM-GC / WebGL2 / Web Worker 集成服务器，存档存在浏览器 IndexedDB；GitHub Pages 只负责传输静态文件
- 客户端以 gzip 压缩后切成 3 段存放于 `assets/mc/eaglercraft-26.4.bin.part{1,2,3}`（共 61,783,629 字节，解压后 81,970,241 字节）；`mc/index.html` 是启动/加载页，并行拉取三段 → 校验 SHA-256 → `DecompressionStream('gzip')` 解压 → 写入页面启动游戏，成功后压缩段缓存在 Cache Storage（`insprism-mc-26.4-v1`），再次进入无需重新下载
- 跨源隔离：Eaglercraft 26.4 的本地存档 / 集成服务器需要 `COOP: same-origin` + `COEP: require-corp`；GitHub Pages 不能自定义响应头，因此 `mc/coi-serviceworker.js`（改自 [gzuidhof/coi-serviceworker](https://github.com/gzuidhof/coi-serviceworker) v0.1.7，MIT）用 Service Worker 给 `/mc/` 的导航响应补上这两个头。**首次访问 `/mc/` 会自动刷新一次**完成接管，之后直接进入游戏
- 建议用桌面版新版 Chrome / Edge / Safari 打开，并预留约 60 MB 首次下载流量（仅首次；解压和运行都在本机，不需要登录或联网游戏服务）

## 深海背景的参考思路

调研 GitHub 上同类项目后，借鉴了它们的公开做法并全部手写实现：

- [neal.fun 的 The Deep Sea](https://neal.fun/deep-sea/)：滚动即下潜的叙事、按深度分层的海层
- [KayalaDurgaEswar/abyss-3d-website](https://github.com/KayalaDurgaEswar/abyss-3d-website)：从透光带到超深渊带的分层，光柱、焦散、海雪、发光浮游生物
- [JGSmith323/abyssal](https://github.com/JGSmith323/abyssal)：单文件实现，深度色阶插值、光柱指数衰减、海雪随滚动视差
- [Lal1602/Pasang](https://github.com/Lal1602/Pasang)：深海分段与生物发光分层

## 随机偶遇的海洋生物（开源 SVG 剪影 + 运行时发光着色）

下潜时按当前深度从可遇见的物种中随机抽取，同一深度有时遇得到、有时候什么都遇不到：

- 偶遇节拍：每隔 4.4–8.8 秒判定一次，约 42% 的概率「空手」；刚进入新海层时判定会提前一点；画面上最多同时存在 1 只大型生物 + 1 群小型生物
- 深度契合：每个物种有自己的真实栖息深度区间，进入区间两端会平滑淡出，超出区间即离开
- 点击或快速滚动会惊扰附近生物（发光增强、身体舒展或加速摆动）

| 海层 | 深度 | 可能遇见的生物 |
| --- | --- | --- |
| 透光带 | 0–200 m | 沙丁鱼群、蝠鲼、海龟、海月水母 |
| 暮光带 | 200–1,000 m | 灯笼鱼群（腹侧发光器）、管水母（卷曲触手群体 + 一串发光珠链）、吸血鬼乌贼（粉紫巨鳍乌贼剪影） |
| 午夜带 | 1,000–4,000 m | 深海鮟鱇（暖金发光饵）、吞噬鳗（S 形长尾 + 尾端红点）、环冠水母（伞缘冷光冠环）；2,100 m 起还有小飞象章鱼 |
| 深渊带 | 4,000–6,000 m | 三脚架鱼（身体下方三根支鳍）、小飞象章鱼 |
| 超深渊带 | 6,000–10,935 m | 马里亚纳狮子鱼（淡紫粉尖鳍鱼剪影）、深渊幽灵水母（伞缘粉紫光冠）、超深渊钩虾群 |

本轮新增的同类项目调研参考：

- [Noniv/abyssal-garden](https://github.com/Noniv/abyssal-garden)：单文件、零图片零模型的纯代码水下世界，含蝠鲼、鱼群、海藻林、发光微粒等元素
- [emollick/abyssal-living-deep](https://github.com/emollick/abyssal-living-deep)：从海面连续下潜到海沟，按珊瑚礁 / 海藻林 / 开阔蓝水 / 午夜花园四个栖息地分布蝠鲼、章鱼、鮟鱇鱼、吞噬鳗等
- [Yassafouad/abyss](https://github.com/Yassafouad/abyss)：五个深度带 24 个物种的分布表（灯笼鱼、管水母、吸血鬼乌贼、环冠水母、小飞象章鱼、吞噬鳗、狮子鱼等），本页的生物分层区间主要参考了它的划分并结合真实深度做了调整

## 每次进站都不一样的海面（随机水面）

每次打开页面都会重新抽取一组水面参数；海面与海水由 Canvas / WebGL 实时合成，水上景物的剪影取自 game-icons/icons 并在运行时离线染色：

- 水线高度：初始水线在画面中的位置每次随机（天空露出多或少），往下滚动时仍平滑升出画面
- 天色与日位：太阳 / 天光的横向位置随机；约三分之一的进站是暖金黄昏色，其余是冷青白天
- 水上景物（有时有、有时什么都没有）：按权重随机抽取 0–2 个（约 24% 什么也没有、42% 一个、34% 两个），分布在画面两侧的留白处，大小随可见天空高度自适应并避开顶部导航
  - 冰山（`delapouite/iceberg`）：把同一枚 SVG 按水线切成上下两层，水上是白青冰峰，水下是逐渐透明的冰体，另有小浮冰与碎冰，贴着水线有细浪
  - 小帆船（`pierre-leducq/shooner-sailboat`）：奶白 / 暖金双桅帆船剪影，随波倾斜、缓慢漂移，带水下倒影与水线涟漪
  - 小渔船（`delapouite/fishing-boat`）：驾驶室、桅杆与船底波浪线，白天冷青、黄昏暖橙，驾驶室一点暖灯
  - 灯塔（`delapouite/lighthouse`）：塔身 + 光束，靠右时自动把光束转向画面中央，灯室有暖金呼吸光晕和倒影
  - 航标浮标（`delapouite/buoy`）：暖橙红浮标塔，顶部信号灯闪光，带倒影与接触水纹
  - 海鸥（`delapouite/seagull`）：1–3 只小海鸥浮在水面上随波轻晃、沿着水面缓慢漂移，带淡淡倒影
- 调试钩子：控制台可用 `window.__oceanSurface.state()` 查看本次抽到的水面，或 `window.__oceanSurface.rebuild({ base, warm, sunX, spec: [{ kind, xf }] })` 强制指定场景

## 开源素材与许可（生物 / 水面景物剪影）

页面里的 15 种海洋生物与 6 类水面景物不再手绘，剪影全部来自 GitHub 开源图标库 **[game-icons/icons](https://github.com/game-icons/icons)**（约 1,382★，[license.txt](https://github.com/game-icons/icons/blob/master/license.txt) 为 **CC BY 3.0**，部分作者标注 CC0），作者为 **Lorc、Delapouite、Pierre Leducq**（<https://game-icons.net>）。感谢他们把这些图标开放出来。

选型时也看过星标更多的图标 / emoji 库（2026-12 数据）：

- [microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji)（约 10,327★，MIT）：3D emoji 有鱼、水母、章鱼、乌贼、虾、海龟、船、浮标、冰山等，但缺深海物种、灯塔、渔船，风格偏塑料玩具感，未采用
- [twitter/twemoji](https://github.com/twitter/twemoji)（约 17,850★，MIT）、[googlefonts/noto-emoji](https://github.com/googlefonts/noto-emoji)（约 5,208★，OFL-1.1）、[hfg-gmuend/openmoji](https://github.com/hfg-gmuend/openmoji)（约 4,605★，CC-BY-SA-4.0）：覆盖不足，缺鮟鱇、吞噬鳗、管水母、吸血鬼乌贼等
- [tabler/tabler-icons](https://github.com/tabler/tabler-icons)（约 23,077★，MIT）：通用线性图标为主，深海生物覆盖不足
- **最终采用 [game-icons/icons](https://github.com/game-icons/icons)**：它是候选里唯一能把 15 种生物 + 冰山 / 帆船 / 渔船 / 灯塔 / 浮标 / 海鸥全部凑齐、且画风统一的库

具体用到的原始文件与改动：

| 页面元素 | 原始文件（game-icons/icons） | 作者 | 页面内的修改 |
| --- | --- | --- | --- |
| 沙丁鱼群 / 灯笼鱼群 | `delapouite/tropical-fish.svg` | Delapouite | 去掉底色、内联进 `ICON_SVG`、Canvas 渐变染色 + 模糊外发光；灯笼鱼另加腹侧发光器光点 |
| 蝠鲼 | `delapouite/manta-ray.svg` | Delapouite | 同上，加扇翼形变 |
| 海龟 | `delapouite/sea-turtle.svg` | Delapouite | 同上 |
| 海月水母 | `delapouite/floating-tentacles.svg` | Delapouite | 同上 |
| 环冠水母 | `delapouite/floating-tentacles.svg` | Delapouite | 同一剪影换粉红配色，另在伞缘程序化画一圈旋转的冷光冠环 |
| 管水母 | `lorc/suckered-tentacle.svg` | Lorc | 染色 + 程序化拖出一串发光珠链 |
| 吸血鬼乌贼 | `delapouite/giant-squid.svg` | Delapouite | 染色 + 呼吸式舒展 |
| 深海鮟鱇 | `lorc/angler-fish.svg` | Lorc | 染色 + 程序化暖金发光饵与呼吸光晕 |
| 吞噬鳗 | `delapouite/eel.svg` | Delapouite | 染色 + 尾端红色发光点 |
| 小飞象章鱼 | `lorc/octopus.svg` | Lorc | 染色 + 程序化耳鳍 |
| 三脚架鱼 | `delapouite/flatfish.svg` | Delapouite | 染色 + 腹下程序化三条支鳍 |
| 马里亚纳狮子鱼 | `delapouite/tropical-fish.svg` | Delapouite | 染色为淡紫粉、横向拉长 |
| 深渊幽灵水母 | `lorc/jellyfish.svg` | Lorc | 染色 + 程序化粉紫光冠环 |
| 超深渊钩虾群 | `delapouite/shrimp.svg` | Delapouite | 染色 + 小群随机朝向与翻转 |
| 冰山 | `delapouite/iceberg.svg` | Delapouite | 去掉图标自带的横向水线，把同一枚剪影按水线裁成水上 / 水下两层分别染色，加水下倒影与水线涟漪 |
| 小帆船 | `pierre-leducq/shooner-sailboat.svg` | Pierre Leducq | 染色（冷青白天 / 暖金黄昏两套色板）+ 倒影 + 水纹 |
| 小渔船 | `delapouite/fishing-boat.svg` | Delapouite | 同上，另加驾驶室暖灯 |
| 灯塔 | `delapouite/lighthouse.svg` | Delapouite | 同上，另加灯室光晕；靠右时水平镜像让光束照向画面中央 |
| 航标浮标 | `delapouite/buoy.svg` | Delapouite | 同上，另加闪烁信号灯光晕 |
| 海鸥 | `delapouite/seagull.svg` | Delapouite | 染色，改为浮在水面随波轻晃的小海鸥，带倒影 |

所有原件均未以位图形式分发：`assets/app.js` 内联了去掉底色后的 SVG 路径字符串（`ICON_SVG`），页面加载时转成 `data:image/svg+xml` 图片，在离屏 Canvas 上作为 alpha 蒙版染色并生成精灵；整个着色、发光、倒影、耳鳍 / 支鳍 / 冠环 / 发光点等均为页面运行时纯代码合成，没有使用图片生成模型。

## 开源软件与许可（视频播放）

- **[video-dev/hls.js](https://github.com/video-dev/hls.js)** 1.7.5（Apache-2.0）：`assets/vendor/hls.light.min.js` 取自 npm 官方包 `hls.js@1.7.5` 的 `dist/hls.light.min.js`，未修改；完整许可见 `assets/vendor/hls.js.LICENSE.txt`
- 视频转码使用 `ffmpeg` 8.0.1（仅作为构建工具在本机使用，不随站点分发）；HLS 分片与兜底 MP4 均由用户提供的《吉羊·如意》原视频生成
