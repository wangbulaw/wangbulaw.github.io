# 灵感棱镜 INSPRISM

把好设计拆开，看看它为什么好。—— 一个帮助寻找创意的灵感库站点，视觉上做成一本「深海科考手记 / 编辑部档案」。

- 纯静态单页站点（`index.html` 内联 CSS、`assets/app.js` 承载脚本、字体自托管在 `assets/fonts/`、视频转码与播放器放在 `assets/video/` 与 `assets/vendor/`、海面与深海摄影素材放在 `assets/ocean/`），部署在 GitHub Pages：<https://wangbulaw.github.io/>
- 灵感卡片素材按卡片 id 组织：封面为 `assets/<id>-cover.jpg`（原图保留）与 `assets/<id>-cover-opt.jpg`（压缩版），HLS 播放列表、分片与兜底 MP4 放在 `assets/video/<id>/`（《吉羊·如意》沿用 `assets/video/` 根目录）
- 深海背景（真实摄影素材 + 滚动下潜）：首屏是真实拍摄的落日海面与深色浪带，向下滚动时海面像水线一样升出画面，镜头贴海面入水，穿过青蓝光柱与气泡，再一路下潜到 10,935 m 的海底（挑战者深渊深度）
  - `#ocean-bg`：固定铺满视口的 DOM 分层——真实海面视频（Mixkit #33797，裁切到水线约 47% 处，首屏上方露出天空、下方为大片海面）→ 入水光柱视频（Mixkit #35659）→ 五段深水色阶（透光带 / 暮光带 / 午夜带 / 深渊带 / 超深渊带）→ NOAA 深海海床照片（约 9,150 m 起从下方浮现）；不再使用 WebGL 着色器画海面
  - `#ocean-life`：2D Canvas 粒子层，包含入水气泡、克制的海雪与发光浮游生物、按深度分层随机偶遇的 15 种真实海洋生物照片（见下文），点击空白水域会荡开声呐涟漪并惊动附近生物
  - 初始水线：首次进入时落在画面中间偏上（距顶部约 46%–49%，每次刷新略有高低随机），上方留出完整天空与云层；手机端同样先展示天空与海面
- 首屏只保留一个居中的搜索框：已移除原来的小标、大标题、导语、主按钮、收录统计与右侧页边批注（连同其中的 MC 文字链接与「向下滚动」提示），进入页面直接看见放在视口正中央的搜索框（桌面宽 680px、高约 82px；手机端左右各留 16px）
- 顶部导航是一块克制的悬浮液态玻璃横条（`#nav-glass`，纯代码 WebGL 着色器）：与卡片统一使用 Apple 式连续曲率圆角（`corner-shape: squircle`，20px）；只保留 1px 中性白轮廓线、迎光侧薄内沿提亮与一层贴壁柔光，不做色散彩边、内部水光、斜向扫光、底边唇边和指针光斑；高 52px、半透明深墨底；品牌区（小印章与「灵感棱镜」字标）已整块移除，只保留五个文字入口（灵感库 / 我的收藏 / 随机 / MC / 记事本），用 `display:contents` 把各组入口摊平为导航的直接子项并以 `space-evenly` 平铺占满整条导航栏（桌面与手机端都显示五项；收藏数 0 时隐藏计数）；向下滚动时收起，向上滚动或回到顶部时滑回，键盘焦点进入导航时也会自动唤出
- 搜索框是大圆角胶囊形（`border-radius: 999px`，着色器按半高半径画出同形状的胶囊轮廓），位于首屏正中；外框是一圈 WebGL 片元着色器实时合成的液态玻璃，走极简路线：只保留 1px 中性白镜面轮廓线、迎光侧薄薄一层内沿提亮，以及唯一一层贴着边缘的柔光；不做色散彩边、第二条内壁亮线、流动光束和指针光斑。占位词为「搜点什么…」，不带右侧 `/` 按键徽标（键盘 `/` 快捷键仍然可用），中间输入区保持干净的深墨色（纯代码，无图片素材）
- 每张卡片也是一块纯代码合成的液态玻璃：着色器直接读取 CSS 计算出的圆角半径与 `corner-shape`，用同一套连续圆角距离场画轮廓，光晕、镜面高光带和内壁反射都严丝合缝地贴着真实裁剪边缘；左上角偏冷、右上角偏暖的角部光，配顶部窗光、缓慢扫光与斜向窗光；悬停时柔光跟着指针移动，点击时荡开一圈涟漪
- 卡片墙是浅浅的 3D 球面：卡片居中排在一颗大球正面，JS 按每张卡片离球心的距离写入水平 / 垂直小偏角（最大 9° / 4.5°）与沿球面的后退量，卡片越多整体仍只是一段小弧面；悬停时卡片朝观众微微浮起
- 字体系统（3 套字体分工）：`Noto Serif SC` 宋体用于主标题、分区标题、卡片与弹层标题、品牌字标；`Noto Sans SC` 用于导航、按钮、正文与说明文字；`IBM Plex Mono` 等宽字用于编号、深度数字、计数与小型标记
- 交互：搜索框悬停时外框上靠近指针的一段变亮，聚焦时整圈外框变亮，点击时从落点沿外框荡开一圈涟漪；卡片悬停时柔光随指针移动，点击时荡开一圈涟漪并通过搜索框回应
- 灵感库目前收录两张真实作品卡片：《吉羊·如意》（玉雕生肖羊 IP）与《铃动圣诞》（AI 圣诞短片），网格末尾的空白 ＋ 卡片是留给下一张灵感的位置；每张卡片各带一条 6 档 HLS 自适应码率流（180/240/360/480/720/1080）+ 兜底 MP4，弱网会自动降到最低档继续流畅播放（见下文「弱网视频播放」）
- 添加新卡片：把素材放进 `assets/`，在 `assets/app.js` 的 `INSPIRATIONS` 数组里按现有格式补一条记录即可。字段约定：`cat` 只能取 `visual / space / life / product`；`glass` 只能取 `warm / prism`；`note`（原帖文案截图）无则省略该键，不要留空字符串；封面比例在 `ratio` 写 `4/3`（默认）或 `16/9`；`source` 为 HTML 直插（`innerHTML`），可挂 `<a target="_blank" rel="noopener noreferrer">` 链接，但普通文本里的 `<`、`&` 需手工转义为 `&lt;`、`&amp;`，URL 仅限 http/https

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
- **背景与动效**：粒子数量与亮度减半，去掉「星空感」；海面改用真实落日海面摄影并整体降饱和；卡片着色器去掉满屏焦散网纹，只留细色散边、柔和扫光与克制水光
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
  - **连续圆角与着色器同步**：`@supports (corner-shape: squircle)` 时导航 / 卡片分别为 20 / 28px squircle（卡片内媒体 18px 同心圆角），搜索框固定为 999px 胶囊形，不支持时退回普通圆角；JS 从 `getComputedStyle` 读取实际内圆角半径与 `CSS.supports('corner-shape','squircle')`，通过 `u_radius` / `u_squircle` 传给着色器。`sdGlass()` 与解析法线 `glassNormal()` 在 `sqn=1` 时用 n=4 超椭圆范数（两次 `sqrt` 代替 `pow`，性能更好），`sqn=0` 时退回圆形圆角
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
- **拆分脚本并延后执行**：内联脚本移到 `assets/app.js`（约 101 KB，gzip 约 29 KB），`<link rel="preload" as="script">` + `<script defer>`，HTML 从约 200 KB 降到约 44 KB（gzip 约 13 KB），首屏解析不再被脚本阻塞
- **视觉层延后到首屏绘制之后启动**：`bootVisuals()` 用两次 `requestAnimationFrame` + `requestIdleCallback`（带 1.5 s 兜底）再编译液态玻璃着色器并启动海面下潜循环；入水视频、15 张生物照片与海床图在 `load` 之后 0.7–1.5 s 才懒加载，不与首屏海面抢带宽
- **按需渲染与画质控制**：海面与下潜背景不再跑 WebGL 着色器（去掉原 `renderScale` 自适应逻辑）；粒子层 DPR 上限 1.5 并封顶 240 万像素；海面视频滚出首屏后自动暂停，入水视频离开浅水段后自动暂停，标签页隐藏时跳过整帧；搜索框 / 导航 / 卡片玻璃 DPR 上限同样为 1.5；搜索框与导航玻璃在离屏（`IntersectionObserver`）、导航收起或标签页隐藏时完全跳过着色器绘制；卡片玻璃在后台标签页暂停
- **减少每帧布局读取与样式写入**：滚动高度改为缓存值（`ResizeObserver` 触发更新），不再每帧读 `document.scrollHeight`
- **压缩封面图**：`assets/jiyang-cover.jpg` 1988×1491 / 306 KB 生成为 `assets/jiyang-cover-opt.jpg` 900×675 / 85 KB（约 −72%）；`assets/opus-xmas-cover.jpg` 1916×1080 / 1,535,834 B 生成为 `assets/opus-xmas-cover-opt.jpg` 960×540 / 74,341 B（约 −95.2%，原图保留），并加 `loading="lazy" decoding="async" fetchpriority="low"`

