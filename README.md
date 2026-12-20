# 灵感棱镜 INSPRISM

把好设计拆开，看看它为什么好。—— 一个帮助寻找创意的灵感库站点，视觉上做成一本「深海科考手记 / 编辑部档案」。

- 纯静态单页站点（`index.html` 内联 CSS/JS），部署在 GitHub Pages：<https://wangbulaw.github.io/>
- 深海背景（纯代码实时合成，无图片素材）：页面顶部是海面的天光、波光焦散与光柱，向下滚动即一路下潜到 10,935 m 的超深渊带，海水由灰青渐变为墨黑
  - `#ocean-bg`：WebGL 片元着色器，按深度插值水色、光柱随深度衰减、深海雾状暗流
  - `#ocean-life`：2D Canvas 粒子层，包含水面随机景物（冰山 / 帆船 / 渔船 / 灯塔 / 浮标 / 海鸥，见下文）、海面气泡、克制的海雪与发光浮游生物、按深度分层随机偶遇的 15 种海洋生物（见下文），点击空白水域会荡开声呐涟漪并惊动附近生物
  - 初始水线：首次进入时落在画面中间偏上（距顶部约 37%–42%，每次刷新随机），上方留出完整天空；手机端首屏先展示天空与水上景物，大标题从水线下方开始
  - `#depthGauge`：右侧安静刻度尺式深度计，显示实时深度（0 → 10,935 m）与海层（透光带 / 暮光带 / 午夜带 / 深渊带 / 超深渊带）；移动端收成右下角一枚小读数
- 顶部导航是一块悬浮的液态玻璃横条（`#nav-glass`，纯代码 WebGL 着色器）：沿边缘一圈细玻璃壁，外沿与内壁各有一道约 1px 错开的细色散亮线，底边有厚玻璃唇边的冷暖折射光，内部是缓慢流动的水光与斜向扫光，指针靠近时玻璃壁反光跟着移动；向下滚动时导航收起，向上滚动或回到顶部时滑回，键盘焦点进入导航时也会自动唤出
- 顶部搜索框的外框是一圈 WebGL 片元着色器实时合成的圆角液态玻璃：沿着边缘一圈细玻璃壁，冷暖光束缓慢流转，外沿与内壁各有一道极细的色散亮线，中间输入区保持干净的深墨色（纯代码，无图片素材）
- 每张卡片也是一块纯代码合成的液态玻璃：清透玻璃片 + 细色散边、顶部窗光、缓慢扫光与斜向窗光；悬停时柔光跟着指针移动，点击时荡开一圈涟漪
- 卡片墙是浅浅的 3D 球面：卡片居中排在一颗大球正面，JS 按每张卡片离球心的距离写入水平 / 垂直小偏角（最大 9° / 4.5°）与沿球面的后退量，卡片越多整体仍只是一段小弧面；悬停时卡片朝观众微微浮起
- 字体系统（3 套字体分工）：`Noto Serif SC` 宋体用于主标题、分区标题、卡片与弹层标题、品牌字标与关于区标题；`Noto Sans SC` 用于导航、按钮、正文与说明文字；`IBM Plex Mono` 等宽字用于编号、深度数字、计数与小型标记
- 交互：搜索框悬停时外框上靠近指针的一段变亮，聚焦时整圈外框变亮，点击时从落点沿外框荡开一圈涟漪；卡片悬停时柔光随指针移动，点击时荡开一圈涟漪并通过搜索框回应
- 灵感库目前只收录一张真实作品卡片《吉羊·如意》，网格末尾的空白 ＋ 卡片是留给下一张灵感的位置
- 添加新卡片：把素材放进 `assets/`，在 `index.html` 的 `INSPIRATIONS` 数组里按现有格式补一条记录即可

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
- **组件**：导航与搜索框、卡片统一为克制的纯代码液态玻璃（不做发光胶囊），并加入下滑收起、上滑滑回；分类 chips 从玻璃胶囊改为文字下划线标签；深度计从发光 HUD 改为细线刻度尺；关于区从三张等高玻璃卡改为一张暖白手记纸页上的三栏；详情弹层也改为可读的暖白纸页
- **背景与动效**：粒子数量与亮度减半，去掉「星空感」；WebGL 海面去掉高饱和青蓝；卡片着色器去掉满屏焦散网纹，只留细色散边、柔和扫光与克制水光
- **文案**：减少隐喻堆叠和技术自夸，改成具体、克制的说明；关于区技术实现压缩成一段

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

## 随机偶遇的海洋生物（纯 Canvas 手绘，无图片素材）

下潜时按当前深度从可遇见的物种中随机抽取，同一深度有时遇得到、有时候什么都遇不到：

- 偶遇节拍：每隔 4.4–8.8 秒判定一次，约 42% 的概率「空手」；刚进入新海层时判定会提前一点；画面上最多同时存在 1 只大型生物 + 1 群小型生物
- 深度契合：每个物种有自己的真实栖息深度区间，进入区间两端会平滑淡出，超出区间即离开
- 点击或快速滚动会惊扰附近生物（发光增强、身体舒展或加速摆动）

| 海层 | 深度 | 可能遇见的生物 |
| --- | --- | --- |
| 透光带 | 0–200 m | 沙丁鱼群、蝠鲼、海龟、海月水母 |
| 暮光带 | 200–1,000 m | 灯笼鱼群（腹侧发光器）、管水母（泳钟串 + 发光营养体）、吸血鬼乌贼（暗红斗篷 + 浅蓝眼点） |
| 午夜带 | 1,000–4,000 m | 深海鮟鱇（暖金发光饵）、吞噬鳗（喉囊 + 飘带长尾）、环冠水母（冷光冠环）；2,100 m 起还有小飞象章鱼 |
| 深渊带 | 4,000–6,000 m | 三脚架鱼（三根高跷鳍条 + 背部长丝）、小飞象章鱼 |
| 超深渊带 | 6,000–10,935 m | 马里亚纳狮子鱼（半透明幽灵鱼 + 翼状胸鳍）、深渊幽灵水母、超深渊钩虾群 |

本轮新增的同类项目调研参考：

- [Noniv/abyssal-garden](https://github.com/Noniv/abyssal-garden)：单文件、零图片零模型的纯代码水下世界，含蝠鲼、鱼群、海藻林、发光微粒等元素
- [emollick/abyssal-living-deep](https://github.com/emollick/abyssal-living-deep)：从海面连续下潜到海沟，按珊瑚礁 / 海藻林 / 开阔蓝水 / 午夜花园四个栖息地分布蝠鲼、章鱼、鮟鱇鱼、吞噬鳗等
- [Yassafouad/abyss](https://github.com/Yassafouad/abyss)：五个深度带 24 个物种的分布表（灯笼鱼、管水母、吸血鬼乌贼、环冠水母、小飞象章鱼、吞噬鳗、狮子鱼等），本页的生物分层区间主要参考了它的划分并结合真实深度做了调整

## 每次进站都不一样的海面（随机水面）

每次打开页面都会重新抽取一组水面参数，纯 Canvas / WebGL 手写绘制，不使用任何图片素材：

- 水线高度：初始水线在画面中的位置每次随机（天空露出多或少），往下滚动时仍平滑升出画面
- 天色与日位：太阳 / 天光的横向位置随机；约三分之一的进站是暖金黄昏色，其余是冷青白天
- 水上景物（有时有、有时什么都没有）：按权重随机抽取 0–2 个（约 24% 什么也没有、42% 一个、34% 两个），分布在画面两侧的留白处，大小随可见天空高度自适应并避开顶部导航
  - 冰山：三种轮廓，白青冰峰 + 半透明水下冰体 + 水线泡沫与碎冰
  - 小帆船：奶白主帆与前帆、随波摇晃、缓慢漂移，舷窗透出暖光
  - 小渔船：驾驶舱、烟囱青烟、桅顶小旗与吊灯
  - 礁石灯塔：红白条纹塔身、守塔小屋、缓缓扫过的暖色光束
  - 航标浮标：红白或绿白罐形浮标，信号灯闪烁，周围扩散水波
  - 海鸥：偶尔有 1–3 只掠过水面上方
- 调试钩子：控制台可用 `window.__oceanSurface.state()` 查看本次抽到的水面，或 `window.__oceanSurface.rebuild({ base, warm, sunX, spec: [{ kind, xf }] })` 强制指定场景