本机无头 Chrome 实测（1600×900，本地 HTTP，修改前后同一环境）：FCP 1,368 ms → 684 ms；DOMContentLoaded 1,610 ms → 89 ms；`load` 1,716 ms → 109 ms；首屏阻塞的外部样式请求由 1 个（673 KB CSS）降为 0；DPR=2 时粒子画布由 3200×1800 降到 2066×1162，rAF 中位帧间隔保持 16.7 ms。注：GitHub Pages 本身的 TTFB 受网络线路影响，无法通过前端代码改变。

## 弱网视频播放（HLS 自适应码率）

详情弹层里的《吉羊·如意》原是一个 15 MB 的单文件 MP4（约 2 Mbps、关键帧稀疏），弱网下只能干等且无法降质。现在改为 **多码率 HLS 自适应流 + 兜底 MP4**，让 200–500 kbps 的差网络也能边下边播。两张卡片各自携带一条独立 HLS 流，分目录存放：《吉羊·如意》在 `assets/video/` 根目录，《铃动圣诞》在 `assets/video/opus-xmas/`：

- 播放器采用 GitHub 上星标最高的 HLS 播放库 [video-dev/hls.js](https://github.com/video-dev/hls.js)（约 17,100★，Apache-2.0）的 **1.7.5 light 构建**（`assets/vendor/hls.light.min.js`，原始 389 KB / gzip 约 120 KB，许可文件同目录 `hls.js.LICENSE.txt`）
  - 不占首屏：页面 `load` 后空闲时低优先级预取；鼠标悬停 / 手指触摸到视频卡片时也会提前预热；`saveData` 或 2G 网络跳过预取
  - Chrome / Edge / Firefox / Android 用 hls.js（MSE）接管，保证起始码率、缓冲上限与升降档策略可控；Safari 与 iOS 浏览器走原生 HLS 播放
  - 关闭弹层即销毁 hls.js 实例并停止后续分片请求
- **《吉羊·如意》流（`assets/video/`）**：源片为 B 站 1080P 最高清源片（1920×1080，60.011 s，2.25 Mbps，H 盘备份、未入库；旧 `assets/jiyang-video.mp4` 不再被页面引用），用 `ffmpeg` 8.0.1 从 1080P 源片降采样转成 6 档码率（2 秒分片、每档 30 段、独立关键帧、VOD）：

| 档位 | 分辨率 | 实测总码率 | 分片数 | 目录字节（含 index.m3u8） |
| --- | --- | --- | --- | --- |
| 180p | 320×180 | 185.9 kbps | 30 | 1,395,219 B（1.33 MiB） |
| 240p | 426×240 | 285.1 kbps | 30 | 2,139,323 B（2.04 MiB） |
| 360p | 640×360 | 440.2 kbps | 30 | 3,302,667 B（3.15 MiB） |
| 480p | 854×480 | 651.1 kbps | 30 | 4,884,123 B（4.66 MiB） |
| 720p | 1280×720 | 1,009.6 kbps | 30 | 7,572,711 B（7.22 MiB） |
| 1080p | 1920×1080 | 2,350.3 kbps | 30 | 17,628,267 B（16.81 MiB） |

  整目录合计 **40,068,704 B（38.21 MiB）**；另转了一份 `assets/video/fallback-360.mp4`（640×360，3,145,469 B / 3.00 MiB，faststart），在 hls.js 脚本加载失败、不支持 MSE 或多次重试仍失败时自动接管，原生 `<video>` 直接播放。180p–480p 为 H.264 Main@L3.1（`avc1.4d401f`），720p 为 High@L3.1（`avc1.64001f`），1080p 为 High@L4.0（`avc1.640028`），音频均 AAC-LC 48 kHz 立体声、30 fps。

- **《铃动圣诞》流（`assets/video/opus-xmas/`）**：源片为 B 站 1080P 最高清源片（1920×1080，121.621 s，4.13 Mbps，H 盘备份、源文件未入库）；六档各 61 个 2 秒分片、`PLAYLIST-TYPE:VOD`、独立关键帧，H.264 Main@L3.1（720p 为 High@L3.1、1080p 为 High@L4.0）+ AAC-LC 48 kHz 立体声，30 fps 与源片一致。六档实测参数（ffprobe + 分片字节回算）：

| 档位 | 分辨率 | 分片数 | 实测总码率 | 音频码率（实测） | 编码 / Profile |
| --- | --- | --- | --- | --- | --- |
| 180p | 320×180 | 61 | 182.6 kbps | 51.7 kbps | H.264 Main@L3.1 + AAC-LC 48 kHz 立体声 |
| 240p | 426×240 | 61 | 279.0 kbps | 51.7 kbps | H.264 Main@L3.1 + AAC-LC 48 kHz 立体声 |
| 360p | 640×360 | 61 | 427.8 kbps | 67.3 kbps | H.264 Main@L3.1 + AAC-LC 48 kHz 立体声 |
| 480p | 854×480 | 61 | 631.6 kbps | 101.6 kbps | H.264 Main@L3.1 + AAC-LC 48 kHz 立体声 |
| 720p | 1280×720 | 61 | 976.8 kbps | 132.9 kbps | H.264 High@L3.1 + AAC-LC 48 kHz 立体声 |
| 1080p | 1920×1080 | 61 | 3,019.2 kbps | 132.9 kbps | H.264 High@L4.0 + AAC-LC 48 kHz 立体声 |

  整目录 `assets/video/opus-xmas/` 合计 **88,931,236 B（84.81 MiB）**；兜底 `assets/video/opus-xmas/fallback-360.mp4` 5,061,076 B（4.83 MiB，640×360，30 fps，H.264 Main@L3.1 + AAC-LC，`+faststart`，时长 121.621 s）。ABR 播放时同一时刻只下载一档，不会六档叠加。

  转码实际命令（`SRC` 为源视频绝对路径，`OUTDIR` 为 `assets/video/opus-xmas/<档>/`；参数风格沿用《吉羊·如意》：libx264、`-g 60`（2 秒 GOP @30fps）、`-sc_threshold 0` 与 `-force_key_frames "expr:gte(t,n_forced*2)"` 锁定 2 秒关键帧对齐、AAC-LC、`-f hls -hls_time 2 -hls_playlist_type vod`、`independent_segments`、yuv420p、lanczos 缩放）：

  ```
  # 180p（320×180，视频 100k / 音频 48k）
  ffmpeg -y -hide_banner -i "SRC.mp4" ^
    -vf scale=320:180:flags=lanczos ^
    -c:v libx264 -profile:v main -level 3.1 -preset medium -pix_fmt yuv420p ^
    -b:v 100k -maxrate 130000 -bufsize 200000 ^
    -g 60 -keyint_min 60 -sc_threshold 0 ^
    -force_key_frames "expr:gte(t,n_forced*2)" ^
    -c:a aac -b:a 48k -ar 48000 -ac 2 ^
    -f hls -hls_time 2 -hls_list_size 0 -hls_playlist_type vod ^
    -hls_flags independent_segments ^
    -hls_segment_filename "OUTDIR/seg_%03d.ts" "OUTDIR/index.m3u8"

  # 240p（426×240，视频 200k / 音频 48k）
  ffmpeg -y -hide_banner -i "SRC.mp4" ^
    -vf scale=426:240:flags=lanczos ^
    -c:v libx264 -profile:v main -level 3.1 -preset medium -pix_fmt yuv420p ^
    -b:v 200k -maxrate 260000 -bufsize 400000 ^
    -g 60 -keyint_min 60 -sc_threshold 0 ^
    -force_key_frames "expr:gte(t,n_forced*2)" ^
    -c:a aac -b:a 48k -ar 48000 -ac 2 ^
    -f hls -hls_time 2 -hls_list_size 0 -hls_playlist_type vod ^
    -hls_flags independent_segments ^
    -hls_segment_filename "OUTDIR/seg_%03d.ts" "OUTDIR/index.m3u8"

  # 360p（640×360，视频 340k / 音频 64k）
  ffmpeg -y -hide_banner -i "SRC.mp4" ^
    -vf scale=640:360:flags=lanczos ^
    -c:v libx264 -profile:v main -level 3.1 -preset medium -pix_fmt yuv420p ^
    -b:v 340k -maxrate 442000 -bufsize 680000 ^
    -g 60 -keyint_min 60 -sc_threshold 0 ^
    -force_key_frames "expr:gte(t,n_forced*2)" ^
    -c:a aac -b:a 64k -ar 48000 -ac 2 ^
    -f hls -hls_time 2 -hls_list_size 0 -hls_playlist_type vod ^
    -hls_flags independent_segments ^
    -hls_segment_filename "OUTDIR/seg_%03d.ts" "OUTDIR/index.m3u8"

  # 480p（854×480，视频 520k / 音频 96k）
  ffmpeg -y -hide_banner -i "SRC.mp4" ^
    -vf scale=854:480:flags=lanczos ^
    -c:v libx264 -profile:v main -level 3.1 -preset medium -pix_fmt yuv420p ^
    -b:v 520k -maxrate 676000 -bufsize 1040000 ^
    -g 60 -keyint_min 60 -sc_threshold 0 ^
    -force_key_frames "expr:gte(t,n_forced*2)" ^
    -c:a aac -b:a 96k -ar 48000 -ac 2 ^
    -f hls -hls_time 2 -hls_list_size 0 -hls_playlist_type vod ^
    -hls_flags independent_segments ^
    -hls_segment_filename "OUTDIR/seg_%03d.ts" "OUTDIR/index.m3u8"

  # 720p（1280×720，视频 850k / 音频 128k，High Profile）
  ffmpeg -y -hide_banner -i "SRC.mp4" ^
    -vf scale=1280:720:flags=lanczos ^
    -c:v libx264 -profile:v high -level 3.1 -preset medium -pix_fmt yuv420p ^
    -b:v 850k -maxrate 1105000 -bufsize 1700000 ^
    -g 60 -keyint_min 60 -sc_threshold 0 ^
    -force_key_frames "expr:gte(t,n_forced*2)" ^
    -c:a aac -b:a 128k -ar 48000 -ac 2 ^
    -f hls -hls_time 2 -hls_list_size 0 -hls_playlist_type vod ^
    -hls_flags independent_segments ^
    -hls_segment_filename "OUTDIR/seg_%03d.ts" "OUTDIR/index.m3u8"

  # 1080p（1920×1080，High@L4.0，音频 128k）
  # jiyang：视频 2200k（-maxrate 2860000 -bufsize 4400000）；opus：视频 3000k（-maxrate 3900000 -bufsize 6000000）
  ffmpeg -y -hide_banner -i "SRC.mp4" ^
    -vf scale=1920:1080:flags=lanczos ^
    -c:v libx264 -profile:v high -level 4.0 -preset medium -pix_fmt yuv420p ^
    -b:v <视频目标码率> -maxrate <1.3×视频码率> -bufsize <2×视频码率> ^
    -g 60 -keyint_min 60 -sc_threshold 0 ^
    -force_key_frames "expr:gte(t,n_forced*2)" ^
    -c:a aac -b:a 128k -ar 48000 -ac 2 ^
    -f hls -hls_time 2 -hls_list_size 0 -hls_playlist_type vod ^
    -hls_flags independent_segments ^
    -hls_segment_filename "OUTDIR/seg_%03d.ts" "OUTDIR/index.m3u8"

  # 兜底 MP4（640×360，faststart）
  ffmpeg -y -hide_banner -i "SRC.mp4" ^
    -vf scale=640:360:flags=lanczos ^
    -c:v libx264 -profile:v main -level 3.1 -preset medium -pix_fmt yuv420p ^
    -b:v 280k -maxrate 320k -bufsize 560k ^
    -c:a aac -b:a 64k -ar 48000 -ac 2 ^
    -movflags +faststart "assets/video/opus-xmas/fallback-360.mp4"

  # 封面压缩版（960×540，JPEG）
  ffmpeg -y -hide_banner -i "SRC_COVER.jpg" -vf scale=960:540 -q:v 3 "assets/opus-xmas-cover-opt.jpg"
  ```

  自检记录：六档 `index.m3u8` 均可解析、时长吻合（jiyang 六档均 60.000 s，opus 六档均 121.600 s，尾段不足一片并入末分片）；分片引用与磁盘一一对应（jiyang 每档 30 片、opus 每档 61 片），主播放列表六档路径齐全；兜底 MP4 ffprobe 可读（jiyang 640×360、60.011 s、3,145,469 B；opus 640×360、121.621 s、5,061,076 B，faststart 已写入）；两卡 1080p、720p、360p 全量解码（`ffmpeg -v error -i <档>/index.m3u8 -f null -`）返回码 0、无坏段 / 解码错误。1080p 音频实测 128.8 kbps（jiyang）/ 132.9 kbps（opus），略高于 128k 目标值（AAC 按帧填充所致），按实测如实记录。
- 一律从最低档 180P 秒开，随后完全交给 hls.js 的 ABR 根据实测分片速度自动逐档升清（首次线上实测发现浏览器自带的「网络很好」估计对 GitHub Pages 长线路不可靠，按它从 360P 起播会白等 5 秒；180P 首片只有约 35 KB，先出画面再升清最稳）
- 策略偏保守：`abrEwmaDefaultEstimate 420 kbps`、升档阈值 `abrBandWidthUpFactor 0.58`（要留足约 1.7 倍余量才升档）、最多预取 24 秒且缓冲不超过 2.4 MB、分片最多重试 8 次；`MEDIA_ERROR` 先 `recoverMediaError()`、`NETWORK_ERROR` 先 `startLoad()`，仍失败再切兜底 MP4
- 播放器界面：左上角画质角标实时显示当前档位（如 `自动画质 · 1080P` / `自动画质 · 360P`；≤ 240P 时圆点转为琥珀色提示网络较弱）；缓冲时显示「缓冲中… 网络较慢时会自动降低清晰度」浮层；`preload="none"` 只在打开弹层时才请求视频

### 手动画质选择

- 视频区右上角（关闭 × 左侧）有一颗「画质」胶囊按钮，默认显示「画质 · 自动」；点开下拉菜单按当前 HLS 实际档位动态生成（`自动 / 1080P / 720P / 480P / 360P / 240P / 180P`，按分辨率高度去重、同高度保留码率最高者、从高到低排序），两张卡片各六档齐全
- 菜单打开时挂载到弹层面板内作为浮层展开（不局限在视频区的裁切范围内），七项（自动 + 六档）在桌面与窄屏均完整可见、可点；面板滚动、窗口缩放或点击外部时自动收起菜单
- 锁档与恢复：选某档用 hls.js 1.7.5 的 `hls.currentLevel = idx` 锁定（写入 `manualLevel` 并立即切档），选「自动」用 `hls.currentLevel = -1` 恢复 ABR 自适应；不使用 `loadLevel` / `nextLevel` 做锁定。播放器 `capLevelToPlayerSize` 已关闭：ABR 不再按播放器像素封顶，交给实测带宽升降，快网自动模式最高可到 1080P；弱网仍由 `startLevel:0` 起播 + 保守 EWMA 参数兜底。手动锁档可绕过任何尺寸上限，窄屏手动选 1080P 亦可播放
- 同一档重复点击会跳过赋值，避免 `immediateLevelSwitch` 重复中止当前分片造成短暂重缓冲；按钮与菜单的选中态以页面本地记录的 `qualityMode / qualityIdx` 为准，不读 `hls.currentLevel` getter 来回填（赋值瞬间 getter 仍返回旧档）
- 降级隐藏：兜底 MP4、原生 Safari / iOS HLS、浏览器无 MSE、hls.js 脚本加载失败或 `Hls.isSupported()` 为 false、manifest 解析后档位为空等路径下，画质按钮与菜单一律隐藏，沿用原有角标文案与原生播放，不报错
- 转码在本机用 `ffmpeg` 8.0.1 完成；构建脚本与本机验证工具（本地静态服务、无头 Chrome + CDP 网络节流）仅在本机使用，不随站点分发

本机无头 Chrome 用 CDP 做网络节流实测（《吉羊·如意》旧版五档 / 720P 源片流；同时用本地 gzip 静态服务近似 GitHub Pages 的压缩传输；桌面 1600×900，除标注外为预热后打开弹层。下表为旧版弱网行为记录，当前六档 1080P 源片沿用同一 ABR 策略，快网正常档可到 1080P）：

| 场景 | 画质变化 | 结果 |
| --- | --- | --- |
| 正常网络（无节流） | 180P 起播 → 高档位 | 13 秒内播完 12.96 秒，0 次缓冲，缓冲水位约 24 秒 |
| 500 kbps / RTT 300 ms | 180P 起播 → 240P | 9 秒内播完 8.96 秒，0 次缓冲 |
| 250 kbps / RTT 600 ms | 全程 180P | 10 秒内播完 9.61 秒，仅开头缓冲 1 次 |
| 播放中从高速突降到 200 kbps / RTT 600 ms | 先用满当前高档缓冲，后续分片自动切到 180P | 16 秒内播完 15.95 秒，0 次缓冲 |
| 拦截 hls.js 脚本（模拟加载失败） | 自动切换 `fallback-360.mp4` | 360P 正常播放，0 次缓冲 |

注：真实手机弱网、Safari / iOS 原生 HLS 路径尚未在真机验证；若整个页面首次打不开，瓶颈在 GitHub Pages 的线路延迟与首屏资源，与视频播放器无关。

## 站内 MC 专区（Minecraft 26.4 单人版）

顶部导航的「MC」链接进入 <https://wangbulaw.github.io/mc/>，在浏览器里直接启动单人版《Minecraft》（Eaglercraft 26.4 `zeus/master`）：

- 开源选型调研过的同类项目：[chiikabu/webcraft](https://github.com/chiikabu/webcraft)（Minecraft Java 26.3 → WasmGC + WebGPU，★ 源码需自行用正版 Java 版构建，无现成可部署包）、[boingusling/eaglercraft-26.4](https://github.com/boingusling/eaglercraft-26.4)（官方 26.4 离线单文件客户端的 GitHub 镜像，最终采用）、[TheScrunkliest82/eaglercraft-versions](https://github.com/TheScrunkliest82/eaglercraft-versions)、[BeamAviation50/EaglerCraft26.4](https://github.com/BeamAviation50/EaglerCraft26.4)；官方版本清单见 <https://eaglercraft.com/downloads> 与 <https://eaglercraft.com/play>（最新 26.4：`dl/26.4/eaglercraft-26.4-d52980f1.zip`）
- 全部运算在本机浏览器完成：WASM-GC / WebGL2 / Web Worker 集成服务器，存档存在浏览器 IndexedDB；GitHub Pages 只负责传输静态文件
- 客户端以 gzip 压缩后切成 3 段存放于 `assets/mc/eaglercraft-26.4.bin.part{1,2,3}`（共 61,783,629 字节，解压后 81,970,241 字节）；`mc/index.html` 是启动/加载页，并行拉取三段 → 校验 SHA-256 → `DecompressionStream('gzip')` 解压 → 写入页面启动游戏，成功后压缩段缓存在 Cache Storage（`insprism-mc-26.4-v1`），再次进入无需重新下载
- 跨源隔离：Eaglercraft 26.4 的本地存档 / 集成服务器需要 `COOP: same-origin` + `COEP: require-corp`；GitHub Pages 不能自定义响应头，因此 `mc/coi-serviceworker.js`（改自 [gzuidhof/coi-serviceworker](https://github.com/gzuidhof/coi-serviceworker) v0.1.7，MIT）用 Service Worker 给 `/mc/` 的导航响应补上这两个头。**首次访问 `/mc/` 会自动刷新一次**完成接管，之后直接进入游戏
- 建议用桌面版新版 Chrome / Edge / Safari 打开，并预留约 60 MB 首次下载流量（仅首次；解压和运行都在本机，不需要登录或联网游戏服务）

## 深海背景的参考思路（真实海面 + 深潜）

参考 GitHub 上同类项目与水景着色器项目后，结合本站「首屏要快、弱网也要稳」的约束，最终采用「预先调色的真实摄影视频 + DOM 分层 + Canvas 粒子」，而不是运行时 WebGL 海面：

- [neal.fun 的 The Deep Sea](https://neal.fun/deep-sea/)：滚动即下潜的叙事、按深度分层的海层
- [mrdoob/three.js](https://github.com/mrdoob/three.js) 的 `webgl_shaders_ocean`（Water.js + Sky）与 [dli/waves](https://github.com/dli/waves)：太阳高光、波浪法线与 Gerstner 波的实现，用来对照真实海面的反光与浪形（Mixkit 海面视频的落日光带与深色浪带正好接近它的观感）
- [Popov72/OceanDemo](https://github.com/Popov72/OceanDemo)、[BarthPaleologue/WebTide](https://github.com/BarthPaleologue/WebTide)：分层水体与下潜镜头
- [KayalaDurgaEswar/abyss-3d-website](https://github.com/KayalaDurgaEswar/abyss-3d-website)、[JGSmith323/abyssal](https://github.com/JGSmith323/abyssal)、[Lal1602/Pasang](https://github.com/Lal1602/Pasang)：从透光带到超深渊带的分层色阶、光柱衰减、海雪视差与生物发光分层
- [Mixkit](https://mixkit.co/license/) 免费海面 / 水下视频（Mixkit License，可商用免署名，不可单独转售）：海面用 #33797「Sunset behind the waves of the sea」，入水光柱用 #35659「Undersea background with light shining through the water」，裁切 / 转码为 1280×720 24fps 无音轨 H.264（faststart）并生成 WebP 海报

滚动映射：`meters = 10935 × pow(clamp((p − 0.064) / 0.936), 1.12)`，其中 `p` 为页面滚动进度；`p ≈ 0.06` 入水，约 9,150 m 起海床从下方浮现，滚到底即 10,935 m 的海底。下潜过程分四层叠加：海面视频向上滑出并淡出、入水光柱层淡入再淡出、五段深水渐变色带按深度权重过渡、海床层从下方上浮到位。

## 随机偶遇的海洋生物（真实摄影 + 羽化观察窗）

页面里的 15 种海洋生物全部换成真实摄影照片（`assets/ocean/creatures/*.webp`，720×405，四边羽化、轻微冷调统一白平衡），运行时预渲染成观察窗，随深度随机漂浮出现，下方标注中文名与真实栖息深度：

- 偶遇节拍：每隔 4.4–8.8 秒判定一次，约 42% 的概率「空手」；刚进入新海层时判定会提前一点；画面上最多同时存在 1 种大型生物 + 1 种小型生物
- 深度契合：每个物种有自己的真实栖息深度区间，进入区间两端会平滑淡出，超出区间即离开
- 点击或快速滚动会惊扰附近生物（观察窗轻颤）；图片在 `load` 之后懒加载，未载入前不参与抽取

| 海层 | 深度 | 可能遇见的生物（照片） |
| --- | --- | --- |
| 透光带 | 0–200 m | 沙丁鱼、蝠鲼、玳瑁、海月水母 |
| 暮光带 | 200–1,000 m | 灯笼鱼、管水母、吸血鬼乌贼 |
| 午夜带 | 1,000–4,000 m | 深海鮟鱇、吞噬鳗、环冠水母；2,100 m 起还有小飞象章鱼 |
| 深渊带 | 4,000–6,000 m | 三脚架鱼、小飞象章鱼 |
| 超深渊带 | 6,000–10,935 m | 狮子鱼（Alaska snailfish 实拍）、深渊水母、超深渊钩虾 |

同类项目调研参考（用于深度分层与物种分布对照）：

- [Noniv/abyssal-garden](https://github.com/Noniv/abyssal-garden)：单文件、零图片零模型的纯代码水下世界，含蝠鲼、鱼群、海藻林、发光微粒等元素
- [emollick/abyssal-living-deep](https://github.com/emollick/abyssal-living-deep)：从海面连续下潜到海沟，按珊瑚礁 / 海藻林 / 开阔蓝水 / 午夜花园四个栖息地分布蝠鲼、章鱼、鮟鱇鱼、吞噬鳗等
- [Yassafouad/abyss](https://github.com/Yassafouad/abyss)：五个深度带 24 个物种的分布表（灯笼鱼、管水母、吸血鬼乌贼、环冠水母、小飞象章鱼、吞噬鳗、狮子鱼等），本页的生物分层区间主要参考了它的划分并结合真实深度做了调整

## 每次进站都不一样的海面（随机水面）

每次打开页面都会重新抽取一组海面参数，用的是同一段真实海面视频的不同起点与构图：

- 水线高度：裁切后的海面视频水线约在画面 47.8% 处；每次再叠加 ±1% 视口高度的随机位移与 1.045–1.095 的随机缩放，首屏水线在中间偏上小幅浮动（约 46%–49%），云层与落日都看得见
- 落日左右：海面视频有约 46% 的概率水平镜像，并配合 30%–70% 的横向构图偏移，落日与金色光带每次落在画面不同一侧
- 视频起点：海面视频在 `loadedmetadata` 后从 0.15 s 到片尾随机位置开始循环
- 水上景物：只有一艘真实帆船剪影（Pexels #754355 实拍落日帆船，用 ffmpeg 亮度键抠成深蓝剪影，`assets/ocean/boat.webp`），约 64% 的概率出现，位置在画面右侧 57%–80% 的留白处避开设在左侧的标题，大小、朝向、左右镜像与随波起伏相位均随机
- 调试钩子：`window.__oceanSurface.state()` 查看本次抽到的海面参数（水线像素、缩放、镜像、帆船位置、视频当前时间）；`window.__oceanEncounter` 可暂停、清空或强制遇见某种生物

## 水面涟漪：点击水波与长按松开的强水波（零依赖 Canvas 2D）

页面上任何非输入区域都铺着一层水面反馈（`#ripple-fx`，`assets/app.js` 的 `initWaterRipple()`），鼠标与触摸通用，**只有水波本身，没有任何蓄力 / 刻度 / 进度 / 激光 / 扫描扇 / 粒子**：

- **普通点击**：落点处像水滴入水一样向四周 360° 荡开 2 组波包共 5 道波峰（主波包 3 道 + 稍晚 0.16 s 的尾波 2 道）。同一波包内各道波峰共享一组缓慢变化的起伏轮廓（前后平行），波峰间距随扩散逐渐变宽、波峰线宽随半径变宽；每道波峰由「内侧深墨蓝波谷暗纹（折射明暗）+ 宽柔光 + 冰青亮带 + 沿圆周不均匀分布并缓慢漂移的高光弧（圆锥渐变）」叠成，整体约 0.9 s 渐淡收尾
- **长按 → 松开强水波**：按住期间**完全安静**——没有任何蓄力、收缩环、刻度外环、进度弧、向心粒子或呼吸光，连 rAF 都不启动、画布保持隐藏；按住满 460 ms（`HOLD_MS`）再松开才触发。松开后仍只是向四周扩散的水波，但更强烈：4 组波包 / 回波共 9 道波峰（主波包 1.55 s + 三组依次晚 0.22 / 0.46 / 0.72 s 的回波），范围更大（半径随视口 240–560 px）、更亮更宽，主波包前沿带一圈**全向**柔和光晕（跟着波峰向外荡开），叠一层大范围全向冷白柔光与一团中心柔光，随波纹向外轻微照亮周围页面——全向同心涟漪，没有任何方向性光束、扇形或旋转扫描；整体约 1.7 s 收尾。强度随按住时长在 0.5 → 1 之间线性增长（按住 460 ms → 1110 ms 蓄满，`RAMP_MS = 650`），克制不刺眼、无闪白
- **配色与混合**：冷白 / 浅冰青（`236,250,255` / `200,238,253` / `158,222,247`）高光 + 深墨蓝（`20,56,80`）波谷暗纹，普通混合（`source-over`）绘制，在深色海面与浅色卡片上都读得出水波的明暗折射；不用霓虹色
- **不拦截原有点击**：监听全部 `passive`，从不 `preventDefault`（仅触摸按住时压住系统右键菜单，按住超过 460 ms 后压住划词），链接、导航、搜索、卡片、弹层、画质按钮、记事本照常工作；输入框 / 文本域 / 可编辑区不触发；位移超过 10 px（拖动 / 滚动 / 划选）、滚轮、右键 / 中键、`pointercancel`、`pointerleave` 离开窗口、`Esc`、窗口失焦、切后台都会取消本次手势且不触发涟漪
- **性能与可访问性**：零外部依赖、不新增任何网络请求；纯 Canvas 2D，不新建 WebGL 上下文；全局只有一个按需启动的 rAF（每次手势唤醒一次，空闲立即清空画布并 `display:none`、停 rAF，不常驻渲染）；DPR 上限 2；波包上限 12（每组 2–3 道波峰，即波峰上限 36）、柔光上限 8，超出丢最旧；标签页隐藏时取消手势、清空队列并停 rAF；尊重 `prefers-reduced-motion: reduce`（完全不触发、不跟踪手势）；画布 `pointer-events:none`、`aria-hidden="true"`、`z-index:130`，不改变布局与滚动
- **延后初始化**：在 `bootVisuals.start()` 里与海面下潜一起于首屏绘制之后才创建画布、绑定监听，不参与首屏加载
- **调试钩子**：`window.__waterRipple`（`version: 2`、`holdMs`、`rampMs`、`stats()` 返回 `clicks / strongs / holds / cancelled / maxStrength / lastStrength / lastHoldMs / lastFireKind / lastFireX / lastFireY / frames / raf / rafStarted / active / display / dpr / w / h / packets / crests / glows / reduced / pressed`，以及测试触发用 `fireClick(x, y)` / `fireStrong(x, y, k)`）

## 记事本（本机保存的液态玻璃手记）

导航栏第五项「记事本」打开一块与站点同语言的深墨色液态玻璃浮层（`#notesLayer`，`corner-shape: squircle` 连续圆角、贴壁高光与 30px 背景模糊），零运行时依赖，沿用「灵感棱镜」这份手记的质感：

- **本地优先**：所有记事存在浏览器 `localStorage`（key `insprizm:notes:v1`），不联网、无后端；首次打开写入一条示例手记（含标题、加粗、斜体、列表、引用演示），删空后不会再次自动生成
- **左侧时间线 + 右侧编辑**：记录按「置顶优先、最近修改在前」排序，卡片显示标题、两行摘要与日期；顶部胶囊搜索框按标题与正文实时过滤（多关键词空格分隔）
- **极简 Markdown 编辑 / 预览**：标题与正文自动保存（约 320 ms 防抖，顶栏显示「正在保存… / 已保存 · 时:分」）；「预览」支持 `#`～`####` 标题、`**加粗**`、`*斜体*`、`~~删除线~~`、行内 `代码`、围栏代码块、引用、有序 / 无序列表、分隔线、`[文字](https://…)` 链接（先整体 HTML 转义，链接仅允许 http/https）
- **整理与导出**：置顶 / 取消置顶、删除并可在提示条里「撤销」、导出当前篇为 `.md`、「导出全部」为 `insprizm-notes-YYYYMMDD.json` 备份
- **键盘与路由**：`Esc` 关闭（搜索框有内容时先清空搜索），`Ctrl/Cmd+N` 新建、`Ctrl/Cmd+S` 立即保存、`Ctrl/Cmd+E` 切换编辑 / 预览；支持 `#notes` 直接打开，浏览器前进后退可开合；打开时 `/` 不再抢占到页面搜索框
- **手机端**：浮层铺满整屏，列表与编辑器单栏切换（点开记事进入编辑，左上角返回列表）；桌面端为 1080×730 的双栏浮层
- **调试钩子**：`window.__notes`（`open / close / create / select / list / active / count / isOpen`）

选型前调研了 GitHub 上的高星笔记 / 编辑器项目（星标数为 2026-12-25 通过 GitHub API 取得）：

- [usememos/memos](https://github.com/usememos/memos)（约 6.5 万★）：自托管、轻量、本地优先的个人随记与时间线——借鉴「左侧时间线 + 快速记录」的信息结构
- [marktext/marktext](https://github.com/marktext/marktext)（约 6.5 万★）：简洁优雅的无干扰 Markdown 编辑器——借鉴克制的编辑 / 预览双态与自动保存提示
- [notable/notable](https://github.com/notable/notable)（约 2.3 万★）、[benweet/stackedit](https://github.com/benweet/stackedit)（约 2.3 万★）、[pandao/editor.md](https://github.com/pandao/editor.md)（约 1.4 万★）：浏览器内 Markdown 编辑与预览的交互范式
- [0x7c13/Notepads](https://github.com/0x7c13/Notepads)（约 1.0 万★）、[nuttyartist/notes](https://github.com/nuttyartist/notes)（约 4 千★）：现代、安静的轻量编辑器视觉气质
- 其它高星方案（[toeverything/AFFiNE](https://github.com/toeverything/AFFiNE) 约 8.3 万★、[laurent22/joplin](https://github.com/laurent22/joplin) 约 5.8 万★、[ueberdosis/tiptap](https://github.com/ueberdosis/tiptap) 约 3.9 万★、[Milkdown/milkdown](https://github.com/Milkdown/milkdown) 约 1.2 万★）多为桌面客户端、独立服务端或重型富文本框架，直接嵌入会拖慢首屏并破坏液态玻璃的统一质感，因此只吸收交互思路，界面与逻辑均为零依赖自研实现

## 摄影素材来源与许可

- **海面视频**：Mixkit #33797 — <https://mixkit.co/free-stock-video/sunset-behind-the-waves-of-the-sea-33797/>，Mixkit License（免费可商用、无需署名、不可单独转售）
- **水下光柱视频**：Mixkit #35659 — <https://mixkit.co/free-stock-video/undersea-background-with-light-shining-through-the-water-35659/>，Mixkit License
- **帆船剪影**：Pexels 照片 #754355 — <https://www.pexels.com/photo/silhouette-of-sailboat-on-body-of-water-during-sunset-754355/>，Pexels License（免费可商用、免署名），裁切后抠成剪影
- **NOAA Ocean Exploration 实拍（美国联邦政府作品，公有领域）**：
  - 海床：`ex2606-dive06-geology.jpg`（<https://oceanexplorer.noaa.gov/>，裁掉 ROV 机械臂后冷暗调色）
  - 灯笼鱼 `omics-nov26-lanternfish.jpg`、管水母 `ex1703-siphonophore-1920x1080-1.jpg`（裁掉左下角机构标识）、吸血鬼乌贼 `vampiresquid.jpg`、环冠水母 `dive03-atolla-jelly-1280x720-poster.jpg`、深海鮟鱇 `ex2206-dive06-anglerfish-hires.jpg`、小飞象章鱼 `dumbo-octopus-hires.jpg`、三脚架鱼 `dive08-tripod-fish-hires.jpg`、狮子鱼 `Seascape-Alaska-Snailfish-1920x1080-1.jpg`、深渊水母 `EX2304-jellyfish-1920x1080-1.jpg`（裁掉机构标识）、超深渊钩虾 `ex2606-dive10-amphipods.jpg`
  - 吞噬鳗：NOAA Sanctuaries / OET 实拍 — <https://sanctuaries.noaa.gov/news/oct23/odd-ocean-critters.html>
- **Pexels（Pexels License）**：沙丁鱼群 #2422181、蝠鲼 #7759191、玳瑁 #4781965
- **Pixnio（免费使用）**：海月水母 Aurelia — <https://pixnio.com/it/media/invertebrato-meduse-animale-profondo-fauna>

### 灵感卡片作品来源

- **《吉羊·如意》**：作者稻草（长沙，平面设计师 / 非遗动态创意艺术家）。本站署名保留「小红书 @稻草」纯文本——小红书原帖与主页链接未能取得可打开、可核验的地址（网页端需登录，旧短链已失效），未挂链接。已验证可点击链接：同作者 B 站投稿 <https://www.bilibili.com/video/BV1C91mz6Eei/>《吉羊·如意》手搓建模和手绘贴图还有搞头吗、站酷主页 <https://www.zcool.com.cn/u/ZMjY5NDA1Ng==>（作者昵称「稻草」）。
- **《铃动圣诞》**：作者悬剑听泉_Vincent（B 站 UP 主，mid `2331814`）。原帖 <https://www.bilibili.com/video/BV1iUS8zREoW/>《当你把opus5.6 逼到极限做出的圣诞视频》，发布于 2026-12-25；封面文件 MD5 与官方封面逐字节一致，视频左上角水印与 UP 主昵称一致，归属经标题、作者、发布时间、时长、封面、水印六项互证。
- 两张卡片的视频与封面均为用户提供的公开作品素材，仅作灵感学习陈列，版权归原作者所有；本站的压缩、转码与切片不改变作品归属。卡片弹层的「来源」字段已挂上核对无误的原帖 / 主页可点击链接；后续若在小红书 App 内核验到《吉羊·如意》原帖地址，可再补充进 `source` 字段。

原始大图与下载元数据未随站点分发；最终上线的是裁切、调色并压缩后的 WebP 与 MP4（`assets/ocean/` 合计约 2.2 MB，其中首屏只加载约 1.3 MB 的海面视频与海报）。

## 开源软件与许可（视频播放）

- **[video-dev/hls.js](https://github.com/video-dev/hls.js)** 1.7.5（Apache-2.0）：`assets/vendor/hls.light.min.js` 取自 npm 官方包 `hls.js@1.7.5` 的 `dist/hls.light.min.js`，未修改；完整许可见 `assets/vendor/hls.js.LICENSE.txt`
- 视频转码使用 `ffmpeg` 8.0.1（仅作为构建工具在本机使用，不随站点分发）；两张卡片的 HLS 分片与兜底 MP4 分别由各自原视频生成（作品归属见上文「灵感卡片作品来源」）

## 更新记录

- 2026-12-26：重做全局水面涟漪层 `#ripple-fx`（`initWaterRipple()`，零依赖 Canvas 2D）——去掉上一版的蓄力圆环 / 进度弧 / 雷达扫描扇 / 粗大激光束 / 刻度环 / 粒子，改为纯粹向四周荡漾的水波：普通点击 2 组波包 5 道波峰（波谷暗纹 + 冰青亮带 + 沿圆周不均匀高光弧，约 0.9 s）；长按期间完全安静（不启动 rAF、画布隐藏），按住 ≥ 460 ms 松开触发 4 组波包 9 道波峰 + 全向柔光的强水波（约 1.7 s，强度随按住时长 0.5 → 1）；普通混合不再用 `plus-lighter`；空闲即停的单一 rAF、DPR 上限 2、波包上限 12、柔光上限 8、尊重 `prefers-reduced-motion`、不拦截任何原有点击；桌面 1440×900 与 390 宽手机实测通过（含 1080P 画质切换回归）
- 2026-12-26：新增第二张灵感卡片《铃动圣诞》（`opus-xmas`，视觉 · AI 短片，六档 HLS + 兜底 MP4）；《吉羊·如意》来源区补上已验证的 B 站投稿与站酷主页链接；卡片封面比例支持按卡片 `4:3` / `16:9` 切换（新卡 16:9 完整保留窗景封面）
- 2026-12-26：卡片视频播放器新增「手动画质选择」按钮——右上角玻璃胶囊按钮 + 清晰度下拉菜单，基于 hls.js 1.7.5 `currentLevel = idx` 手动锁档、`-1` 恢复自适应；兜底 MP4、原生 Safari / iOS 与无 MSE 路径自动隐藏控件；两张卡片六档均可手动切换
- 2026-12-26：两卡视频源换成 B 站 1080P 最高清源片并重建六档 HLS（新增 1080P 档，旧分片已清理）；播放器关闭 `capLevelToPlayerSize`，自动模式带宽足够时可升到 1080P；窄屏画质菜单上限放宽以容纳七项（自动 + 六档）
