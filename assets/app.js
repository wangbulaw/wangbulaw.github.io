/* ============================================================
   一、灵感数据（2 张卡片；网格末尾的 ＋ 空白卡片用于占位“添加新卡片”）
   ============================================================ */
const CATEGORIES = [
  { key: 'all',     label: '全部' },
  { key: 'visual',  label: '视觉' },
  { key: 'space',   label: '空间' },
  { key: 'life',    label: '生活' },
  { key: 'product', label: '产品' }
];

const INSPIRATIONS = [
  {
    id: 'jiyang',
    title: '吉羊·如意',
    cat: 'visual', catLabel: '视觉 · IP 设计', glass: 'warm',
    cover: 'assets/jiyang-cover-opt.jpg',
    video: 'assets/video/master.m3u8',
    videoFallback: 'assets/video/fallback-360.mp4',
    note: 'assets/jiyang-note.png',
    sum: '把商周青铜器里的“羊”，做成一件羊脂玉质感的国潮 IP。',
    idea: '“羊，祥也。”《说文解字》开篇即释羊为祥。从字形到《诗经》，羊一路牵着祥、美、善、义四个文化概念，也是商周以来“丰饶”的象征。这个作品用玉雕里羊脂玉的温润材质，搭配西周至春秋战国时期文物的美术风格；再把同样寓意“吉祥如意”的商周柿蒂纹，用现代审美的几何动态重新解构，古老题材一下有了当下的呼吸感。',
    use: '找一个大主题（生肖、节气、器物），先挖出它背后真正在意的文化情绪，再换一种材质、一套现代图形语言去表达——旧符号不必照搬，可以重新设计它的“呈现方式”。',
    tags: ['东方美学', '生肖羊', '国潮', '玉雕质感', '柿蒂纹'],
    source: '来源：小红书 @稻草 · 同作者 B站投稿 <a href="https://www.bilibili.com/video/BV1C91mz6Eei/" target="_blank" rel="noopener noreferrer">《吉羊·如意》手搓建模和手绘贴图还有搞头吗</a> · 站酷主页 <a href="https://www.zcool.com.cn/u/ZMjY5NDA1Ng==" target="_blank" rel="noopener noreferrer">稻草</a> · #生肖羊 #美陈设计 #IP设计'
  },
  {
    id: 'opus-xmas',
    title: '铃动圣诞',
    cat: 'visual', catLabel: '视觉 · AI 短片', glass: 'warm', ratio: '16/9',
    cover: 'assets/opus-xmas-cover-opt.jpg',
    video: 'assets/video/opus-xmas/master.m3u8',
    videoFallback: 'assets/video/opus-xmas/fallback-360.mp4',
    sum: '金铃系着红丝带，穿行二十余个圣诞微缩场景，汇成一支暖冬短片。',
    idea: '这是一支由 Claude Opus 5.6 生成的圣诞短片：一根红丝带牵着一只金铃作为贯穿全片的线索，连续穿过极光雪原、冰晶碎旋、微缩小镇、针织驯鹿纹样、黄铜齿轮机械、姜饼村落、玩具火车、旋转木马、降临节日历小屋与暖炉客厅等二十多个质感迥异的圣诞场景。它把“转场”做成了叙事：铃铛和丝带既是挂件也是镜头牵引物，场景之间靠冰、毛毡、织线、黄铜、木与糖霜等材质切换来分章，每个小空间都有独立的光影、景深与飘雪。情绪由冷夜到暖屋一路收拢，最终落在窗内“圣诞快乐 MERRY CHRISTMAS”与“欢迎回家”的吊牌上，把节日里“归家”的心意稳稳接住。放在 AI 创作的语境里看，它的看点不是单帧画面，而是围绕“铃铛、丝带、冬季节日”这一统一母题，做足一整套连续镜头与材质语言。',
    use: '做系列画面或短片时，先定一个贯穿始终的小物件和一条情绪主线（由冷到暖、由外到家），让镜头牵着它穿过不同材质与场景；比一屏堆满元素更耐看，也更容易让观众记住。',
    tags: ['AI 短片', '圣诞主题', '微缩场景', '转场设计', '暖冬氛围'],
    source: '来源：哔哩哔哩 @悬剑听泉_Vincent · <a href="https://www.bilibili.com/video/BV1iUS8zREoW/" target="_blank" rel="noopener noreferrer">原帖：当你把opus5.6 逼到极限做出的圣诞视频</a>'
  }
];

/* ============================================================
   二、搜索框外框上的液态玻璃 — WebGL 着色器（纯代码，无图片素材）
   参考：Siri 液态玻璃的色散、透镜折射与高光轮廓；只画胶囊边缘的一圈玻璃外框，输入区保持透明
   ============================================================ */
function initSearchGlass () {
  const canvas = document.getElementById('search-glass');
  const root = document.documentElement;
  const input = document.getElementById('searchInput');
  if (!canvas) return;
  const box = canvas.parentElement;
  const HAS_SQ = !!(window.CSS && CSS.supports && CSS.supports('corner-shape', 'squircle'));

  function fallback () { root.classList.add('no-webgl'); }

  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance' })
          || canvas.getContext('experimental-webgl');
  if (!gl) { fallback(); return; }

  const VERT = [
    'attribute vec2 a_pos;',
    'void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }'
  ].join('\n');

  const FRAG = `precision highp float;

uniform vec2  u_res;      // 画布像素尺寸
uniform float u_time;
uniform vec2  u_mouse;    // 保留接口（极简版不做指针光斑）
uniform float u_hover;    // 悬停强度 0..1
uniform float u_focus;    // 聚焦强度 0..1
uniform float u_pulse;    // 点击 / 输入时的脉冲
uniform vec4  u_ripple;   // 保留接口（极简版不画涟漪）
uniform float u_intro;
uniform float u_radius;   // 内圆角半径（以搜索框高度为 1，由 CSS 计算值换算）
uniform float u_squircle; // 1 = CSS corner-shape: squircle（Apple 连续曲率圆角，n=4）

float sq(float x){ return x * x; }

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

/* 与 CSS 同一形状的圆角距离场：sqn=0 为普通圆角，sqn=1 为 n=4 超椭圆连续曲率圆角 */
float sdGlass(vec2 p, vec2 b, float r, float sqn){
  r = max(min(r, min(b.x, b.y)), 0.0001);
  vec2 q = abs(p) - b + r;
  vec2 qp = max(q, 0.0);
  float e;
  if (sqn > 0.5) {
    float ax = qp.x * qp.x; ax *= ax;
    float ay = qp.y * qp.y; ay *= ay;
    e = sqrt(sqrt(ax + ay));
  } else {
    e = length(qp);
  }
  return e + min(max(q.x, q.y), 0.0) - r;
}

/* 外法线：解析梯度，圆角处连续旋转，镜面光才能沿着轮廓平滑滑动 */
vec2 glassNormal(vec2 p, vec2 b, float r, float sqn){
  r = max(min(r, min(b.x, b.y)), 0.0001);
  vec2 q = abs(p) - b + r;
  vec2 qp = max(q, 0.0);
  vec2 g;
  if (qp.x > 0.00001 || qp.y > 0.00001) {
    if (sqn > 0.5) {
      float ax = qp.x * qp.x; ax *= ax;
      float ay = qp.y * qp.y; ay *= ay;
      float e = sqrt(sqrt(ax + ay));
      g = vec2(qp.x * qp.x * qp.x, qp.y * qp.y * qp.y) / max(e * e * e, 1e-5);
    } else {
      float e = length(qp);
      g = qp / e;
    }
  } else {
    g = normalize(p + vec2(1e-4, -1e-4));
  }
  return normalize(g * sign(p + vec2(1e-6)) + vec2(1e-6));
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  float H = u_res.y;
  vec2 uv = (frag - 0.5 * u_res) / H;
  float asp = u_res.x / H;
  float t = u_time;
  float px = 1.0 / H;                            /* 1 设备像素对应的 uv 长度 */

  float introE = smoothstep(0.0, 1.0, clamp(u_intro, 0.0, 1.0));
  float hover = clamp(u_hover, 0.0, 1.0);
  float focus = clamp(u_focus, 0.0, 1.0);
  float active = max(hover, focus);
  float energy = 0.80 + 0.20 * active;

  vec2 b = vec2(asp * 0.5, 0.5);
  float d = sdGlass(uv, b, u_radius, u_squircle);
  float edge = -d;                               /* 到外沿的内侧距离（>0 在框内） */
  vec2 nrm = glassNormal(uv, b, u_radius, u_squircle);
  float inside = smoothstep(-1.5 * px, 0.5 * px, edge);
  float ex = max(edge, 0.0) / px;                /* 内缩了多少设备像素 */

  /* 极简光照：一束缓慢摆动的主光 + 横向缓慢游走的光池，只负责勾出一条干净的轮廓 */
  vec2 L1 = normalize(vec2(-0.50 + 0.12 * sin(t * 0.16), 0.86));
  float nl1 = dot(nrm, L1);
  float key = pow(max(nl1, 0.0), 3.0);
  float keyS = pow(max(nl1, 0.0), 18.0);
  float opp = pow(max(dot(nrm, -L1), 0.0), 3.0);
  float travX = 0.30 * asp * sin(t * 0.18);
  float trav = 0.55 + 0.45 * exp(-sq((uv.x - travX) / (0.46 * asp)));
  float keyLit = key * trav;

  /* 一、1px 干净的镜面轮廓线：单层中性白，不拆 RGB，避免花哨彩边 */
  vec3 rimCol = vec3(0.94, 0.98, 1.0);
  float rim = exp(-sq((ex - 0.9) / 0.85)) * smoothstep(-0.5, 0.6, ex);
  vec3 L = rimCol * rim * (0.09 + 0.72 * keyLit + 0.16 * keyS + 0.16 * opp) * energy;
  L += rimCol * rim * (0.05 * active + 0.08 * u_pulse);

  /* 二、迎光侧很薄的一层内沿提亮：有厚度，但不再叠第二条内壁亮线 */
  float lift = exp(-sq((ex - 3.2) / 2.6)) * smoothstep(0.0, 1.2, ex);
  L += vec3(0.95, 0.98, 1.0) * lift * (0.022 + 0.18 * keyLit + 0.05 * keyS) * energy;

  /* 三、唯一一层贴壁柔光：只贴着边缘向内扩散，交互时略微增强 */
  float halo = exp(-max(edge, 0.0) / 0.075) * smoothstep(-0.004, 0.012, edge);
  vec3 haloCol = mix(vec3(0.78, 0.89, 0.96), vec3(0.98, 0.98, 0.95), clamp(0.5 + 0.5 * nrm.x, 0.0, 1.0));
  L += haloCol * halo * (0.028 + 0.10 * keyLit + 0.035 * active + 0.05 * u_pulse) * energy;

  L *= inside * introE;

  /* 轻微颗粒只落在有光的地方 */
  float frame = floor(t * 12.0);
  float grain = (hash21(frag + vec2(frame * 7.31, frame * 3.17)) - 0.5) * 0.012;
  float a = clamp(max(L.r, max(L.g, L.b)), 0.0, 1.0);
  L *= 1.0 + grain * step(0.02, a);
  gl_FragColor = vec4(max(L, 0.0), a);
}`;

  function compile (type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('[search-glass] shader compile error:', gl.getShaderInfoLog(sh));
      fallback();
      return null;
    }
    return sh;
  }
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('[search-glass] program link error:', gl.getProgramInfoLog(prog));
    fallback();
    return;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = {
    res:    gl.getUniformLocation(prog, 'u_res'),
    time:   gl.getUniformLocation(prog, 'u_time'),
    mouse:  gl.getUniformLocation(prog, 'u_mouse'),
    hover:  gl.getUniformLocation(prog, 'u_hover'),
    focus:  gl.getUniformLocation(prog, 'u_focus'),
    pulse:  gl.getUniformLocation(prog, 'u_pulse'),
    ripple: gl.getUniformLocation(prog, 'u_ripple'),
    intro:  gl.getUniformLocation(prog, 'u_intro'),
    radius: gl.getUniformLocation(prog, 'u_radius'),
    sq:     gl.getUniformLocation(prog, 'u_squircle')
  };

  function resize () {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round((canvas.clientWidth || 320) * dpr));
    const h = Math.max(1, Math.round((canvas.clientHeight || 56) * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    /* 圆角半径与形状跟 CSS 走：corner-shape: squircle 生效时用连续曲率圆角，否则用普通圆角 */
    const cs = box ? getComputedStyle(box) : null;
    const radPx = cs ? Math.max(0, (parseFloat(cs.borderTopLeftRadius) || 0) - (parseFloat(cs.borderTopWidth) || 0)) : 11;
    gl.uniform1f(U.radius, radPx / Math.max(1, canvas.clientHeight || 64));
    gl.uniform1f(U.sq, HAS_SQ ? 1 : 0);
  }
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('orientationchange', resize, { passive: true });
  if ('ResizeObserver' in window) {
    try { new ResizeObserver(resize).observe(canvas); } catch (e) {}
  }
  resize();

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const target = { x: 0, y: 0, hover: 0, focus: 0 };
  const smooth = { x: 0, y: 0, hover: 0, focus: 0 };

  function localPointer (e) {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    target.y = Math.max(-1, Math.min(1, 1 - ((e.clientY - r.top) / r.height) * 2));
  }

  let pulse = 0;
  let time = 0;
  let introStart = performance.now();
  let last = introStart;
  let inView = true;
  if ('IntersectionObserver' in window) {
    try {
      new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; }, { rootMargin: '80px 0px' }).observe(box || canvas);
    } catch (e) {}
  }
  const ripple = { x: 0, y: 0, t0: -999, s: 0 };

  /* 对外暴露的小接口：脉冲（点开灵感时闪一下）与涟漪（落点处扩散） */
  window.lens = {
    pulse: function (v) { pulse = Math.min(1.5, Math.max(pulse, v || 1)); },
    rippleAt: function (px, py, s) {
      const r = canvas.getBoundingClientRect();
      if (!r.height) return;
      ripple.x = (px - (r.left + r.width / 2)) / r.height;
      ripple.y = ((r.top + r.height / 2) - py) / r.height;
      ripple.t0 = time;
      ripple.s = s || 1;
    },
    rippleCenter: function () { ripple.x = 0; ripple.y = 0; ripple.t0 = time; ripple.s = 0.9; }
  };

  if (box) {
    box.addEventListener('pointerenter', function (e) { target.hover = 1; localPointer(e); }, { passive: true });
    box.addEventListener('pointermove', function (e) { target.hover = 1; localPointer(e); }, { passive: true });
    box.addEventListener('pointerleave', function () { target.hover = 0; target.x = 0; target.y = 0; }, { passive: true });
    box.addEventListener('pointerdown', function (e) {
      window.lens.rippleAt(e.clientX, e.clientY, 1.0);
      pulse = Math.max(pulse, 0.35);
    }, { passive: true });
  }
  if (input) {
    input.addEventListener('focus', function () { target.focus = 1; pulse = Math.max(pulse, 0.55); });
    input.addEventListener('blur', function () { target.focus = 0; });
    input.addEventListener('input', function () { pulse = Math.min(1.5, Math.max(pulse, 0.32)); });
  }

  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fallback(); }, false);

  function frame (now) {
    /* 离屏或后台标签页时跳过整个着色器绘制，只保留轻量的 rAF 占位 */
    if (document.hidden || !inView) { last = now; requestAnimationFrame(frame); return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt * (reduceMotion ? 0.25 : 1);
    const intro = Math.min(1, (now - introStart) / 1400);

    const ease = Math.min(1, dt * 4.5);
    smooth.x += (target.x - smooth.x) * ease;
    smooth.y += (target.y - smooth.y) * ease;
    smooth.hover += (target.hover - smooth.hover) * Math.min(1, dt * 8);
    smooth.focus += (target.focus - smooth.focus) * Math.min(1, dt * 6);

    pulse *= Math.pow(0.03, dt);
    if (pulse < 0.001) pulse = 0;
    if (ripple.s > 0 && time - ripple.t0 > 3.4) ripple.s = 0;

    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform1f(U.time, time);
    gl.uniform2f(U.mouse, smooth.x, smooth.y);
    gl.uniform1f(U.hover, smooth.hover);
    gl.uniform1f(U.focus, smooth.focus);
    gl.uniform1f(U.pulse, pulse);
    gl.uniform4f(U.ripple, ripple.x, ripple.y, ripple.t0, ripple.s);
    gl.uniform1f(U.intro, intro);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ============================================================
   三、导航栏的液态玻璃 + 下滑收起 / 上滑滑回
   · #nav-glass：一整块悬浮玻璃横条的 WebGL 着色器：沿边缘的细色散亮线、
     底部厚玻璃唇边、内部缓慢流动的水光与斜向扫光、指针靠近时边缘发亮
   · 页面向下滚动超过一小段距离后收起，向上滚动时滑回；回到顶部始终显示
   ============================================================ */
function initNavGlass () {
  const wrap = document.getElementById('navWrap');
  const nav = document.getElementById('siteNav');
  const canvas = document.getElementById('nav-glass');
  if (!wrap || !nav || !canvas) return;
  const HAS_SQ = !!(window.CSS && CSS.supports && CSS.supports('corner-shape', 'squircle'));

  /* ---------- 一、滚动显隐 ---------- */
  let lastY = Math.max(0, window.scrollY || 0);
  let downAcc = 0, upAcc = 0, hidden = false, ticking = false;
  function setHidden (v) {
    if (v === hidden) return;
    hidden = v;
    wrap.classList.toggle('nav-hidden', hidden);
  }
  function updateVisibility () {
    ticking = false;
    const y = Math.max(0, window.scrollY || 0);
    const dy = y - lastY;
    lastY = y;
    if (y <= 72) { downAcc = 0; upAcc = 0; setHidden(false); return; }
    if (dy > 0) { downAcc += dy; upAcc = 0; }
    else if (dy < 0) { upAcc += -dy; downAcc = 0; }
    if (!hidden && downAcc > 26) { downAcc = 0; setHidden(true); }
    else if (hidden && upAcc > 16) { upAcc = 0; setHidden(false); }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateVisibility); }
  }, { passive: true });
  /* 键盘 Tab 或点击让焦点落回导航时，自动把导航唤出来 */
  wrap.addEventListener('focusin', function () { setHidden(false); });

  /* ---------- 二、WebGL 液态玻璃边缘 ---------- */
  let gl = null;
  try {
    gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance' })
      || canvas.getContext('experimental-webgl');
  } catch (e) { gl = null; }
  if (!gl) { nav.classList.add('nav-plain'); return; }

  const VERT = [
    'attribute vec2 a_pos;',
    'void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }'
  ].join('\n');

  const FRAG = `precision highp float;

uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_mouse;    // 保留接口（极简版不做指针光斑）
uniform float u_hover;
uniform float u_intro;
uniform float u_radius;   // 内圆角半径（以导航条高度为 1）
uniform float u_squircle; // 1 = CSS corner-shape: squircle（连续曲率圆角，n=4）

float sq(float x){ return x * x; }
float hash21(vec2 p){
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

/* 与 CSS 同一形状的圆角距离场：sqn=0 圆形圆角，sqn=1 n=4 超椭圆连续曲率圆角 */
float sdGlass(vec2 p, vec2 b, float r, float sqn){
  r = max(min(r, min(b.x, b.y)), 0.0001);
  vec2 q = abs(p) - b + r;
  vec2 qp = max(q, 0.0);
  float e;
  if (sqn > 0.5) {
    float ax = qp.x * qp.x; ax *= ax;
    float ay = qp.y * qp.y; ay *= ay;
    e = sqrt(sqrt(ax + ay));
  } else {
    e = length(qp);
  }
  return e + min(max(q.x, q.y), 0.0) - r;
}

vec2 glassNormal(vec2 p, vec2 b, float r, float sqn){
  r = max(min(r, min(b.x, b.y)), 0.0001);
  vec2 q = abs(p) - b + r;
  vec2 qp = max(q, 0.0);
  vec2 g;
  if (qp.x > 0.00001 || qp.y > 0.00001) {
    if (sqn > 0.5) {
      float ax = qp.x * qp.x; ax *= ax;
      float ay = qp.y * qp.y; ay *= ay;
      float e = sqrt(sqrt(ax + ay));
      g = vec2(qp.x * qp.x * qp.x, qp.y * qp.y * qp.y) / max(e * e * e, 1e-5);
    } else {
      float e = length(qp);
      g = qp / e;
    }
  } else {
    g = normalize(p + vec2(1e-4, -1e-4));
  }
  return normalize(g * sign(p + vec2(1e-6)) + vec2(1e-6));
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  float H = u_res.y;
  vec2 uv = (frag - 0.5 * u_res) / H;
  float asp = u_res.x / H;
  float t = u_time;
  float px = 1.0 / H;
  float introE = smoothstep(0.0, 1.0, clamp(u_intro, 0.0, 1.0));
  float hover = clamp(u_hover, 0.0, 1.0);
  float energy = 0.82 + 0.18 * hover;

  vec2 b = vec2(asp * 0.5, 0.5);
  float d = sdGlass(uv, b, u_radius, u_squircle);
  float edge = -d;                               /* 到外沿的内侧距离（>0 在条内） */
  vec2 nrm = glassNormal(uv, b, u_radius, u_squircle);
  float inside = smoothstep(-1.5 * px, 0.5 * px, edge);
  float ex = max(edge, 0.0) / px;                /* 内缩了多少设备像素 */

  /* 极简光照：左上主光（角度只轻微呼吸）+ 很轻的横向游走，让亮边安静地停在迎光侧 */
  vec2 L1 = normalize(vec2(-0.50 + 0.10 * sin(t * 0.14), 0.86));
  float nl1 = dot(nrm, L1);
  float key = pow(max(nl1, 0.0), 3.0);
  float keyS = pow(max(nl1, 0.0), 18.0);
  float opp = pow(max(dot(nrm, -L1), 0.0), 3.0);
  float travX = 0.26 * asp * sin(t * 0.16);
  float trav = 0.72 + 0.28 * exp(-sq((uv.x - travX) / (0.44 * asp)));
  float keyLit = key * trav;

  /* 一、1px 单层中性白轮廓线：不拆 RGB、不叠内壁第二条线 */
  vec3 rimCol = vec3(0.94, 0.98, 1.0);
  float rim = exp(-sq((ex - 0.9) / 0.85)) * smoothstep(-0.5, 0.6, ex);
  vec3 L = rimCol * rim * (0.07 + 0.58 * keyLit + 0.14 * keyS + 0.10 * opp) * energy;

  /* 二、迎光侧薄薄一层内沿提亮 */
  float lift = exp(-sq((ex - 2.6) / 2.2)) * smoothstep(0.0, 1.2, ex);
  L += vec3(0.95, 0.98, 1.0) * lift * (0.014 + 0.075 * keyLit + 0.03 * keyS) * energy;

  /* 三、唯一一层贴壁柔光，只在悬停时略微增强 */
  float halo = exp(-max(edge, 0.0) / 0.085) * smoothstep(-0.004, 0.012, edge);
  vec3 haloCol = mix(vec3(0.78, 0.89, 0.96), vec3(0.98, 0.98, 0.95), clamp(0.5 + 0.5 * nrm.x, 0.0, 1.0));
  L += haloCol * halo * (0.018 + 0.07 * keyLit + 0.025 * hover) * energy;

  L *= inside * introE;

  float frame = floor(t * 12.0);
  float grain = (hash21(frag + vec2(frame * 7.31, frame * 3.17)) - 0.5) * 0.010;
  float a = clamp(max(L.r, max(L.g, L.b)), 0.0, 1.0);
  L *= 1.0 + grain * step(0.02, a);
  gl_FragColor = vec4(max(L, 0.0), a);
}`;

  function compile (type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('[nav-glass] shader compile error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { nav.classList.add('nav-plain'); return; }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('[nav-glass] program link error:', gl.getProgramInfoLog(prog));
    nav.classList.add('nav-plain');
    return;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = {
    res:    gl.getUniformLocation(prog, 'u_res'),
    time:   gl.getUniformLocation(prog, 'u_time'),
    mouse:  gl.getUniformLocation(prog, 'u_mouse'),
    hover:  gl.getUniformLocation(prog, 'u_hover'),
    intro:  gl.getUniformLocation(prog, 'u_intro'),
    radius: gl.getUniformLocation(prog, 'u_radius'),
    sq:     gl.getUniformLocation(prog, 'u_squircle')
  };

  function resize () {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round((canvas.clientWidth || 600) * dpr));
    const h = Math.max(1, Math.round((canvas.clientHeight || 58) * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    /* 圆角半径与形状跟 CSS 走，着色器的轮廓光才能和真实裁剪边缘重合 */
    const cs = getComputedStyle(nav);
    const radPx = Math.max(0, (parseFloat(cs.borderTopLeftRadius) || 0) - (parseFloat(cs.borderTopWidth) || 0));
    gl.uniform1f(U.radius, radPx / Math.max(1, canvas.clientHeight || 56));
    gl.uniform1f(U.sq, HAS_SQ ? 1 : 0);
  }
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('orientationchange', resize, { passive: true });
  if ('ResizeObserver' in window) {
    try { new ResizeObserver(resize).observe(canvas); } catch (e) {}
  }
  resize();

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const target = { x: 0, y: 0, hover: 0 };
  const smooth = { x: 0, y: 0, hover: 0 };

  function localPointer (e) {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    target.y = Math.max(-1, Math.min(1, 1 - ((e.clientY - r.top) / r.height) * 2));
  }
  nav.addEventListener('pointerenter', function (e) { target.hover = 1; localPointer(e); }, { passive: true });
  nav.addEventListener('pointermove', function (e) { target.hover = 1; localPointer(e); }, { passive: true });
  nav.addEventListener('pointerleave', function () { target.hover = 0; target.x = 0; target.y = 0; }, { passive: true });
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); nav.classList.add('nav-plain'); }, false);

  let time = 0;
  const introStart = performance.now();
  let last = introStart;
  let inView = true;
  if ('IntersectionObserver' in window) {
    try {
      new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; }, { rootMargin: '40px 0px' }).observe(nav);
    } catch (e) {}
  }

  function frame (now) {
    /* 导航收起、离屏或标签页在后台时不再重绘玻璃，滚回 / 上滑时自动恢复 */
    if (hidden || document.hidden || !inView) { last = now; requestAnimationFrame(frame); return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt * (reduceMotion ? 0.25 : 1);
    const intro = Math.min(1, (now - introStart) / 1300);
    const ease = Math.min(1, dt * 4.5);
    smooth.x += (target.x - smooth.x) * ease;
    smooth.y += (target.y - smooth.y) * ease;
    smooth.hover += (target.hover - smooth.hover) * Math.min(1, dt * 7);

    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform1f(U.time, time);
    gl.uniform2f(U.mouse, smooth.x, smooth.y);
    gl.uniform1f(U.hover, smooth.hover);
    gl.uniform1f(U.intro, intro);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ============================================================
   四、卡片的液态玻璃光照层 — 每张卡片一块 WebGL 画布（透明叠加）
   只画高光、棱镜色散、流动光丝与涟漪，用 mix-blend-mode: screen 叠在内容之上
   ============================================================ */
function initCardGlass () {
  const HAS_SQ = !!(window.CSS && CSS.supports && CSS.supports('corner-shape', 'squircle'));
  const VERT = [
    'attribute vec2 a_pos;',
    'void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }'
  ].join('\n');

  const FRAG = `precision highp float;

uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_mouse;    // 指针在卡片内的位置（-1..1）
uniform float u_hover;
uniform float u_pulse;
uniform float u_intro;
uniform float u_mode;     // 0 内容卡片；1 空白「＋」卡片（液体更活跃）
uniform vec4  u_ripple;   // x, y, startTime, strength（uv：卡片高度 = 1）
uniform vec3  u_tintA;    // 暖色：金
uniform vec3  u_tintB;    // 冷色：蓝
uniform vec3  u_tintC;    // 第三色：赭红 / 月白
uniform float u_radius;   // 内圆角半径（以卡片高度为 1，由 CSS 计算值换算）
uniform float u_squircle; // 1 = CSS corner-shape: squircle（Apple 连续曲率圆角，n=4）

float sq(float x){ return x * x; }

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

/* 与 CSS 同一形状的圆角距离场：sqn=0 圆形圆角，sqn=1 连续曲率圆角（n=4 超椭圆角） */
float sdGlass(vec2 p, vec2 b, float r, float sqn){
  r = max(min(r, min(b.x, b.y)), 0.0001);
  vec2 q = abs(p) - b + r;
  vec2 qp = max(q, 0.0);
  float e;
  if (sqn > 0.5) {
    /* n=4 超椭圆：e = (x^4 + y^4)^(1/4)，用两次 sqrt 代替 pow，结果完全一致但更快 */
    float ax = qp.x * qp.x; ax *= ax;
    float ay = qp.y * qp.y; ay *= ay;
    e = sqrt(sqrt(ax + ay));
  } else {
    e = length(qp);
  }
  return e + min(max(q.x, q.y), 0.0) - r;
}

/* 外法线：圆角 / 超椭圆距离场的解析梯度；圆角处法线连续旋转，镜面高光才能沿着轮廓滑过去 */
vec2 glassNormal(vec2 p, vec2 b, float r, float sqn){
  r = max(min(r, min(b.x, b.y)), 0.0001);
  vec2 q = abs(p) - b + r;
  vec2 qp = max(q, 0.0);
  vec2 g;
  if (qp.x > 0.00001 || qp.y > 0.00001) {
    if (sqn > 0.5) {
      /* 解析梯度：de/dx = x^3 / e^3（e 为 n=4 超椭圆范数），同样用乘法代替 pow */
      float ax = qp.x * qp.x; ax *= ax;
      float ay = qp.y * qp.y; ay *= ay;
      float e = sqrt(sqrt(ax + ay));
      g = vec2(qp.x * qp.x * qp.x, qp.y * qp.y * qp.y) / max(e * e * e, 1e-5);
    } else {
      float e = length(qp);
      g = qp / e;
    }
  } else {
    g = normalize(p + vec2(1e-4, -1e-4));
  }
  return normalize(g * sign(p + vec2(1e-6)) + vec2(1e-6));
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  float H = u_res.y;
  vec2 uv = (frag - 0.5 * u_res) / H;          /* y ∈ [-0.5, 0.5]，高度 = 1 */
  float asp = u_res.x / H;
  float t = u_time;
  float px = 1.0 / H;

  float introE = smoothstep(0.0, 1.0, clamp(u_intro, 0.0, 1.0));
  float hover = clamp(u_hover, 0.0, 1.0);
  float pulse = clamp(u_pulse, 0.0, 1.5);

  vec2 b = vec2(asp * 0.5, 0.5);
  float d = sdGlass(uv, b, u_radius, u_squircle);
  float e = -d;                                  /* 到卡片边缘的内侧距离 */
  vec2 nrm = glassNormal(uv, b, u_radius, u_squircle);
  float inner = smoothstep(0.0, 0.005, e);
  float inside = smoothstep(-1.5 * px, 0.5 * px, e);
  float ex = max(e, 0.0) / px;

  vec2 mp = vec2(u_mouse.x * asp * 0.5, u_mouse.y * 0.5);
  vec3 L = vec3(0.0);

  /* 环境光：主光左上、辅光右侧，光源缓慢摆动 */
  vec2 L1 = normalize(vec2(-0.50 + 0.16 * sin(t * 0.17 + 0.6), 0.86));
  vec2 L2 = normalize(vec2(0.82, 0.24 - 0.12 * sin(t * 0.14)));
  float nl1 = dot(nrm, L1);
  float key = pow(max(nl1, 0.0), 3.0);
  float keyS = pow(max(nl1, 0.0), 14.0);
  float fill = pow(max(dot(nrm, L2), 0.0), 4.0);
  float opp = pow(max(dot(nrm, -L1), 0.0), 3.0);

  /* 光池沿卡片上沿缓慢滑过 */
  float travX = 0.34 * asp * sin(t * 0.19 + 1.1);
  float trav = 0.42 + 0.58 * exp(-sq((uv.x - travX) / (0.44 * asp)));
  float keyLit = key * trav;
  float energy = 0.74 + 0.26 * hover + 0.22 * pulse;

  /* ---------- 1. 大面水光：宽而缓的冷暖偏移，克制、不抢内容 ---------- */
  float sheen = 0.5 + 0.5 * sin((uv.x * 1.1 + uv.y * 1.5) + t * 0.08 + 0.8);
  float sheen2 = smoothstep(0.42, 0.92, 0.5 + 0.5 * sin(uv.y * 2.1 - uv.x * 0.7 - t * 0.055 + 2.2));
  vec3 liqCol = mix(u_tintB, u_tintA, smoothstep(-0.3, 0.5, uv.y));
  L += liqCol * (sheen * 0.020 + sheen2 * 0.026) * (0.55 + 0.45 * introE) * (0.75 + 0.35 * hover + 0.25 * pulse);
  L += mix(u_tintB, vec3(0.86, 0.94, 1.0), 0.5) * pulse * 0.045 * inner;

  /* ---------- 2. 指针处的柔光 ---------- */
  vec2 mq = (uv - mp) * vec2(0.60, 0.82);
  float md = length(mq);
  L += mix(u_tintB, vec3(1.0), 0.55) * exp(-md * 4.6) * (0.012 + 0.050 * hover + 0.035 * pulse);
  L += vec3(0.86, 0.93, 1.0) * exp(-sq((md - 0.30 - 0.03 * sin(t * 1.4)) / 0.026)) * 0.014 * hover;

  /* ---------- 3. 玻璃表面：缓慢扫过的镜面高光 ---------- */
  vec2 sdir = normalize(vec2(0.74, 0.67));
  float sc = dot(uv, sdir);
  float sweepPos = mod(t * 0.038 * (1.0 + 0.5 * u_mode) + 0.50, 1.55) - 0.775;
  float sweep = exp(-sq((sc - sweepPos) / 0.095));
  float sweepFine = exp(-sq((sc - sweepPos - 0.140) / 0.016));
  float sweepFine2 = exp(-sq((sc - sweepPos - 0.205) / 0.009));
  float swAmt = mix(0.018, 0.028, u_mode) * (0.55 + 0.45 * hover + 0.45 * pulse) * introE;
  L += vec3(0.90, 0.95, 1.0) * (sweep + sweepFine * 0.80 + sweepFine2 * 0.50) * swAmt;

  /* 常驻在玻璃上的斜向窗光：一条宽而淡的反光带，让卡片静置时也像一块玻璃 */
  float winBand = exp(-sq((sc + 0.36 - 0.05 * u_mouse.x * hover) / 0.075)) * smoothstep(0.03, 0.16, e);
  L += vec3(0.90, 0.93, 0.90) * winBand * (0.034 + 0.014 * hover) * introE;

  /* ---------- 4. 顶部的窗光与底部的内壁反光 ---------- */
  float topGloss = exp(-sq((uv.y - (b.y - 0.105)) / 0.050)) * smoothstep(0.025, 0.13, e);
  topGloss *= 0.70 + 0.30 * cos((uv.x - 0.15 * u_mouse.x) * 2.3);
  L += vec3(0.93, 0.96, 1.0) * topGloss * (0.022 + 0.026 * hover + 0.018 * pulse);

  float bounce = exp(-sq((uv.y + b.y - 0.060) / 0.030)) * smoothstep(0.03, 0.13, e);
  bounce *= 0.68 + 0.32 * cos((uv.x + 0.20 * u_mouse.x) * 2.7 + 0.6);
  L += mix(vec3(0.72, 0.83, 1.0), u_tintB, 0.28) * bounce * (0.024 + 0.020 * hover + 0.022 * pulse);

  /* ---------- 5. 轮廓发丝线：极细的带色散玻璃棱，只亮在迎光侧 ---------- */
  vec3 hairCol = mix(u_tintB, vec3(0.985, 0.995, 1.0), 0.72);
  vec3 hair = vec3(
    exp(-sq((ex + 0.50 - 1.50) / 1.05)),
    exp(-sq((ex - 1.50) / 1.05)),
    exp(-sq((ex - 0.50 - 1.50) / 1.05)));
  hair *= smoothstep(-0.6, 0.6, ex);
  L += hair * hairCol * (0.08 + 0.80 * keyLit + 0.18 * keyS + 0.22 * fill) * energy * mix(0.40, 1.0, introE);

  /* ---------- 6. 主镜面高光带：迎光侧一条有厚度的亮带 ---------- */
  float specBand = exp(-sq((ex - 5.0) / 3.4)) * smoothstep(0.0, 1.6, ex);
  L += mix(hairCol, vec3(0.97, 0.99, 1.0), 0.6) * specBand
       * (0.036 + 0.34 * keyLit + 0.08 * fill + 0.08 * keyS) * energy * mix(0.40, 1.0, introE);

  /* ---------- 7. 内壁反射：玻璃厚度里的第二条光；迎光侧偏冷，对侧偏暖 ---------- */
  float innerLine = exp(-sq((ex - 8.0) / 3.4));
  vec3 menCol = mix(vec3(0.76, 0.90, 1.0), u_tintA, clamp(0.35 + 0.5 * nrm.x + 0.15 * nrm.y, 0.0, 1.0));
  L += menCol * innerLine * (0.028 + 0.08 * keyLit + 0.14 * opp + 0.06 * fill) * energy;

  /* ---------- 8. 贴壁光晕 + 宽幅内发光：让光晕真正亮起来，并随交互增强 ---------- */
  float halo = exp(-max(e, 0.0) / 0.020) * inner;
  float wide = exp(-max(e, 0.0) / 0.058) * inner;
  vec3 haloCol = mix(mix(u_tintB, vec3(0.80, 0.92, 1.0), 0.65), vec3(1.0, 0.95, 0.88), clamp(0.42 + 0.5 * nrm.x + 0.18 * nrm.y, 0.0, 1.0));
  L += haloCol * halo * (0.060 + 0.16 * keyLit + 0.07 * fill + 0.04 * opp + 0.045 * hover + 0.09 * pulse) * energy;
  L += mix(u_tintB, vec3(0.84, 0.93, 1.0), 0.55) * wide
       * (0.013 + 0.022 * keyLit + 0.020 * hover + 0.040 * pulse);

  /* 左上角冷光、右上角暖光：用连续圆角上的实际角心定位 */
  vec2 c1p = vec2(-b.x + u_radius, b.y - u_radius);
  vec2 c2p = vec2( b.x - u_radius, b.y - u_radius);
  float c1 = exp(-length((uv - c1p) * vec2(0.9, 1.1)) / 0.085);
  float c2 = exp(-length((uv - c2p) * vec2(0.9, 1.1)) / 0.085);
  L += u_tintB * c1 * exp(-max(e, 0.0) / 0.024) * (0.024 + 0.012 * hover);
  L += u_tintA * c2 * exp(-max(e, 0.0) / 0.024) * (0.024 + 0.012 * hover);

  /* ---------- 9. 点击涟漪 ---------- */
  float rt = t - u_ripple.z;
  if (u_ripple.w > 0.001 && rt > 0.0 && rt < 3.0) {
    float rr = length((uv - u_ripple.xy) * vec2(0.92, 1.0));
    float front = rt * 0.40;
    float ring = exp(-sq((rr - front) / 0.042)) * exp(-rt * 1.7) * u_ripple.w;
    float wake = exp(-sq((rr - front + 0.085) / 0.030)) * exp(-rt * 2.2) * u_ripple.w * 0.35;
    L += vec3(0.84, 0.92, 1.0) * (ring + wake) * 0.22;
  }

  L *= inner * inside;
  L *= mix(0.40, 1.0, introE);
  L = max(L, 0.0);

  /* 预乘 alpha 输出，交给 CSS mix-blend-mode: screen 做加光叠加 */
  float a = clamp(max(L.r, max(L.g, L.b)), 0.0, 1.0);
  gl_FragColor = vec4(L, a);
}`;

  const PALETTES = {
    warm:  { a: [0.92, 0.78, 0.60], b: [0.58, 0.72, 0.74], c: [0.86, 0.54, 0.40] },
    prism: { a: [0.88, 0.80, 0.66], b: [0.60, 0.74, 0.76], c: [0.82, 0.76, 0.64] }
  };

  const glOpts = { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance' };
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const instances = [];
  let sharedTime = 0;
  let lastNow = performance.now();
  let started = false;

  function compile (gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('[card-glass] shader compile error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function createProgram (gl) {
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('[card-glass] program link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  function create (el) {
    const canvas = el.querySelector('.card-glass');
    if (!canvas) return null;
    const gl = canvas.getContext('webgl', glOpts) || canvas.getContext('experimental-webgl', glOpts);
    if (!gl) { canvas.style.display = 'none'; return null; }
    const prog = createProgram(gl);
    if (!prog) { canvas.style.display = 'none'; return null; }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U = {
      res:    gl.getUniformLocation(prog, 'u_res'),
      time:   gl.getUniformLocation(prog, 'u_time'),
      mouse:  gl.getUniformLocation(prog, 'u_mouse'),
      hover:  gl.getUniformLocation(prog, 'u_hover'),
      pulse:  gl.getUniformLocation(prog, 'u_pulse'),
      intro:  gl.getUniformLocation(prog, 'u_intro'),
      mode:   gl.getUniformLocation(prog, 'u_mode'),
      ripple: gl.getUniformLocation(prog, 'u_ripple'),
      tintA:  gl.getUniformLocation(prog, 'u_tintA'),
      tintB:  gl.getUniformLocation(prog, 'u_tintB'),
      tintC:  gl.getUniformLocation(prog, 'u_tintC'),
      radius: gl.getUniformLocation(prog, 'u_radius'),
      sq:     gl.getUniformLocation(prog, 'u_squircle')
    };
    gl.clearColor(0, 0, 0, 0);

    const pal = PALETTES[el.dataset.glass] || PALETTES.prism;
    const inst = {
      el: el, canvas: canvas, gl: gl, U: U,
      tintA: pal.a, tintB: pal.b, tintC: pal.c,
      mode: el.hasAttribute('data-blank') ? 1 : 0,
      w: 0, h: 0, born: sharedTime, intro: 0,
      target: { x: 0, y: 0, hover: 0 },
      smooth: { x: 0, y: 0, hover: 0 },
      pulse: 0,
      ripple: { x: 0, y: 0, t0: -99, s: 0 },
      phase: el.dataset.glass === 'warm' ? 0.0 : 2.4,
      active: true, dead: false
    };

    function resize () {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round((el.clientWidth || 320) * dpr));
      const h = Math.max(1, Math.round((el.clientHeight || 380) * dpr));
      if (inst.w !== w || inst.h !== h) {
        inst.w = w; inst.h = h;
        canvas.width = w; canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      /* 圆角半径与形状跟 CSS 走（之前固定用 0.074×高 ≈ 33px，和 16px 的裁剪圆角对不上，圆角高光会被切掉） */
      const cs = getComputedStyle(el);
      const radPx = Math.max(0, (parseFloat(cs.borderTopLeftRadius) || 0) - (parseFloat(cs.borderTopWidth) || 0));
      gl.uniform1f(U.radius, radPx / Math.max(1, el.clientHeight || 380));
      gl.uniform1f(U.sq, HAS_SQ ? 1 : 0);
    }
    inst.resize = resize;
    resize();
    if ('ResizeObserver' in window) {
      try { inst.ro = new ResizeObserver(resize); inst.ro.observe(el); } catch (e) {}
    }
    if ('IntersectionObserver' in window) {
      try {
        inst.io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { inst.active = en.isIntersecting; });
        }, { rootMargin: '140px 0px' });
        inst.io.observe(el);
      } catch (e) {}
    }

    function local (e) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      inst.target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      inst.target.y = Math.max(-1, Math.min(1, 1 - ((e.clientY - r.top) / r.height) * 2));
    }
    el.addEventListener('pointerenter', function (e) { inst.target.hover = 1; local(e); }, { passive: true });
    el.addEventListener('pointermove', function (e) { inst.target.hover = 1; local(e); }, { passive: true });
    el.addEventListener('pointerleave', function () { inst.target.hover = 0; inst.target.x = 0; inst.target.y = 0; }, { passive: true });
    el.addEventListener('pointerdown', function (e) {
      const r = el.getBoundingClientRect();
      if (!r.height) return;
      inst.ripple.x = (e.clientX - (r.left + r.width / 2)) / r.height;
      inst.ripple.y = ((r.top + r.height / 2) - e.clientY) / r.height;
      inst.ripple.t0 = sharedTime + inst.phase;
      inst.ripple.s = 1;
      inst.pulse = Math.max(inst.pulse, 0.55);
    }, { passive: true });
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault(); inst.dead = true; canvas.style.display = 'none';
    }, false);

    return inst;
  }

  function dispose (inst) {
    try { if (inst.ro) inst.ro.disconnect(); } catch (e) {}
    try { if (inst.io) inst.io.disconnect(); } catch (e) {}
    try {
      const ext = inst.gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    } catch (e) {}
    inst.dead = true;
  }

  function draw (inst) {
    const gl = inst.gl;
    const U = inst.U;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.res, inst.w, inst.h);
    gl.uniform1f(U.time, sharedTime + inst.phase);
    gl.uniform2f(U.mouse, inst.smooth.x, inst.smooth.y);
    gl.uniform1f(U.hover, inst.smooth.hover);
    gl.uniform1f(U.pulse, inst.pulse);
    gl.uniform1f(U.intro, inst.intro);
    gl.uniform1f(U.mode, inst.mode);
    gl.uniform4f(U.ripple, inst.ripple.x, inst.ripple.y, inst.ripple.t0, inst.ripple.s);
    gl.uniform3fv(U.tintA, inst.tintA);
    gl.uniform3fv(U.tintB, inst.tintB);
    gl.uniform3fv(U.tintC, inst.tintC);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function frame (now) {
    if (document.hidden) { lastNow = now; requestAnimationFrame(frame); return; }
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    sharedTime += dt * (reduceMotion ? 0.25 : 1);

    for (let i = 0; i < instances.length; i++) {
      const inst = instances[i];
      if (inst.dead) continue;
      inst.intro = Math.min(1, Math.max(0, (sharedTime - inst.born) / 1.2));
      inst.pulse *= Math.pow(0.03, dt);
      if (inst.pulse < 0.001) inst.pulse = 0;
      if (inst.ripple.s > 0 && (sharedTime + inst.phase - inst.ripple.t0) > 3.3) inst.ripple.s = 0;
      const ease = Math.min(1, dt * 5);
      inst.smooth.x += (inst.target.x - inst.smooth.x) * ease;
      inst.smooth.y += (inst.target.y - inst.smooth.y) * ease;
      inst.smooth.hover += (inst.target.hover - inst.smooth.hover) * Math.min(1, dt * 8);
      if (!inst.active) continue;
      draw(inst);
    }
    requestAnimationFrame(frame);
  }

  window.cardGlass = {
    refresh: function () {
      while (instances.length) dispose(instances.pop());
      const cards = document.querySelectorAll('.card');
      for (let i = 0; i < cards.length; i++) {
        const inst = create(cards[i]);
        if (inst) { inst.born = sharedTime; instances.push(inst); }
      }
      if (!started) {
        started = true;
        lastNow = performance.now();
        requestAnimationFrame(frame);
      }
    }
  };
  window.cardGlass.refresh();
}

/* ============================================================
   四、海面与深海 — 真实摄影海面 + 滚动下潜（0 → 10,935 m）
   · #ocean-bg   DOM 分层：真实海面视频（Mixkit #33797，裁切到水线约 47%）
                 → 入水光柱视频（Mixkit #35659）→ 五段深水色阶 → NOAA 深海海床照片
   · #ocean-life 2D 画布：气泡、海雪、发光浮游、按深度随机偶遇的真实生物照片、点击声呐涟漪
   滚动深度 0 → 10,935 m（挑战者深渊），不在页面上显示深度读数；
   所有景物与生物均使用真实摄影素材（Mixkit / Pexels / Pixnio / NOAA，来源与许可见 README）。
   技术参考：three.js Water/Ocean 的太阳高光与法线思路、dli/waves 的 Gerstner 波、
   Popov72/OceanDemo 与 WebTide 的分层水体与下潜镜头；为兼顾弱网首屏与稳帧，
   本站用预先调色的摄影视频 + DOM 合成替代运行时着色器海面。
   ============================================================ */
function initOceanDive () {
  const docEl = document.documentElement;
  const bg = document.getElementById('ocean-bg');
  const life = document.getElementById('ocean-life');
  if (!bg || !life) return;
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const TAU = Math.PI * 2;
  const rand = function (a, b) { return a + Math.random() * (b - a); };
  const clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  const smoothstep = function (a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  const surfaceLayer = document.getElementById('ocean-surface');
  const surfaceVideo = document.getElementById('oceanSurfaceVideo');
  const shallowLayer = document.getElementById('ocean-shallow');
  const shallowVideo = document.getElementById('oceanShallowVideo');
  const seabedLayer = document.getElementById('ocean-seabed');
  const boat = document.getElementById('oceanBoat');
  const zones = {};
  Array.prototype.forEach.call(bg.querySelectorAll('.ocean-zone'), function (el) { zones[el.getAttribute('data-zone')] = el; });

  /* ---------- 一、深度模型：0 m（海面）→ 10,935 m（挑战者深渊） ---------- */
  const D_MAX = 10935, D_START = 0.064, D_SPAN = 1 - D_START, D_GAMMA = 1.12;
  function depthAt (p) {
    const q = clamp((p - D_START) / D_SPAN);
    return D_MAX * Math.pow(q, D_GAMMA);
  }
  function zoneWeights (m) {
    const tw = smoothstep(160, 470, m);
    const mid = smoothstep(850, 1600, m);
    const aby = smoothstep(3600, 5200, m);
    const had = smoothstep(6200, 7800, m);
    return [1 - tw, tw * (1 - mid), mid * (1 - aby), aby * (1 - had), had];
  }

  /* ---------- 二、每次进入的随机化：水线高低 / 落日左右 / 海面起点 / 帆船有无与位置 ---------- */
  let lw = 0, lh = 0;
  let surfFlip = Math.random() < 0.46 ? -1 : 1;
  let surfZoom = rand(1.045, 1.095);
  let surfPosX = rand(30, 70);
  let surfShift = rand(-0.011, 0.010);   /* 相对视口高度：让每次进来水线略高或略低 */
  let surfHorizonY = 0;
  let surfReady = false;
  let lastP = 0;
  let shallowAsked = false;
  let boatOn = Math.random() < 0.64;
  const boatCfg = {
    xf: rand(0.57, 0.80), scale: rand(0.84, 1.14),
    flip: Math.random() < 0.5 ? -1 : 1, ph: rand(0, TAU), bob: rand(0.75, 1.25)
  };
  let boatH = 0, boatTop = 0, boatX = 0;

  /* 素材 surface-720.mp4 中水线在画面高度约 47.8% 处；object-fit:cover 后按比例换算到视口像素 */
  function layoutSurface () {
    if (!surfReady) return;
    const aspect = lw / Math.max(1, lh);
    const VA = 16 / 9;
    let base = 0.478;
    if (aspect > VA) base = 0.5 + (base - 0.5) * (aspect / VA);
    /* CSS 为 translateY(s) scale(z)：先绕中心缩放，再整体平移 */
    let hy = lh * (0.5 + (base - 0.5) * surfZoom) + surfShift * lh;
    hy = Math.max(lh * 0.36, Math.min(lh * 0.58, hy));
    surfHorizonY = hy;
    if (boat && boatOn) {
      const baseH = lw < 700 ? lw * 0.118 : lw * 0.060;
      boatH = Math.round(Math.max(38, Math.min(104, baseH * boatCfg.scale)));
      boatX = Math.round(lw * boatCfg.xf);
      boatTop = Math.round(surfHorizonY - boatH + 2);
      boat.hidden = false;
      boat.style.left = boatX + 'px';
      boat.style.top = boatTop + 'px';
      boat.style.height = boatH + 'px';
      boat.style.width = 'auto';
    } else if (boat) {
      boat.hidden = true;
    }
  }

  function tryPlay (v) {
    if (!v || reduceMotion) return;
    if (!v.paused) return;
    try {
      const pr = v.play();
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }

  function setupSurfaceVideo () {
    if (!surfaceVideo) return;
    surfaceVideo.muted = true;
    surfaceVideo.loop = true;
    surfaceVideo.playsInline = true;
    const seek = function () {
      try {
        const d = surfaceVideo.duration;
        if (isFinite(d) && d > 1.2) surfaceVideo.currentTime = rand(0.15, Math.max(0.3, d - 0.3));
      } catch (e) {}
    };
    if (surfaceVideo.readyState >= 1) seek();
    else surfaceVideo.addEventListener('loadedmetadata', seek, { once: true });
    surfaceVideo.style.setProperty('--sz', surfZoom.toFixed(3));
    surfaceVideo.style.setProperty('--sflip', String(surfFlip));
    surfaceVideo.style.setProperty('--sy', (surfShift * lh).toFixed(1) + 'px');
    surfaceVideo.style.objectPosition = surfPosX.toFixed(1) + '% 50%';
    tryPlay(surfaceVideo);
  }

  function ensureShallow () {
    if (shallowAsked || !shallowVideo || reduceMotion) return;
    shallowAsked = true;
    try {
      shallowVideo.preload = 'auto';
      shallowVideo.load();
      tryPlay(shallowVideo);
    } catch (e) {}
  }

  function setupShallowVideo () {
    if (!shallowVideo) return;
    shallowVideo.muted = true;
    shallowVideo.loop = true;
    shallowVideo.playsInline = true;
    shallowVideo.addEventListener('loadedmetadata', function () {
      try {
        const d = shallowVideo.duration;
        if (isFinite(d) && d > 1.0) shallowVideo.currentTime = rand(0.05, Math.max(0.1, d - 0.25));
      } catch (e) {}
    }, { once: true });
    shallowVideo.addEventListener('loadeddata', function () {
      if (lastP > 0.016 && lastP < 0.36) tryPlay(shallowVideo);
    });
  }

  let vidState = '';
  function syncVideos (p) {
    if (reduceMotion) return;
    const wantSurf = p < 0.12, wantShallow = p > 0.016 && p < 0.36;
    if (p > 0.012) ensureShallow();
    const st = (wantSurf ? '1' : '0') + (wantShallow && shallowAsked ? '1' : '0');
    if (st === vidState) return;
    vidState = st;
    if (surfaceVideo) {
      if (wantSurf) tryPlay(surfaceVideo);
      else if (!surfaceVideo.paused) surfaceVideo.pause();
    }
    if (shallowVideo && shallowAsked) {
      if (wantShallow && shallowVideo.readyState >= 2) tryPlay(shallowVideo);
      else if (!wantShallow && !shallowVideo.paused) shallowVideo.pause();
    }
  }

  /* 画面分层：海面升起离开视口 → 水下光柱 → 深水色阶 → 海床 */
  function setOp (el, v) {
    v = Math.round(v * 1000) / 1000;
    if (el._o !== v) { el.style.opacity = String(v); el._o = v; }
  }
  function setVis (el, on) {
    const s = on ? 'visible' : 'hidden';
    if (el._v !== s) { el.style.visibility = s; el._v = s; }
  }

  function applyLayers (p, t) {
    const m = depthAt(p);
    const w = zoneWeights(m);
    if (zones.light) {
      setOp(zones.light, w[0]); setOp(zones.twilight, w[1]); setOp(zones.midnight, w[2]);
      setOp(zones.abyss, w[3]); setOp(zones.hadal, w[4]);
    }

    const dive = smoothstep(0.012, 0.086, p);
    const surfOut = smoothstep(0.070, 0.118, p);
    if (surfaceLayer) {
      const op = 1 - surfOut;
      setOp(surfaceLayer, op);
      setVis(surfaceLayer, op > 0.004);
      const ty = -dive * lh * 0.86;
      surfaceLayer.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0)';
      if ((dive > 0.012 && op > 0.02) !== bg.classList.contains('diving')) {
        bg.classList.toggle('diving', dive > 0.012 && op > 0.02);
      }
      if (boat && boatOn && !boat.hidden) {
        const bob = Math.sin(t * boatCfg.bob + boatCfg.ph) * 1.4 + Math.sin(t * boatCfg.bob * 2.3 + boatCfg.ph * 1.7) * 0.5;
        boat.style.transform = 'translate3d(0,' + bob.toFixed(2) + 'px,0) scaleX(' + boatCfg.flip + ')';
      }
    }

    if (shallowLayer) {
      const sIn = smoothstep(0.020, 0.082, p);
      const sOut = 1 - smoothstep(0.170, 0.335, p);
      const op = sIn * sOut;
      setOp(shallowLayer, op);
      setVis(shallowLayer, op > 0.004);
      const q = smoothstep(0.018, 0.360, p);
      const ty = -q * lh * 0.07;
      shallowLayer.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0) scale(' + (1.015 + 0.17 * q).toFixed(3) + ')';
    }

    if (seabedLayer) {
      const sb = smoothstep(9150, 10750, m);
      setOp(seabedLayer, sb);
      setVis(seabedLayer, sb > 0.003);
      const ty = (1 - sb) * lh * 0.20;
      seabedLayer.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0) scale(' + (1.13 - 0.13 * sb).toFixed(3) + ')';
    }
    return m;
  }

  /* ---------- 三、粒子层（海雪 / 气泡 / 发光浮游 / 声呐涟漪） ---------- */
  const ctx = life.getContext('2d');
  let ldpr = 1;
  let snow = [], bubbles = [], sparks = [], rings = [];
  let creatures = [], encTimer = 2.6, lastLifeZone = -2, autoEncounter = true;
  const ZONES = [{ max: 200 }, { max: 1000 }, { max: 4000 }, { max: 6000 }, { max: 11000 }];

  function makeSparkSprite (rgb) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(' + rgb + ',1)');
    g.addColorStop(0.22, 'rgba(' + rgb + ',0.55)');
    g.addColorStop(0.55, 'rgba(' + rgb + ',0.12)');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  }
  const SPARK_SPRITES = [
    makeSparkSprite('120,240,255'), makeSparkSprite('110,255,214'), makeSparkSprite('150,170,255'),
    makeSparkSprite('255,206,140'), makeSparkSprite('255,130,190')
  ];

  function sizeLife () {
    lw = Math.max(1, window.innerWidth);
    lh = Math.max(1, window.innerHeight);
    ldpr = Math.min(window.devicePixelRatio || 1, 1.5);
    /* 大屏再封顶一次像素总量，避免全屏 2D 画布在 2K/4K 屏上过度填充 */
    const pix = lw * lh * ldpr * ldpr;
    if (pix > 2.4e6) ldpr *= Math.sqrt(2.4e6 / pix);
    life.width = Math.max(1, Math.round(lw * ldpr));
    life.height = Math.max(1, Math.round(lh * ldpr));
    ctx.setTransform(ldpr, 0, 0, ldpr, 0, 0);
  }

  function seedLife () {
    sizeLife();
    const area = lw * lh;
    const nSnow = Math.round(Math.min(64, Math.max(26, area / 28000)));
    snow = [];
    for (let i = 0; i < nSnow; i++) {
      const z = rand(0.35, 1.0);
      snow.push({
        x: Math.random() * lw, y: Math.random() * lh,
        r: 0.7 + z * 1.6, z: z,
        vy: rand(2.5, 7.5) * z, vx: rand(-2.2, 2.2),
        sw: rand(4, 12), ph: rand(0, TAU), a: rand(0.10, 0.30)
      });
    }
    const nBub = Math.round(Math.min(26, Math.max(10, lw / 62)));
    bubbles = [];
    for (let i = 0; i < nBub; i++) {
      bubbles.push({
        x: Math.random() * lw, y: Math.random() * lh,
        r: rand(1.4, 4.4), sp: rand(16, 42),
        ph: rand(0, TAU), wob: rand(6, 16), ws: rand(0.7, 1.6)
      });
    }
    const nSpark = Math.round(Math.min(36, Math.max(14, area / 52000)));
    sparks = [];
    for (let i = 0; i < nSpark; i++) {
      const r3 = Math.random();
      sparks.push({
        x: Math.random() * lw, y: Math.random() * lh,
        r: rand(1.0, 2.4), z: rand(0.25, 0.75),
        ci: r3 < 0.62 ? 0 : (r3 < 0.90 ? 1 : 2),
        tw: rand(0.7, 2.2), ph: rand(0, TAU),
        dx: rand(-4, 4), dy: rand(-5, 3), flare: 0
      });
    }
    rings = [];
    creatures = [];
    encTimer = 2.6;
    lastLifeZone = -2;
  }

  /* ---------- 四、真实生物图鉴：按真实栖息深度（米）分布，下潜途中随机偶遇，不是每次都有 ---------- */
  const SPECIES = [
    { id: 'sardine',      cn: '沙丁鱼',     min: 0,     max: 180,   weight: 1.65, slot: 'small', move: 'x',     w: 330, vxMin: 20, vxMax: 30 },
    { id: 'manta',        cn: '蝠鲼',       min: 0,     max: 380,   weight: 0.75, slot: 'big',   move: 'x',     w: 430, vxMin: 22, vxMax: 32 },
    { id: 'turtle',       cn: '玳瑁',       min: 0,     max: 130,   weight: 0.60, slot: 'big',   move: 'x',     w: 370, vxMin: 18, vxMax: 26 },
    { id: 'moonjelly',    cn: '海月水母',   min: 25,    max: 330,   weight: 0.95, slot: 'big',   move: 'float', w: 350 },
    { id: 'lanternfish',  cn: '灯笼鱼',     min: 160,   max: 980,   weight: 1.55, slot: 'small', move: 'x',     w: 340, vxMin: 18, vxMax: 28 },
    { id: 'siphonophore', cn: '管水母',     min: 260,   max: 1100,  weight: 0.90, slot: 'big',   move: 'float', w: 420 },
    { id: 'vampire',      cn: '吸血鬼乌贼', min: 460,   max: 1450,  weight: 0.66, slot: 'big',   move: 'float', w: 360 },
    { id: 'atolla',       cn: '环冠水母',   min: 950,   max: 4100,  weight: 0.95, slot: 'big',   move: 'float', w: 340 },
    { id: 'angler',       cn: '深海鮟鱇',   min: 1000,  max: 4000,  weight: 0.92, slot: 'big',   move: 'float', w: 380 },
    { id: 'gulper',       cn: '吞噬鳗',     min: 1500,  max: 4200,  weight: 0.76, slot: 'big',   move: 'x',     w: 430, vxMin: 16, vxMax: 24 },
    { id: 'dumbo',        cn: '小飞象章鱼', min: 2100,  max: 5200,  weight: 0.74, slot: 'big',   move: 'float', w: 380 },
    { id: 'tripod',       cn: '三脚架鱼',   min: 3900,  max: 6100,  weight: 0.86, slot: 'big',   move: 'float', w: 390 },
    { id: 'snailfish',    cn: '狮子鱼',     min: 5900,  max: 8700,  weight: 0.95, slot: 'big',   move: 'x',     w: 390, vxMin: 14, vxMax: 22 },
    { id: 'hadaljelly',   cn: '深渊水母',   min: 6400,  max: 10935, weight: 0.62, slot: 'big',   move: 'float', w: 370 },
    { id: 'amphipod',     cn: '超深渊钩虾', min: 6200,  max: 10935, weight: 1.10, slot: 'small', move: 'float', w: 330 }
  ];

  const PHOTO_W = 640, PHOTO_H = 360;
  const PHOTO = {};
  let photosAsked = false;

  /* 把真实照片预渲染成 640×360 的「观察窗」：轻微冷调统一白平衡 + 四边羽化，不带描边与发光轮廓 */
  function buildPhotoSprite (img) {
    const cv = document.createElement('canvas');
    cv.width = PHOTO_W; cv.height = PHOTO_H;
    const g = cv.getContext('2d');
    g.drawImage(img, 0, 0, PHOTO_W, PHOTO_H);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(5,24,40,.14)';
    g.fillRect(0, 0, PHOTO_W, PHOTO_H);
    g.globalCompositeOperation = 'destination-out';
    const fx = PHOTO_W * 0.15, fy = PHOTO_H * 0.17;
    let gr = g.createLinearGradient(0, 0, fx, 0);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, fx, PHOTO_H);
    gr = g.createLinearGradient(PHOTO_W, 0, PHOTO_W - fx, 0);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(PHOTO_W - fx, 0, fx, PHOTO_H);
    gr = g.createLinearGradient(0, 0, 0, fy);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, PHOTO_W, fy);
    gr = g.createLinearGradient(0, PHOTO_H, 0, PHOTO_H - fy);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, PHOTO_H - fy, PHOTO_W, fy);
    return cv;
  }

  function fmtMeters (n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function depthRangeText (sp) {
    if (sp.max >= D_MAX) return fmtMeters(sp.min) + ' m 以下';
    return fmtMeters(sp.min) + '–' + fmtMeters(sp.max) + ' m';
  }

  function loadPhotos () {
    if (photosAsked) return;
    photosAsked = true;
    for (let i = 0; i < SPECIES.length; i++) {
      (function (sp) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = function () {
          try {
            PHOTO[sp.id] = { sprite: buildPhotoSprite(img), cap: depthRangeText(sp) };
          } catch (e) {}
        };
        img.src = 'assets/ocean/creatures/' + sp.id + '.webp';
      })(SPECIES[i]);
    }
  }

  function viewK () {
    return Math.max(0.6, Math.min(1.25, Math.min(lw / 1440, lh / 900)));
  }

  /* 深度契合度：在栖息区间中段为 1，靠近两端平滑衰减到 0；区间之外为 0。
     浅海生物（上限 ≤ 400 m）的“遭遇区间”整体平移到入水后的第一段（约 470 m 起），
     否则 m=0 时 fit 恒为 1，照片窗会在海面首屏（还没下潜时）就冒出来挡住海天。 */
  function depthFit (sp, m) {
    let lo = sp.min, hi = sp.max;
    if (sp.max <= 400) { lo = 470; hi = 470 + Math.max(110, (sp.max - sp.min) * 0.9); }
    if (m < lo || m > hi) return 0;
    const span = hi - lo;
    const feather = Math.max(30, Math.min(span * 0.22, 420));
    let f = 1;
    if (lo > 0) f *= smoothstep(lo, lo + feather, m);
    if (hi < D_MAX) f *= 1 - smoothstep(hi - feather, hi, m);
    return Math.max(0, f);
  }

  function drawPhotoCreature (c, t, alpha) {
    const ph = PHOTO[c.id];
    if (!ph || !ph.sprite) return;
    const k = c.k;
    const w = c.wPx, h = w * (PHOTO_H / PHOTO_W);
    const bobY = Math.sin(t * 0.52 + c.ph) * 5 * k;
    const bobX = Math.cos(t * 0.33 + c.ph) * 5 * k;
    const rot = Math.sin(t * 0.37 + c.ph * 1.3) * 0.028 + (c.startle || 0) * Math.sin(t * 5.5) * 0.014;
    const sc = 1 + Math.sin(t * 0.44 + c.ph * 0.7) * 0.012;
    const x = c.x + bobX, y = c.y + bobY;

    ctx.save();
    ctx.globalAlpha = alpha;
    /* 柔和的冷色聚光：只作为照片与深水背景之间的层次，不做描边或轮廓光 */
    const halo = ctx.createRadialGradient(x, y, w * 0.08, x, y, w * 0.62);
    halo.addColorStop(0, 'rgba(130,196,228,0.20)');
    halo.addColorStop(0.55, 'rgba(70,130,180,0.08)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - w * 0.68, y - w * 0.52, w * 1.36, w * 1.04);

    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    ctx.drawImage(ph.sprite, -w / 2, -h / 2, w, h);

    const fs = Math.max(10.5, 12.5 * k);
    ctx.font = '500 ' + fs.toFixed(1) + 'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,3,7,.9)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = 'rgba(226,238,242,.78)';
    ctx.fillText(c.sp.cn + '  ·  ' + ph.cap, 0, h / 2 + fs * 0.62);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(226,238,242,.26)';
    ctx.fillRect(-fs * 0.72, h / 2 + fs * 0.38, fs * 1.44, 1);
    ctx.restore();
  }

  function spawnCreature (sp, opts) {
    opts = opts || {};
    const k = viewK();
    const wPx = sp.w * k * 0.86;
    const c = {
      id: sp.id, sp: sp, slot: sp.slot, k: k, wPx: wPx,
      ph: opts.ph != null ? opts.ph : rand(0, TAU),
      age: opts.age || 0, fadeIn: 2.0, dur: 30, startle: 0,
      x: lw * 0.5, y: lh * 0.5, vx: 0, vy: 0, par: 0.14,
      half: wPx * 0.56 + 34
    };
    if (sp.move === 'x') {
      const dir = opts.dir || (Math.random() < 0.5 ? -1 : 1);
      c.dir = dir;
      c.dur = 260; c.fadeIn = 1.6; c.par = 0.2;
      c.y = lh * rand(0.22, 0.60);
      c.vx = dir * rand(sp.vxMin || 18, sp.vxMax || 28) * k;
      c.x = dir > 0 ? -c.half : lw + c.half;
    } else {
      c.dur = rand(26, 36); c.fadeIn = 2.4; c.par = 0.11;
      c.x = lw * rand(0.20, 0.80);
      c.y = lh * rand(0.25, 0.58);
      c.vx = rand(-6, 6) * k; c.vy = rand(-7, 3) * k;
    }
    if (opts.x != null) c.x = opts.x;
    if (opts.y != null) c.y = opts.y;
    if (opts.size) { c.wPx = opts.size; c.half = opts.size * 0.6 + 34; }
    if (opts.dur) c.dur = opts.dur;
    return c;
  }

  function startleCreatures (px, py, rad) {
    const r2 = rad * rad;
    for (let i = 0; i < creatures.length; i++) {
      const c = creatures[i];
      const dx = c.x - px, dy = c.y - py;
      if (dx * dx + dy * dy < r2) c.startle = Math.min(1, (c.startle || 0) + 0.9);
    }
  }

  /* 一次“可能遇见”的判定：先看当前深度有哪些生物可遇见，再决定这次是否空手 */
  function tryAutoSpawn (meters) {
    let hasBig = false, hasSmall = false;
    for (let i = 0; i < creatures.length; i++) {
      if (creatures[i].slot === 'big') hasBig = true; else hasSmall = true;
    }
    if (hasBig && hasSmall) return null;
    const pool = [];
    let total = 0;
    for (let i = 0; i < SPECIES.length; i++) {
      const sp = SPECIES[i];
      if (!PHOTO[sp.id]) continue;
      if (sp.slot === 'big' && hasBig) continue;
      if (sp.slot === 'small' && hasSmall) continue;
      const fit = depthFit(sp, meters);
      if (fit <= 0.02) continue;
      let dup = false;
      for (let j = 0; j < creatures.length; j++) if (creatures[j].id === sp.id) dup = true;
      if (dup) continue;
      const w = sp.weight * (0.18 + 0.82 * fit);
      pool.push({ sp: sp, w: w });
      total += w;
    }
    if (!pool.length) return null;
    /* 四成左右的“空手”判定：不是每次等待都有收获，有时就是什么都遇不到 */
    if (Math.random() < 0.42) return null;
    let r = Math.random() * total;
    let pick = pool[0].sp;
    for (let i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) { pick = pool[i].sp; break; } }
    const c = spawnCreature(pick);
    creatures.push(c);
    return c;
  }

  function stepCreatures (dt, t, meters, dScroll) {
    if (autoEncounter) {
      encTimer -= dt;
      if (encTimer <= 0) {
        encTimer = rand(4.4, 8.8);
        tryAutoSpawn(meters);
      }
    }
    let zi = 0;
    for (let i = 0; i < ZONES.length; i++) { if (meters < ZONES[i].max) { zi = i; break; } }
    if (zi !== lastLifeZone) {
      if (lastLifeZone !== -2 && autoEncounter) encTimer = Math.min(encTimer, rand(1.0, 2.4));
      lastLifeZone = zi;
    }

    for (let i = creatures.length - 1; i >= 0; i--) {
      const c = creatures[i];
      c.age += dt;
      c.startle = (c.startle || 0) * Math.exp(-dt * 1.4);
      if (Math.abs(dScroll) > 38) c.startle = Math.max(c.startle, 0.45 * Math.min(1, Math.abs(dScroll) / 120));
      c.x += c.vx * dt;
      c.y += c.vy * dt - dScroll * c.par * 0.25;

      const fit = depthFit(c.sp, meters);
      const aIn = smoothstep(0, c.fadeIn, c.age);
      const aOut = 1 - smoothstep(c.dur - 2.6, c.dur, c.age);
      const alpha = aIn * aOut * smoothstep(0.0, 0.30, fit);
      const outX = c.x < -c.half - 30 || c.x > lw + c.half + 30;
      const outY = c.y < -c.wPx * 0.42 - 160 || c.y > lh + c.wPx * 0.42 + 160;
      if (c.age >= c.dur || outX || outY || fit <= 0.0005) { creatures.splice(i, 1); continue; }
      if (alpha <= 0.004) continue;
      drawPhotoCreature(c, t, alpha);
    }
  }

  /* 调试用：在控制台里可强制遇见某种生物；正常浏览时自动偶遇逻辑不依赖它 */
  window.__oceanEncounter = {
    pause: function (v) { autoEncounter = !v; },
    clear: function () { creatures.length = 0; },
    spawn: function (id, opts) {
      let sp = null;
      for (let i = 0; i < SPECIES.length; i++) if (SPECIES[i].id === id) sp = SPECIES[i];
      if (!sp) return false;
      creatures.push(spawnCreature(sp, opts || {}));
      return true;
    },
    ids: function () { return SPECIES.map(function (x) { return x.id; }); },
    count: function () { return creatures.length; },
    list: function () { return creatures.map(function (c) { return c.id; }); }
  };

  function drawRings (dt) {
    if (!rings.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt * 0.9;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      const prog = 1 - r.life;
      const rad = 6 + (1 - Math.pow(1 - prog, 2.2)) * 210;
      const a = r.life * r.life * 0.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, TAU);
      ctx.strokeStyle = 'rgba(232,236,224,' + (a * 0.7).toFixed(3) + ')';
      ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(r.x, r.y, rad * 0.86, 0, TAU);
      ctx.strokeStyle = 'rgba(232,236,224,' + (a * 0.22).toFixed(3) + ')';
      ctx.lineWidth = 0.8; ctx.stroke();
    }
    ctx.restore();
  }

  function stepLife (dt, t, p, dScroll, glowBoost, meters) {
    if (!ctx) return;
    ctx.clearRect(0, 0, lw, lh);

    /* —— 海雪：入水后才出现，越深越暗 —— */
    const snowFade = smoothstep(0.050, 0.110, p) * (1 - 0.40 * smoothstep(0.30, 0.90, p));
    if (snowFade > 0.01) {
      for (let i = 0; i < snow.length; i++) {
        const s = snow[i];
        s.y += s.vy * dt - dScroll * s.z * 0.65;
        s.x += (Math.sin(t * 0.45 + s.ph) * s.sw + s.vx) * dt;
        if (s.y > lh + 6) s.y -= lh + 12;
        if (s.y < -6) s.y += lh + 12;
        if (s.x > lw + 6) s.x -= lw + 12;
        if (s.x < -6) s.x += lw + 12;
        const a = s.a * snowFade * (0.72 + 0.28 * Math.sin(t * 0.8 + s.ph));
        if (a <= 0.005) continue;
        ctx.fillStyle = 'rgba(232,236,224,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
      }
    }

    /* —— 按当前深度随机偶遇的真实生物照片 —— */
    stepCreatures(dt, t, meters, dScroll);

    /* —— 气泡：只在入水与浅水光柱那一段 —— */
    const bubFade = smoothstep(0.050, 0.068, p) * (1 - smoothstep(0.125, 0.210, p));
    if (bubFade > 0.01) {
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        b.y -= b.sp * dt - dScroll * 0.42;
        if (b.y < -10) { b.y = lh + rand(4, 40); b.x = Math.random() * lw; }
        if (b.y > lh + 14) b.y = -10;
        const x = b.x + Math.sin(t * b.ws + b.ph) * b.wob;
        const a = bubFade * 0.40;
        ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, TAU);
        ctx.strokeStyle = 'rgba(215,244,255,' + (a * 0.9).toFixed(3) + ')';
        ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.arc(x - b.r * 0.32, b.y - b.r * 0.34, Math.max(0.5, b.r * 0.22), 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.85).toFixed(3) + ')'; ctx.fill();
        ctx.beginPath(); ctx.arc(x, b.y, b.r * 0.72, 0, TAU);
        ctx.fillStyle = 'rgba(140,220,255,' + (a * 0.12).toFixed(3) + ')'; ctx.fill();
      }
    }

    /* —— 发光浮游生物：过了透光带才亮起；快速滚动或点击会惊扰闪光 —— */
    const sparkFade = smoothstep(0.15, 0.42, p);
    if (sparkFade > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.y += s.dy * dt - dScroll * s.z * 0.55;
        s.x += s.dx * dt + Math.sin(t * 0.25 + s.ph) * 4 * dt;
        s.flare *= Math.exp(-dt * 1.3);
        if (s.y < -14) s.y += lh + 28;
        if (s.y > lh + 14) s.y -= lh + 28;
        if (s.x < -14) s.x += lw + 28;
        if (s.x > lw + 14) s.x -= lw + 28;
        const tw = 0.5 + 0.5 * Math.sin(t * s.tw + s.ph);
        const a = Math.min(1, (0.10 + 0.50 * tw * tw) * sparkFade * (0.50 + glowBoost * 0.50) + s.flare * 0.6 + glowBoost * 0.08 * tw);
        if (a <= 0.012) continue;
        const Rr = s.r * 7;
        ctx.globalAlpha = a * 0.85;
        ctx.drawImage(SPARK_SPRITES[s.ci], s.x - Rr, s.y - Rr, Rr * 2, Rr * 2);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(236,244,236,' + (a * 0.78).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0.6, s.r * 0.55), 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    /* —— 点击声呐涟漪 —— */
    drawRings(dt);
  }

  /* ---------- 五、主循环：滚动 → 下潜进度 → 分层与粒子 ---------- */
  let docMaxScroll = 1;
  function measureScroll () { docMaxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight); }

  function measureLife () {
    lw = Math.max(1, window.innerWidth);
    lh = Math.max(1, window.innerHeight);
    layoutSurface();
    sizeLife();
  }

  surfReady = true;
  measureLife();
  seedLife();
  setupSurfaceVideo();
  setupShallowVideo();
  measureScroll();

  window.__oceanSurface = {
    state: function () {
      return {
        boat: !!(boat && boatOn), boatX: boatX, boatTop: boatTop, boatH: boatH,
        flip: surfFlip, zoom: surfZoom, posX: surfPosX, shift: surfShift,
        horizon: surfHorizonY, lh: lh,
        time: surfaceVideo ? surfaceVideo.currentTime : 0,
        depth: depthAt(smoothP)
      };
    }
  };

  function onResize () {
    const nw = Math.max(1, window.innerWidth), nh = Math.max(1, window.innerHeight);
    const widthChanged = Math.abs(nw - lw) > 2;
    const heightChanged = Math.abs(nh - lh) > 150;
    measureLife();
    if (surfaceVideo) surfaceVideo.style.setProperty('--sy', (surfShift * lh).toFixed(1) + 'px');
    measureScroll();
    if (widthChanged || heightChanged || !snow.length) seedLife();
  }
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', function () { setTimeout(onResize, 180); }, { passive: true });

  if (window.ResizeObserver) {
    try {
      const ro = new ResizeObserver(function () { measureScroll(); });
      ro.observe(docEl);
      ro.observe(document.body);
    } catch (e) {}
  } else {
    window.addEventListener('load', measureScroll);
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    const tg = e.target;
    if (tg && tg.closest && tg.closest('a,button,input,textarea,select,label,.card,.modal,.nav,.search,.toast')) return;
    rings.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (rings.length > 4) rings.shift();
    for (let i = 0; i < sparks.length; i++) {
      const dx = sparks[i].x - e.clientX, dy = sparks[i].y - e.clientY;
      if (dx * dx + dy * dy < 190 * 190) sparks[i].flare = 1;
    }
    startleCreatures(e.clientX, e.clientY, 300);
  }, { passive: true });

  /* 首屏之后再懒加载 15 张生物照片与浅水光柱视频，避免和首屏海面抢带宽 */
  function lazyWarmup () {
    setTimeout(loadPhotos, 700);
    setTimeout(ensureShallow, 1500);
  }
  if (document.readyState === 'complete') lazyWarmup();
  else window.addEventListener('load', lazyWarmup, { once: true });

  let initP = 0;
  try {
    initP = Math.min(1, Math.max(0, (window.scrollY || 0) / Math.max(1, docEl.scrollHeight - window.innerHeight)));
  } catch (e) { initP = 0; }
  let smoothP = initP;
  lastP = initP;
  let lastScroll = window.scrollY || 0;
  let lastT = performance.now();
  let tSec = 0;
  let glowBoost = 0;

  function frame (now) {
    if (document.hidden) { lastT = now; requestAnimationFrame(frame); return; }
    const rawDt = (now - lastT) / 1000;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    lastT = now;
    if (!reduceMotion) tSec += dt;

    const sy = window.scrollY || window.pageYOffset || 0;
    const targetP = Math.min(1, Math.max(0, sy / docMaxScroll));
    if (reduceMotion) smoothP = targetP;
    else smoothP += (targetP - smoothP) * (1 - Math.exp(-dt * 4.7));
    if (Math.abs(targetP - smoothP) < 0.0002) smoothP = targetP;
    lastP = smoothP;

    const dScroll = sy - lastScroll;
    lastScroll = sy;
    glowBoost = Math.min(1, glowBoost + Math.min(0.25, Math.abs(dScroll) * 0.0035));
    glowBoost *= Math.exp(-dt * 1.8);

    const meters = applyLayers(smoothP, tSec);
    syncVideos(smoothP);
    stepLife(dt, tSec, smoothP, dScroll, glowBoost, meters);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ============================================================
   五、页面交互：筛选 / 搜索 / 收藏 / 详情弹层
   ============================================================ */
(function initInspirationApp () {
  const $ = function (id) { return document.getElementById(id); };
  const grid        = $('grid');
  const chipsBox    = $('chips');
  const emptyBox    = $('empty');
  const resultCount = $('resultCount');
  const searchInput = $('searchInput');
  const favToggle   = $('favToggle');
  const navFav      = $('navFav');
  const navFavCount = $('navFavCount');
  const modal       = $('modal');
  const modalClose  = $('modalClose');
  const modalMedia  = $('modalMedia');
  const modalCat    = $('modalCat');
  const modalIdx    = $('modalIdx');
  const modalTitle  = $('modalTitle');
  const modalSum    = $('modalSum');
  const modalIdea   = $('modalIdea');
  const modalUse    = $('modalUse');
  const modalTags   = $('modalTags');
  const modalExtra  = $('modalExtra');
  const modalSource = $('modalSource');
  const modalFav    = $('modalFav');
  const modalNext   = $('modalNext');

  const esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };

  /* ---------- 状态 ---------- */
  const FAV_KEY = 'insprizm:favs:v1';
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { favs = []; }
  if (!Array.isArray(favs)) favs = [];
  favs = favs.filter(function (id) { return INSPIRATIONS.some(function (x) { return x.id === id; }); });

  const state = { query: '', cat: 'all', favOnly: false };
  let currentId = null;
  let lastFocus = null;

  /* ---------- 轻提示 ---------- */
  const toastEl = $('toast');
  let toastTimer = null;
  function showToast (msg, actionLabel, actionFn) {
    toastEl.textContent = '';
    const span = document.createElement('span');
    span.textContent = msg;
    toastEl.appendChild(span);
    if (actionLabel && typeof actionFn === 'function') {
      const act = document.createElement('button');
      act.type = 'button';
      act.textContent = actionLabel;
      act.addEventListener('click', function () {
        clearTimeout(toastTimer);
        toastEl.classList.remove('show');
        try { actionFn(); } catch (e) {}
      });
      toastEl.appendChild(act);
    }
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, actionLabel ? 4600 : 3000);
  }
  window.__prismToast = showToast;

  function isFav (id) { return favs.indexOf(id) !== -1; }
  function saveFavs () {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) {}
  }
  function getFiltered () {
    const q = state.query.trim().toLowerCase();
    const words = q ? q.split(/\s+/) : [];
    return INSPIRATIONS.filter(function (it) {
      if (state.cat !== 'all' && it.cat !== state.cat) return false;
      if (state.favOnly && !isFav(it.id)) return false;
      if (!words.length) return true;
      const hay = [it.title, it.sum, it.idea, it.use, it.tags.join(' '), it.catLabel, it.source].join(' ').toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }

  /* ---------- 标签 chips（只显示有卡片的分类） ---------- */
  function renderChips () {
    const countOf = function (c) {
      return c.key === 'all' ? INSPIRATIONS.length : INSPIRATIONS.filter(function (x) { return x.cat === c.key; }).length;
    };
    const cats = CATEGORIES.filter(function (c) { return c.key === 'all' || countOf(c) > 0; });
    if (!cats.some(function (c) { return c.key === state.cat; })) state.cat = 'all';
    chipsBox.innerHTML = cats.map(function (c) {
      const n = countOf(c);
      return '<button type="button" class="chip' + (state.cat === c.key ? ' active' : '') + '" data-cat="' + c.key + '" aria-pressed="' + (state.cat === c.key) + '">' +
             esc(c.label) + '<em>' + n + '</em></button>';
    }).join('');
  }

  /* ---------- 空白「添加新卡片」卡位 ---------- */
  const ADD_TILE_HTML =
    '<button type="button" class="card card-add" data-glass="prism" data-blank="1" style="--i:1" aria-label="添加新的灵感卡片">' +
      '<canvas class="card-glass" aria-hidden="true"></canvas>' +
      '<svg class="plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
    '</button>';

  /* ---------- 卡片渲染 ---------- */
  function cardHTML (it, i) {
    const on = isFav(it.id);
    return (
      '<article class="card" data-id="' + esc(it.id) + '" data-glass="' + esc(it.glass || 'prism') + '" data-ratio="' + esc(it.ratio || '4/3') + '" style="--i:' + (i % 9) + '" tabindex="0" role="button" aria-label="打开灵感：' + esc(it.title) + '">' +
        '<div class="card-media">' +
          '<img src="' + esc(it.cover) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async" fetchpriority="low">' +
          '<span class="tag">' + esc(it.catLabel) + '</span>' +
          (it.video ? '<span class="media-badge">▶ 含视频</span>' : '') +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + esc(it.title) + '</h3>' +
          '<p>' + esc(it.sum) + '</p>' +
          '<div class="card-foot">' +
            '<div class="card-tags">' + it.tags.slice(0, 3).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
            '<button type="button" class="fav-btn' + (on ? ' on' : '') + '" data-fav="' + esc(it.id) + '" aria-label="收藏 ' + esc(it.title) + '" aria-pressed="' + on + '">' + (on ? '♥' : '♡') + '</button>' +
          '</div>' +
        '</div>' +
        '<canvas class="card-glass" aria-hidden="true"></canvas>' +
      '</article>'
    );
  }

  /* ---------- 3D 球面卡片墙：小幅弧度 ----------
     把网格当成一颗大球正对观众的一小片球面：离球心越远的卡片，朝球心方向
     偏转越多、沿 Z 轴后退越多。最大偏角压得很小（水平 9°、垂直 4.5°），
     无论卡片数量多少，整体都只是一段浅浅的弧面。
     注意：用 offsetLeft / offsetTop 量取未变换前的排布位置。 */
  let wallRaf = 0;
  function layoutCardWall () {
    const cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    if (!cards.length) return;
    const gw = grid.clientWidth, gh = grid.clientHeight;
    if (!gw || !gh) return;
    const cx = gw / 2, cy = gh / 2;
    const items = cards.map(function (c) {
      return {
        el: c,
        dx: (c.offsetLeft - grid.clientLeft + c.offsetWidth / 2) - cx,
        dy: (c.offsetTop - grid.clientTop + c.offsetHeight / 2) - cy
      };
    });
    let maxDx = 0, maxDy = 0;
    items.forEach(function (it) {
      maxDx = Math.max(maxDx, Math.abs(it.dx));
      maxDy = Math.max(maxDy, Math.abs(it.dy));
    });
    const H_DEG = 9, V_DEG = 4.5;
    const rH = maxDx > 0.5 ? maxDx / Math.sin(H_DEG * Math.PI / 180) : 0;
    const rV = maxDy > 0.5 ? maxDy / Math.sin(V_DEG * Math.PI / 180) : 0;
    const R = Math.max(rH, rV, 1000);
    items.forEach(function (it) {
      const sx = Math.max(-1, Math.min(1, it.dx / R));
      const sy = Math.max(-1, Math.min(1, it.dy / R));
      const ry = Math.asin(sx) * 180 / Math.PI;
      const rx = -Math.asin(sy) * 180 / Math.PI;
      const tz = Math.sqrt(Math.max(0, R * R - it.dx * it.dx - it.dy * it.dy)) - R;
      it.el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      it.el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      it.el.style.setProperty('--tz', tz.toFixed(1) + 'px');
    });
  }
  function queueCardWall () {
    if (wallRaf) return;
    wallRaf = requestAnimationFrame(function () { wallRaf = 0; layoutCardWall(); });
  }
  window.addEventListener('resize', queueCardWall, { passive: true });
  if ('ResizeObserver' in window) {
    try { new ResizeObserver(queueCardWall).observe(grid); } catch (e) {}
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(queueCardWall).catch(function () {});
  }

  function revealOne (c) {
    if (!c || c.classList.contains('in')) return;
    c.classList.add('in');
    const idx = parseInt(c.style.getPropertyValue('--i'), 10) || 0;
    setTimeout(function () { c.classList.add('settled'); }, 680 + idx * 55);
  }

  const io = ('IntersectionObserver' in window)
    ? new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { revealOne(en.target); obs.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 })
    : null;

  function revealCards () {
    const cards = grid.querySelectorAll('.card');
    if (!io) { cards.forEach(revealOne); return; }
    /* 已在视口附近的立即显示，其余滚动到再逐个浮现 */
    cards.forEach(function (c) {
      const r = c.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96 && r.bottom > 0) revealOne(c);
      else io.observe(c);
    });
  }

  function renderGrid () {
    const list = getFiltered();
    grid.innerHTML = list.map(cardHTML).join('') + ADD_TILE_HTML;
    emptyBox.hidden = list.length !== 0;

    const filtered = state.query.trim() || state.cat !== 'all' || state.favOnly;
    resultCount.textContent = filtered
      ? '筛出 ' + list.length + ' / ' + INSPIRATIONS.length + ' 条灵感'
      : '共 ' + INSPIRATIONS.length + ' 条灵感';

    layoutCardWall();
    revealCards();
    updateFavUI();
    if (window.cardGlass) window.cardGlass.refresh();
  }

  function updateFavUI () {
    navFavCount.textContent = favs.length;
    navFavCount.hidden = favs.length === 0;
    favToggle.setAttribute('aria-pressed', state.favOnly ? 'true' : 'false');
    favToggle.textContent = (state.favOnly ? '♥' : '♡') + ' 只看收藏';
    grid.querySelectorAll('.fav-btn').forEach(function (b) {
      const on = isFav(b.dataset.fav);
      b.classList.toggle('on', on);
      b.textContent = on ? '♥' : '♡';
      b.setAttribute('aria-pressed', String(on));
    });
    if (!modal.hidden && currentId) {
      const on = isFav(currentId);
      modalFav.classList.toggle('on', on);
      modalFav.textContent = on ? '♥ 已收藏' : '♡ 收藏';
    }
  }

  function toggleFav (id) {
    if (isFav(id)) favs = favs.filter(function (x) { return x !== id; });
    else favs = favs.concat(id);
    saveFavs();
    if (state.favOnly) renderGrid();
    else updateFavUI();
  }

  /* ---------- 弱网视频播放器：HLS 自适应码率（hls.js）+ 省流 MP4 兜底 ---------- */
  let videoTeardown = null;
  let hlsScriptPromise = null;

  function loadHlsScript () {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (hlsScriptPromise) return hlsScriptPromise;
    hlsScriptPromise = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = 'assets/vendor/hls.light.min.js';
      s.async = true;
      if ('fetchPriority' in s) s.fetchPriority = 'low';
      s.onload = function () {
        if (window.Hls) resolve(window.Hls);
        else { hlsScriptPromise = null; reject(new Error('Hls missing')); }
      };
      s.onerror = function () { hlsScriptPromise = null; reject(new Error('hls.js load failed')); };
      document.head.appendChild(s);
    });
    return hlsScriptPromise;
  }

  function teardownVideoPlayer () {
    if (videoTeardown) { try { videoTeardown(); } catch (e) {} videoTeardown = null; }
  }

  function setupVideoPlayer (it) {
    teardownVideoPlayer();
    const v = modalMedia.querySelector('video');
    const shell = modalMedia.querySelector('.player-shell');
    if (!v || !shell) return;
    const overlay = shell.querySelector('.player-overlay');
    const tip = shell.querySelector('.player-tip');
    const badge = shell.querySelector('.player-badge');
    const badgeTxt = shell.querySelector('.player-badge-txt');
    const qualityWrap = shell.querySelector('.quality');
    const qualityBtn = qualityWrap ? qualityWrap.querySelector('.quality-btn') : null;
    const qualityMenu = qualityWrap ? qualityWrap.querySelector('.quality-menu') : null;
    const qualityBtnTxt = qualityBtn ? qualityBtn.querySelector('.quality-btn-txt') : null;
    const panel = modal.querySelector('.modal-panel');
    const hlsUrl = it.video;
    const fallbackUrl = it.videoFallback || '';
    let hls = null;
    let fallback = false;
    let mediaRetried = false;
    let netRetried = false;
    let destroyed = false;
    let nativeMode = false;
    let qualityMode = 'auto';   // 'auto' | 'manual'
    let qualityIdx = -1;        // manual 时为 hls.levels 下标；auto 时 -1
    let qualityItems = [];       // { idx, height, label }
    let qualityOpen = false;
    let qualityListeners = null;

    function setOverlay (text) {
      if (!overlay) return;
      if (text) {
        if (tip) tip.textContent = text;
        overlay.hidden = false;
      } else {
        overlay.hidden = true;
      }
    }
    function setBadge (text, weak) {
      if (!badge) return;
      badge.hidden = !text;
      if (badgeTxt) badgeTxt.textContent = text || '';
      badge.classList.toggle('weak', !!weak);
    }
    function levelHeight (h) {
      const heights = [180, 240, 360, 480, 720, 1080, 1440];
      let best = heights[0];
      for (let i = 0; i < heights.length; i++) if (heights[i] <= h) best = heights[i];
      return best;
    }

    /* ---------- 手动画质选择：菜单构建、锁定档位、降级隐藏 ----------
       菜单打开时挂载到 `.modal-panel`（面板 relative + overflow-y:auto），
       避免被 `.modal-media{overflow:hidden}` 裁掉；关闭后移回 `.quality` 容器。 */
    function portalMenu () {
      if (!panel || !qualityMenu) return;
      if (qualityMenu.parentElement !== panel) panel.appendChild(qualityMenu);
      const btnRect = qualityBtn.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      qualityMenu.style.top = (btnRect.bottom - panelRect.top + panel.scrollTop + 6) + 'px';
      qualityMenu.style.right = (panelRect.right - btnRect.right) + 'px';
    }
    function unportalMenu () {
      if (!qualityMenu) return;
      if (panel && qualityMenu.parentElement === panel) qualityWrap.appendChild(qualityMenu);
      qualityMenu.style.top = '';
      qualityMenu.style.right = '';
    }
    function closeQualityMenu () {
      qualityOpen = false;
      if (qualityMenu) qualityMenu.hidden = true;
      if (qualityBtn) qualityBtn.setAttribute('aria-expanded', 'false');
      unportalMenu();
    }
    function openQualityMenu () {
      if (!qualityWrap || !qualityMenu || !qualityBtn) return;
      portalMenu();
      qualityOpen = true;
      qualityMenu.hidden = false;
      qualityBtn.setAttribute('aria-expanded', 'true');
    }
    function hideQuality () {
      closeQualityMenu();
      if (qualityWrap) qualityWrap.hidden = true;
    }
    function currentQualityLabel () {
      if (qualityMode === 'manual') {
        const it = qualityItems.find(function (x) { return x.idx === qualityIdx; });
        if (it) return it.label;
        return qualityItems.length ? qualityItems[0].label : '自动';
      }
      return '自动';
    }
    function syncQualityUI () {
      if (qualityBtnTxt) qualityBtnTxt.textContent = '画质 · ' + currentQualityLabel();
      if (qualityMenu) {
        Array.prototype.forEach.call(qualityMenu.querySelectorAll('.quality-item'), function (item) {
          const idx = Number(item.dataset.idx);
          const checked = qualityMode === 'auto' ? idx === -1 : idx === qualityIdx;
          item.setAttribute('aria-checked', checked ? 'true' : 'false');
        });
      }
    }
    function makeMenuItem (idx, label, isAuto) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quality-item';
      btn.setAttribute('role', 'menuitemradio');
      btn.setAttribute('aria-checked', 'false');
      btn.dataset.idx = String(idx);
      btn.innerHTML = '<span class="quality-item-check" aria-hidden="true">✓</span><span class="quality-item-label">' + esc(label) + '</span>';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        chooseQuality(idx, isAuto);
      });
      return btn;
    }
    function buildQualityMenu () {
      if (!hls || !hls.levels || !hls.levels.length) { hideQuality(); return; }
      const byHeight = new Map();
      hls.levels.forEach(function (l, i) {
        const h = Number(l.height) || 0;
        if (!h) return;
        const cur = byHeight.get(h);
        if (!cur || (l.bitrate || 0) > (hls.levels[cur.idx].bitrate || 0)) {
          byHeight.set(h, { idx: i, height: h, bitrate: l.bitrate || 0 });
        }
      });
      qualityItems = Array.from(byHeight.values())
        .sort(function (a, b) { return b.height - a.height; })
        .map(function (it) { return { idx: it.idx, height: it.height, label: it.height + 'P' }; });
      if (!qualityItems.length) { hideQuality(); return; }
      qualityMenu.innerHTML = '';
      qualityMenu.appendChild(makeMenuItem(-1, '自动', true));
      qualityItems.forEach(function (it) { qualityMenu.appendChild(makeMenuItem(it.idx, it.label, false)); });
      qualityWrap.hidden = false;
      syncQualityUI();
    }
    function chooseQuality (idx, isAuto) {
      if (!hls || destroyed) return;
      const want = isAuto ? -1 : idx;
      const wantMode = isAuto ? 'auto' : 'manual';
      /* 同档重复点击跳过赋值，避免重复 immediateLevelSwitch 断片 */
      if (qualityMode === wantMode && qualityIdx === want) { closeQualityMenu(); return; }
      let applied = false;
      try { hls.currentLevel = want; applied = true; } catch (e) { applied = false; }
      /* setter 抛错时不提交本地状态，避免 UI 与 hls 不一致 */
      if (!applied) { closeQualityMenu(); return; }
      qualityMode = wantMode;
      qualityIdx = want;
      syncQualityUI();
      closeQualityMenu();
    }
    function bindQualityEvents () {
      if (!qualityWrap || !qualityBtn || !qualityMenu) return;
      qualityBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (destroyed) return;
        if (qualityOpen) closeQualityMenu(); else openQualityMenu();
      });
      function outsideMenu (target) {
        if (qualityWrap.contains(target)) return true;
        if (qualityMenu.contains(target)) return true;
        return false;
      }
      qualityListeners = {
        pointerdown: function (e) {
          if (!qualityOpen) return;
          if (outsideMenu(e.target)) return;
          closeQualityMenu();
        },
        keydown: function (e) {
          if (!qualityOpen) return;
          if (e.key === 'Escape') {
            e.stopPropagation();
            e.preventDefault();
            closeQualityMenu();
            try { qualityBtn.focus(); } catch (err) {}
          }
        },
        panelScroll: function () { if (qualityOpen) closeQualityMenu(); },
        winResize: function () { if (qualityOpen) closeQualityMenu(); }
      };
      document.addEventListener('pointerdown', qualityListeners.pointerdown, true);
      document.addEventListener('keydown', qualityListeners.keydown, true);
      if (panel) panel.addEventListener('scroll', qualityListeners.panelScroll, true);
      window.addEventListener('resize', qualityListeners.winResize);
    }
    bindQualityEvents();

    function switchToFallback (text) {
      if (fallback || destroyed) return;
      fallback = true;
      hideQuality();
      if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
      if (!fallbackUrl) return;
      setBadge('省流 360P', false);
      setOverlay(text || '已切换省流播放…');
      v.preload = 'auto';
      v.src = fallbackUrl;
      try { v.load(); } catch (e) {}
      try { const p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }

    v.addEventListener('loadedmetadata', function () { if (nativeMode) setOverlay(''); });
    v.addEventListener('playing', function () { setOverlay(''); });
    v.addEventListener('canplay', function () { setOverlay(''); });
    v.addEventListener('timeupdate', function () { if (!v.paused && v.readyState >= 3) setOverlay(''); });
    v.addEventListener('waiting', function () { if (!v.paused) setOverlay('缓冲中… 网络较慢时会自动降低清晰度'); });
    v.addEventListener('stalled', function () { if (!v.paused && v.readyState < 3) setOverlay('网络较慢，缓冲中…'); });
    v.addEventListener('seeking', function () { setOverlay('缓冲中…'); });
    v.addEventListener('seeked', function () { if (v.readyState >= 3) setOverlay(''); });
    v.addEventListener('error', function () {
      if (!fallback && !hls) switchToFallback('播放遇到问题，已切换省流模式');
    });

    videoTeardown = function () {
      destroyed = true;
      closeQualityMenu();
      if (qualityListeners) {
        document.removeEventListener('pointerdown', qualityListeners.pointerdown, true);
        document.removeEventListener('keydown', qualityListeners.keydown, true);
        if (panel) panel.removeEventListener('scroll', qualityListeners.panelScroll, true);
        window.removeEventListener('resize', qualityListeners.winResize);
        qualityListeners = null;
      }
      if (qualityMenu && panel && qualityMenu.parentElement === panel) panel.removeChild(qualityMenu);
      qualityMode = 'auto';
      qualityIdx = -1;
      qualityItems = [];
      if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
      try { v.pause(); } catch (e) {}
    };

    /* Safari / iOS 用系统原生 HLS；Chrome / Edge / Firefox / Android 统一走 hls.js，
       这样初始低码率、保守降档、缓冲上限和兜底策略都由本站掌控 */
    const ua = navigator.userAgent || '';
    const isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/.test(ua);
    if ((isIOS || isSafari) && v.canPlayType('application/vnd.apple.mpegurl')) {
      nativeMode = true;
      v.preload = 'metadata';
      v.src = hlsUrl;
      hideQuality();
      setBadge('自动画质', false);
      setOverlay('正在加载…');
      return;
    }
    if (!window.MediaSource) {
      v.preload = 'auto';
      switchToFallback('浏览器不支持自适应播放，已切换省流模式');
      return;
    }

    setOverlay('正在准备弱网播放器…');
    loadHlsScript().then(function (Hls) {
      if (destroyed || !document.body.contains(v)) return;
      if (!Hls || !Hls.isSupported()) { switchToFallback('已切换省流播放…'); return; }
      hls = new Hls({
        startLevel: 0,                    /* 一律从最低档秒开，随后交给 ABR 按实测速度自动升降 */
        capLevelToPlayerSize: false,       /* 不再按播放器像素封顶，交给 ABR 按实测带宽升降，最高可到 1080P；弱网仍由 startLevel 0 + 保守 EWMA 参数兜底 */
        abrEwmaDefaultEstimate: 420000,   /* 保守的初始带宽估计 */
        abrBandWidthFactor: 0.82,         /* 降档留 18% 余量，弱网优先不卡 */
        abrBandWidthUpFactor: 0.58,       /* 升档要求约 1.7 倍余量，避免反复横跳 */
        maxBufferLength: 10,
        maxMaxBufferLength: 24,
        maxBufferSize: 2400000,           /* 约 2.4 MB：1080P 档折 6.4–8.2 秒前向缓冲，弱网低码率档可攒到 24 秒 */
        backBufferLength: 10,
        fragLoadingMaxRetry: 8,
        manifestLoadingMaxRetry: 5,
        levelLoadingMaxRetry: 5,
        fragLoadingRetryDelay: 500,
        manifestLoadingRetryDelay: 500,
        levelLoadingRetryDelay: 500,
        fragLoadingMaxRetryTimeout: 8000,
        manifestLoadingMaxRetryTimeout: 8000,
        levelLoadingMaxRetryTimeout: 8000
      });
      hls.on(Hls.Events.MEDIA_ATTACHED, function () {
        if (hls && !destroyed) hls.loadSource(hlsUrl);
      });
      hls.on(Hls.Events.MANIFEST_PARSED, function () {
        if (!destroyed) {
          setOverlay('缓冲中… 网络较慢时会自动降低清晰度');
          buildQualityMenu();
        }
      });
      function updateLevelBadge (idx) {
        if (!hls || !hls.levels || !hls.levels[idx]) return;
        const h = levelHeight(hls.levels[idx].height || 0);
        const prefix = qualityMode === 'manual' ? '手动画质' : '自动画质';
        setBadge(prefix + ' · ' + h + 'P', h <= 240);
      }
      hls.on(Hls.Events.LEVEL_SWITCHED, function (evt, data) { updateLevelBadge(data.level); });
      hls.on(Hls.Events.FRAG_CHANGED, function () {
        if (!hls) return;
        const cur = hls.currentLevel > -1 ? hls.currentLevel : hls.loadLevel;
        updateLevelBadge(cur);
      });
      hls.on(Hls.Events.ERROR, function (evt, data) {
        if (!data || !data.fatal || destroyed) return;
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !mediaRetried) {
          mediaRetried = true;
          try { hls.recoverMediaError(); return; } catch (e) {}
        }
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && !netRetried) {
          netRetried = true;
          try { hls.startLoad(); return; } catch (e) {}
        }
        switchToFallback('网络较慢，已切换省流播放…');
      });
      hls.attachMedia(v);
    }).catch(function () {
      if (!destroyed) switchToFallback('播放器加载失败，已切换省流模式');
    });
  }

  /* ---------- 详情弹层 ---------- */
  function renderModal (it) {
    const idx = INSPIRATIONS.indexOf(it);
    currentId = it.id;
    teardownVideoPlayer();

    if (it.video) {
      modalMedia.innerHTML =
        '<div class="player-shell">' +
          '<video controls playsinline preload="none" poster="' + esc(it.cover) + '"></video>' +
          '<div class="player-badge" hidden><span class="dot"></span><span class="player-badge-txt">自动画质</span></div>' +
          '<div class="player-overlay"><span class="player-spin"></span><span class="player-tip">正在准备弱网播放器…</span></div>' +
          '<div class="quality" hidden>' +
            '<button type="button" class="quality-btn" aria-haspopup="true" aria-expanded="false" aria-label="画质选择">' +
              '<span class="quality-btn-txt">画质 · 自动</span><span class="quality-btn-caret" aria-hidden="true">▾</span>' +
            '</button>' +
            '<div class="quality-menu" role="menu" aria-label="清晰度档位" hidden></div>' +
          '</div>' +
        '</div>';
      setupVideoPlayer(it);
    } else {
      modalMedia.innerHTML = '<img src="' + esc(it.cover) + '" alt="' + esc(it.title) + '">';
    }
    modalCat.textContent = it.catLabel;
    modalIdx.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(INSPIRATIONS.length).padStart(2, '0');
    modalTitle.textContent = it.title;
    modalSum.textContent = it.sum;
    modalIdea.textContent = it.idea;
    modalUse.textContent = it.use;
    modalTags.innerHTML = it.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    modalExtra.innerHTML = it.note
      ? '<details class="note-details"><summary>查看原帖文案截图</summary><img src="' + esc(it.note) + '" alt="' + esc(it.title) + ' 原帖说明截图" loading="lazy"></details>'
      : '';
    modalSource.innerHTML = it.source;

    const panel = modal.querySelector('.modal-panel');
    if (panel) panel.scrollTop = 0;
    const on = isFav(it.id);
    modalFav.classList.toggle('on', on);
    modalFav.textContent = on ? '♥ 已收藏' : '♡ 收藏';
  }

  function openModal (id, opts) {
    opts = opts || {};
    const it = INSPIRATIONS.find(function (x) { return x.id === id; });
    if (!it) return;
    if (modal.hidden) lastFocus = document.activeElement;
    modal.hidden = false; /* 先显示再渲染，让播放器拿到真实布局尺寸（清晰度上限按实际像素计算） */
    renderModal(it);
    document.body.classList.add('locked');
    if (!opts.fromHash) {
      try { history.pushState({ insp: id }, '', '#insp=' + encodeURIComponent(id)); }
      catch (e) { location.hash = 'insp=' + encodeURIComponent(id); }
    }
    if (window.lens) window.lens.pulse(1.0);
    setTimeout(function () { modalClose.focus({ preventScroll: true }); }, 40);
  }

  function closeModal (opts) {
    opts = opts || {};
    if (modal.hidden) return;
    teardownVideoPlayer();
    const v = modal.querySelector('video');
    if (v) { try { v.pause(); } catch (e) {} }
    modal.hidden = true;
    modalMedia.innerHTML = '';
    currentId = null;
    document.body.classList.remove('locked');
    if (!opts.keepHash && location.hash.indexOf('#insp=') === 0) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    lastFocus = null;
  }

  function syncFromLocation () {
    const m = location.hash.match(/^#insp=(.+)$/);
    if (m) {
      let id = m[1];
      try { id = decodeURIComponent(id); } catch (e) {}
      if (INSPIRATIONS.some(function (x) { return x.id === id; })) {
        if (currentId !== id || modal.hidden) openModal(id, { fromHash: true });
        return;
      }
    }
    closeModal({ keepHash: true });
  }

  function openRandom () {
    let pool = getFiltered();
    if (!pool.length) pool = INSPIRATIONS;
    if (pool.length > 1) pool = pool.filter(function (x) { return x.id !== currentId; });
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openModal(pick.id);
    if (window.lens) window.lens.rippleCenter();
  }

  /* ---------- 事件绑定 ---------- */
  chipsBox.addEventListener('click', function (e) {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.cat = btn.dataset.cat;
    renderChips();
    renderGrid();
  });

  favToggle.addEventListener('click', function () {
    state.favOnly = !state.favOnly;
    updateFavUI();
    renderGrid();
  });

  navFav.addEventListener('click', function () {
    state.favOnly = true;
    state.cat = 'all';
    state.query = '';
    searchInput.value = '';
    renderChips();
    updateFavUI();
    renderGrid();
    const lib = document.getElementById('library');
    if (lib) lib.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  searchInput.addEventListener('input', function () {
    state.query = searchInput.value;
    renderGrid();
  });

  $('resetBtn').addEventListener('click', function () {
    state.query = ''; state.cat = 'all'; state.favOnly = false;
    searchInput.value = '';
    renderChips();
    updateFavUI();
    renderGrid();
  });

  grid.addEventListener('click', function (e) {
    const fbtn = e.target.closest('.fav-btn');
    if (fbtn) { e.stopPropagation(); toggleFav(fbtn.dataset.fav); return; }
    const card = e.target.closest('.card');
    if (!card) return;
    if (card.classList.contains('card-add')) {
      if (window.lens) window.lens.rippleCenter();
      showToast('这里留给下一张灵感。');
      return;
    }
    openModal(card.dataset.id);
  });

  /* 鼠标移到卡片 / 手指碰到卡片时就开始预热播放器脚本（2G / 省流模式自动跳过） */
  grid.addEventListener('pointerover', function (e) {
    if (e.target.closest && e.target.closest('.card:not(.card-add)')) prefetchHls();
  });
  grid.addEventListener('touchstart', function (e) {
    if (e.target.closest && e.target.closest('.card:not(.card-add)')) prefetchHls();
  }, { passive: true });

  grid.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target.closest('.fav-btn')) return;
    const card = e.target.closest('.card');
    if (card && !card.classList.contains('card-add')) { e.preventDefault(); openModal(card.dataset.id); }
  });

  [$('navRandom')].filter(Boolean).forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (window.lens) window.lens.rippleCenter();
      openRandom();
    });
  });

  modalNext.addEventListener('click', openRandom);
  modalFav.addEventListener('click', function () { if (currentId) toggleFav(currentId); });
  modalClose.addEventListener('click', function () { closeModal(); });
  modal.addEventListener('click', function (e) {
    if (e.target === modal || e.target.hasAttribute('data-close')) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (e.key === 'Escape' && !modal.hidden) { closeModal(); return; }
    if (e.key === '/' && modal.hidden && !document.body.classList.contains('notes-open') && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      searchInput.focus();
    }
  });

  window.addEventListener('popstate', syncFromLocation);

  /* 首屏稳定后空闲预取播放器脚本；2G / 省流模式跳过，避免和内容抢带宽 */
  function prefetchHls () {
    if (window.Hls || hlsScriptPromise) return;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;
    loadHlsScript().catch(function () {});
  }
  if (document.readyState === 'complete') setTimeout(prefetchHls, 1800);
  else window.addEventListener('load', function () { setTimeout(prefetchHls, 1800); }, { once: true });

  /* ---------- 初始化 ---------- */
  renderChips();
  renderGrid();
  updateFavUI();
  syncFromLocation();
})();

/* ============================================================
   六、记事本：本地优先的浮层手记（零依赖自研实现）
   设计参考（只借鉴交互与视觉思路，未引入第三方运行时）：
   · usememos/memos（约 6.5 万★）—— 时间线式的轻量记录、本地优先
   · marktext/marktext（约 6.5 万★）—— 极简无干扰的 Markdown 编辑与预览
   · notable/notable、benweet/stackedit、pandao/editor.md —— 浏览器内 Markdown 编辑体验
   · 0x7c13/Notepads、nuttyartist/notes —— 安静、克制的现代编辑器质感
   存储：localStorage（无后端、不联网）；可导出单篇 .md 或全部 .json 备份
   ============================================================ */
(function initNotebook () {
  const layer = document.getElementById('notesLayer');
  if (!layer) return;
  const $ = function (id) { return document.getElementById(id); };
  const panel      = $('notePanel');
  const navBtn     = $('navNotes');
  const listEl     = $('noteList');
  const countEl    = $('noteCount');
  const searchEl   = $('noteSearch');
  const titleEl    = $('noteTitle');
  const bodyEl     = $('noteBody');
  const previewEl  = $('notePreview');
  const dateEl     = $('noteDate');
  const wordsEl    = $('noteFootWords');
  const formEl     = $('noteForm');
  const emptyEl    = $('noteEmpty');
  const statusEl   = $('noteStatus');
  const statusText = $('noteStatusText');
  const pinBtn     = $('notePin');
  const exportBtn  = $('noteExport');
  const deleteBtn  = $('noteDelete');
  const exportAllBtn = $('noteExportAll');
  const modeEdit   = $('noteModeEdit');
  const modePrev   = $('noteModePreview');
  const STORE_KEY  = 'insprizm:notes:v1';
  const toast = function (m, a, f) { if (typeof window.__prismToast === 'function') window.__prismToast(m, a, f); };

  let notes = [];
  let activeId = null;
  let query = '';
  let mode = 'edit';
  let opened = false;
  let lastFocus = null;
  let saveTimer = null;
  let listTimer = null;
  let dirty = false;
  let lastDeleted = null;

  function uid () { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function now () { return Date.now(); }
  function esc (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pad2 (n) { return n < 10 ? '0' + n : '' + n; }
  function hhmm (ts) { const d = new Date(ts); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function ymd (ts) { const d = new Date(ts); return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()); }

  /* ---------- 存储 ---------- */
  function seedNote () {
    const t = now();
    return {
      id: uid(),
      title: '欢迎来到记事本',
      body: '把一闪而过的念头先写下来，剩下的以后再整理。\n\n## 可以这样写\n- 用 **加粗** 标出重点，用 *斜体* 写下补充\n- 点右上角「预览」查看排版效果\n- 支持导出 Markdown，内容只保存在这台设备的浏览器里\n\n> 写下来，是思考的开始。',
      created: t, updated: t, pinned: true
    };
  }
  function loadNotes () {
    let raw = null;
    try { raw = localStorage.getItem(STORE_KEY); } catch (e) {}
    if (raw === null) {
      const seed = [seedNote()];
      try { localStorage.setItem(STORE_KEY, JSON.stringify(seed)); } catch (e) {}
      return seed;
    }
    let arr = null;
    try { arr = JSON.parse(raw); } catch (e) {}
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (n) { return n && typeof n === 'object'; }).map(function (n) {
      const c = Number(n.created) || now();
      return {
        id: typeof n.id === 'string' && n.id ? n.id : uid(),
        title: typeof n.title === 'string' ? n.title : '',
        body: typeof n.body === 'string' ? n.body : '',
        created: c,
        updated: Number(n.updated) || c,
        pinned: !!n.pinned
      };
    });
  }
  function persist () {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(notes)); return true; }
    catch (e) { toast('浏览器存储空间不足，未能保存'); return false; }
  }
  function getNote (id) {
    for (let i = 0; i < notes.length; i++) if (notes[i].id === id) return notes[i];
    return null;
  }
  function allSorted () {
    return notes.slice().sort(function (a, b) {
      return ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || (b.updated - a.updated);
    });
  }
  function visibleNotes () {
    const q = query.trim().toLowerCase();
    const words = q ? q.split(/\s+/) : [];
    return allSorted().filter(function (n) {
      if (!words.length) return true;
      const hay = (n.title + ' ' + n.body).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }

  /* ---------- 展示辅助 ---------- */
  function snippetOf (body) {
    return String(body || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^>\s?/gm, '')
      .replace(/^\s*[-*+]\s+/gm, '')
      .replace(/^\s*\d+[.)]\s+/gm, '')
      .replace(/[*_~`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function fmtListDate (ts) {
    const d = new Date(ts), n = new Date();
    const sameDay = d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
    if (sameDay) return '今天 ' + hhmm(ts);
    const y = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1);
    if (d.getFullYear() === y.getFullYear() && d.getMonth() === y.getMonth() && d.getDate() === y.getDate()) return '昨天 ' + hhmm(ts);
    if (d.getFullYear() === n.getFullYear()) return (d.getMonth() + 1) + '月' + d.getDate() + '日';
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }
  function fmtFullDate (ts) {
    const d = new Date(ts);
    const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + wd + ' ' + hhmm(ts);
  }
  function countWords () { return String(bodyEl.value || '').replace(/\s/g, '').length; }
  function updateWords () {
    const n = countWords();
    wordsEl.textContent = n + ' 字';
  }
  function setStatus (text, saving) {
    statusText.textContent = text;
    statusEl.classList.toggle('saving', !!saving);
  }
  function setView (v) { panel.dataset.view = v === 'editor' ? 'editor' : 'list'; }

  const PIN_PATH = '<svg class="ni-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l-1 6 3 3H7l3-3-1-6z"/><path d="M12 13v7"/></svg>';

  /* ---------- 列表 ---------- */
  function renderList () {
    const list = visibleNotes();
    countEl.textContent = '共 ' + notes.length + ' 则';
    if (!notes.length) {
      listEl.innerHTML = '<div class="note-list-empty">还没有记事<br>点右上角「新建」写下第一条</div>';
      return;
    }
    if (!list.length) {
      listEl.innerHTML = '<div class="note-list-empty">没有找到匹配的记事<br>换个关键词试试</div>';
      return;
    }
    listEl.innerHTML = list.map(function (n) {
      const t = (n.title || '').trim() || '无标题';
      const snip = snippetOf(n.body) || '暂无正文';
      return '<button class="note-item' + (n.id === activeId ? ' active' : '') + '" type="button" data-id="' + esc(n.id) + '"' +
        (n.id === activeId ? ' aria-current="true"' : '') + '>' +
        '<span class="ni-top"><span class="ni-title">' + esc(t) + '</span>' + (n.pinned ? PIN_PATH : '') + '</span>' +
        '<span class="ni-snip">' + esc(snip) + '</span>' +
        '<span class="ni-date">' + esc(fmtListDate(n.updated)) + '</span>' +
        '</button>';
    }).join('');
  }
  function refreshActiveItem () {
    const n = getNote(activeId);
    if (!n) return;
    const el = listEl.querySelector('.note-item.active');
    if (!el) return;
    const tt = el.querySelector('.ni-title');
    const ss = el.querySelector('.ni-snip');
    const dd = el.querySelector('.ni-date');
    if (tt) tt.textContent = (n.title || '').trim() || '无标题';
    if (ss) ss.textContent = snippetOf(n.body) || '暂无正文';
    if (dd) dd.textContent = fmtListDate(n.updated);
  }

  /* ---------- 极简 Markdown 预览（先转义再解析，链接仅允许 http/https） ---------- */
  function inlineMd (escaped) {
    return escaped
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/__([^_\n]+)__/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/~~([^~\n]+)~~/g, '<del>$1</del>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  }
  function renderMarkdown (src) {
    const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let para = [], list = null, i = 0;
    function flushPara () { if (para.length) { out.push('<p>' + para.map(inlineMd).join('<br>') + '</p>'); para = []; } }
    function flushList () { if (list) { out.push('</' + list + '>'); list = null; } }
    while (i < lines.length) {
      const line = lines[i];
      if (/^```/.test(line)) {
        flushPara(); flushList();
        const code = []; i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) { code.push(lines[i]); i++; }
        if (i < lines.length) i++;
        out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>');
        continue;
      }
      const h = line.match(/^(#{1,4})\s+(.+)$/);
      if (h) {
        flushPara(); flushList();
        const lv = h[1].length;
        out.push('<h' + lv + '>' + inlineMd(esc(h[2])) + '</h' + lv + '>');
        i++; continue;
      }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
        flushPara(); flushList(); out.push('<hr>'); i++; continue;
      }
      if (/^>\s?/.test(line)) {
        flushPara(); flushList();
        const buf = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, '')); i++; }
        out.push('<blockquote>' + buf.map(function (x) { return inlineMd(esc(x)); }).join('<br>') + '</blockquote>');
        continue;
      }
      const ul = line.match(/^\s*[-*+]\s+(.+)$/);
      const ol = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (ul || ol) {
        flushPara();
        const tag = ul ? 'ul' : 'ol';
        if (list !== tag) { flushList(); out.push('<' + tag + '>'); list = tag; }
        out.push('<li>' + inlineMd(esc((ul || ol)[1])) + '</li>');
        i++; continue;
      }
      if (!line.trim()) { flushPara(); flushList(); i++; continue; }
      flushList(); para.push(esc(line)); i++;
    }
    flushPara(); flushList();
    return out.join('') || '<p class="np-empty">还没有正文，切回「编辑」写点什么。</p>';
  }

  /* ---------- 编辑器 ---------- */
  function setMode (m) {
    mode = m === 'preview' ? 'preview' : 'edit';
    const p = mode === 'preview';
    modeEdit.classList.toggle('on', !p);
    modePrev.classList.toggle('on', p);
    modeEdit.setAttribute('aria-pressed', p ? 'false' : 'true');
    modePrev.setAttribute('aria-pressed', p ? 'true' : 'false');
    const n = getNote(activeId);
    if (p) {
      previewEl.innerHTML = renderMarkdown(n ? n.body : '');
      previewEl.hidden = false; bodyEl.hidden = true;
      previewEl.scrollTop = 0;
    } else {
      previewEl.hidden = true; bodyEl.hidden = false;
    }
  }
  function setToolsEnabled (on) {
    [pinBtn, exportBtn, deleteBtn, modeEdit, modePrev].forEach(function (b) { if (b) b.disabled = !on; });
  }
  function renderEditor () {
    const n = getNote(activeId);
    dirty = false;
    panel.classList.toggle('no-note', !n);
    if (!n) {
      formEl.hidden = true; emptyEl.hidden = false;
      setToolsEnabled(false);
      dateEl.textContent = ''; wordsEl.textContent = '0 字';
      setStatus('', false);
      return;
    }
    formEl.hidden = false; emptyEl.hidden = true;
    setToolsEnabled(true);
    if (titleEl.value !== n.title) titleEl.value = n.title;
    if (bodyEl.value !== n.body) bodyEl.value = n.body;
    dateEl.textContent = fmtFullDate(n.updated);
    updateWords();
    pinBtn.classList.toggle('on', !!n.pinned);
    pinBtn.setAttribute('aria-pressed', n.pinned ? 'true' : 'false');
    pinBtn.title = n.pinned ? '取消置顶' : '置顶';
    setMode(mode);
    setStatus('已保存 · ' + hhmm(n.updated), false);
  }
  function flushSave () {
    clearTimeout(saveTimer); saveTimer = null;
    const n = getNote(activeId);
    if (!n) { dirty = false; setStatus('', false); return; }
    if (!(n.title || '').trim() && !(n.body || '').trim()) { dirty = false; setStatus('已保存', false); return; }
    if (!dirty) { setStatus('已保存 · ' + hhmm(n.updated), false); return; }
    dirty = false;
    n.updated = now();
    persist();
    dateEl.textContent = fmtFullDate(n.updated);
    setStatus('已保存 · ' + hhmm(n.updated), false);
    refreshActiveItem();
  }
  function scheduleSave () {
    dirty = true;
    setStatus('正在保存…', true);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 320);
    clearTimeout(listTimer);
    listTimer = setTimeout(refreshActiveItem, 420);
  }
  function pruneEmpty () {
    const before = notes.length;
    notes = notes.filter(function (n) { return (n.title && n.title.trim()) || (n.body && n.body.trim()); });
    if (notes.length !== before) {
      persist();
      if (activeId && !getNote(activeId)) {
        const first = allSorted()[0];
        activeId = first ? first.id : null;
      }
      renderList();
    }
  }
  function selectNote (id) {
    if (!getNote(id)) return;
    if (id !== activeId) {
      flushSave();
      pruneEmpty();
      if (!getNote(id)) { renderList(); return; }
      activeId = id;
    }
    setView('editor');
    renderList();
    renderEditor();
  }
  function createNote () {
    flushSave();
    pruneEmpty();
    const t = now();
    const n = { id: uid(), title: '', body: '', created: t, updated: t, pinned: false };
    notes.push(n);
    activeId = n.id;
    query = ''; searchEl.value = '';
    setView('editor');
    renderList();
    renderEditor();
    setMode('edit');
    setStatus('已保存 · ' + hhmm(t), false);
    setTimeout(function () { try { titleEl.focus({ preventScroll: true }); } catch (e) { titleEl.focus(); } }, 60);
  }
  function deleteActive () {
    const n = getNote(activeId);
    if (!n) return;
    clearTimeout(saveTimer); saveTimer = null;
    dirty = false;
    const idx = notes.indexOf(n);
    lastDeleted = { note: JSON.parse(JSON.stringify(n)), index: idx };
    notes.splice(idx, 1);
    persist();
    const first = allSorted()[0];
    activeId = first ? first.id : null;
    renderList();
    renderEditor();
    const label = (n.title || '').trim() || '无标题';
    toast('已删除「' + label + '」', '撤销', undoDelete);
  }
  function undoDelete () {
    if (!lastDeleted) return;
    const item = lastDeleted; lastDeleted = null;
    if (getNote(item.note.id)) return;
    notes.splice(Math.min(item.index, notes.length), 0, item.note);
    persist();
    activeId = item.note.id;
    setView('editor');
    renderList();
    renderEditor();
    toast('已恢复「' + ((item.note.title || '').trim() || '无标题') + '」');
  }
  function togglePin () {
    const n = getNote(activeId);
    if (!n) return;
    flushSave();
    n.pinned = !n.pinned;
    persist();
    pinBtn.classList.toggle('on', n.pinned);
    pinBtn.setAttribute('aria-pressed', n.pinned ? 'true' : 'false');
    pinBtn.title = n.pinned ? '取消置顶' : '置顶';
    renderList();
    toast(n.pinned ? '已置顶' : '已取消置顶');
  }
  function download (filename, text, mime) {
    const blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 800);
  }
  function safeName (s) {
    return String(s || '').replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || '无标题';
  }
  function exportOne () {
    const n = getNote(activeId);
    if (!n || (!(n.title || '').trim() && !(n.body || '').trim())) { toast('这条记事还是空的'); return; }
    flushSave();
    const title = (n.title || '').trim() || '无标题';
    const md = '# ' + title + '\n\n' + n.body + '\n';
    download(safeName(title) + '-' + ymd(n.updated) + '.md', md, 'text/markdown');
    toast('已导出 Markdown');
  }
  function exportAll () {
    if (!notes.length) { toast('还没有可导出的记事'); return; }
    flushSave(); pruneEmpty();
    const payload = { app: '灵感棱镜 · 记事本', exportedAt: new Date().toISOString(), notes: notes };
    download('insprizm-notes-' + ymd(now()) + '.json', JSON.stringify(payload, null, 2), 'application/json');
    toast('已导出全部 ' + notes.length + ' 则记事');
  }

  /* ---------- 开合 ---------- */
  function openNotes (opts) {
    opts = opts || {};
    if (opened) return;
    opened = true;
    lastFocus = document.activeElement;
    if (activeId && !getNote(activeId)) activeId = null;
    if (!activeId) { const first = allSorted()[0]; activeId = first ? first.id : null; }
    layer.hidden = false;
    document.body.classList.add('locked', 'notes-open');
    setView('list');
    renderList();
    renderEditor();
    if (window.lens) window.lens.pulse(0.6);
    if (!opts.fromHash) {
      try { history.pushState({ notes: 1 }, '', '#notes'); } catch (e) { location.hash = 'notes'; }
    }
    setTimeout(function () { try { panel.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function closeNotes (opts) {
    opts = opts || {};
    if (!opened) return;
    flushSave();
    pruneEmpty();
    clearTimeout(listTimer);
    opened = false;
    layer.hidden = true;
    setView('list');
    document.body.classList.remove('locked', 'notes-open');
    if (!opts.keepHash && location.hash === '#notes') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
    const back = (lastFocus && lastFocus.focus) ? lastFocus : navBtn;
    if (back && back.focus) { try { back.focus({ preventScroll: true }); } catch (e) {} }
    lastFocus = null;
  }
  function syncHash () {
    if (location.hash === '#notes') { if (!opened) openNotes({ fromHash: true }); }
    else if (opened) closeNotes({ keepHash: true });
  }

  /* ---------- 事件 ---------- */
  if (navBtn) navBtn.addEventListener('click', function () { openNotes(); });
  const closeBtn = $('noteClose');
  if (closeBtn) closeBtn.addEventListener('click', function () { closeNotes(); });
  layer.addEventListener('click', function (e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-notes-close')) closeNotes();
  });
  const backBtn = $('noteBack');
  if (backBtn) backBtn.addEventListener('click', function () { flushSave(); pruneEmpty(); setView('list'); renderList(); });
  const newBtn = $('noteNew');
  const newBtn2 = $('noteNew2');
  if (newBtn) newBtn.addEventListener('click', createNote);
  if (newBtn2) newBtn2.addEventListener('click', createNote);
  searchEl.addEventListener('input', function () { query = searchEl.value; renderList(); });
  listEl.addEventListener('click', function (e) {
    const item = e.target && e.target.closest ? e.target.closest('.note-item') : null;
    if (!item) return;
    selectNote(item.dataset.id);
  });
  titleEl.addEventListener('input', function () {
    const n = getNote(activeId); if (!n) return;
    n.title = titleEl.value;
    scheduleSave();
  });
  titleEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); try { bodyEl.focus(); } catch (err) {} }
  });
  bodyEl.addEventListener('input', function () {
    const n = getNote(activeId); if (!n) return;
    n.body = bodyEl.value;
    updateWords();
    scheduleSave();
  });
  modeEdit.addEventListener('click', function () { setMode('edit'); });
  modePrev.addEventListener('click', function () { flushSave(); setMode('preview'); });
  pinBtn.addEventListener('click', togglePin);
  exportBtn.addEventListener('click', exportOne);
  deleteBtn.addEventListener('click', deleteActive);
  if (exportAllBtn) exportAllBtn.addEventListener('click', exportAll);

  document.addEventListener('keydown', function (e) {
    if (!opened) return;
    const meta = e.metaKey || e.ctrlKey;
    if (e.key === 'Escape') {
      if (e.target === searchEl && searchEl.value) { searchEl.value = ''; query = ''; renderList(); return; }
      e.preventDefault();
      closeNotes();
      return;
    }
    if (meta && (e.key === 'n' || e.key === 'N')) { e.preventDefault(); createNote(); return; }
    if (meta && (e.key === 's' || e.key === 'S')) { e.preventDefault(); flushSave(); toast('已保存'); return; }
    if (meta && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); setMode(mode === 'edit' ? 'preview' : 'edit'); return; }
  });
  window.addEventListener('popstate', syncHash);
  window.addEventListener('pagehide', function () { if (opened) flushSave(); });
  document.addEventListener('visibilitychange', function () { if (opened && document.hidden) flushSave(); });

  /* ---------- 初始化 ---------- */
  notes = loadNotes();
  const first = allSorted()[0];
  activeId = first ? first.id : null;
  renderList();
  renderEditor();
  setStatus('已保存', false);
  if (location.hash === '#notes') openNotes({ fromHash: true });

  /* 调试接口：只读状态与控制台测试用 */
  window.__notes = {
    open: openNotes,
    close: closeNotes,
    create: createNote,
    select: selectNote,
    list: function () { return notes.map(function (n) { return { id: n.id, title: n.title, pinned: n.pinned, updated: n.updated }; }); },
    active: function () { const n = getNote(activeId); return n ? { id: n.id, title: n.title, body: n.body, pinned: n.pinned } : null; },
    count: function () { return notes.length; },
    isOpen: function () { return opened; },
    version: 1
  };
})();

/* ============================================================
   六·五、点击水波 / 长按蓄力声呐冲击（Canvas 2D 交互叠加层）
   - 普通点击（按下 → 松开，未拖动）：在落点荡开一圈克制的水波（3 道细环 + 柔光 + 几粒水珠，约 0.5 s 收尾）；
   - 长按 ≥ HOLD_MS（460 ms）进入蓄力：落点出现核心柔光、外环刻度与进度弧，还有向心聚拢的光点，
     强度随按住时长线性增长，约 620 ms 蓄满（总按住 ≈ 1.08 s）后到顶不再增长；
   - 蓄力后松开：触发强水波冲击 + 雷达/声呐扫描——多道扩散环、旋转扫描扇 + 刻度余晖环、
     冷白/冰青色大范围径向辉光，配合 CSS mix-blend-mode: plus-lighter 真正提亮下方页面内容；
   - 不拦截原有点击：只做 passive 监听，从不 preventDefault（仅「触摸蓄力中」压住系统右键菜单与划词）；
     输入框 / 文本域 / 可编辑区不触发；位移超 10px（拖动）、滚轮 / 滚动、右键、pointercancel、
     窗口失焦、切后台、Esc 都会取消本次手势；
   - 性能：零外部依赖、零新增网络请求；全局仅 1 个 rAF，空闲立即停并把画布 display:none；
     DPR 上限 2；粒子总量 ≤ 140、环 ≤ 36；标签页隐藏暂停；prefers-reduced-motion 下完全不启用；
   - 调试：window.__rippleFx 暴露只读统计（供自动化验证用，不参与业务逻辑）。
   ============================================================ */
function initRippleRadar () {
  if (window.__rippleFx && window.__rippleFx.version) return;   /* 防重复初始化 */
  const doc = document;
  const TAU = Math.PI * 2;
  const HOLD_MS = 460;          /* 长按进入蓄力的阈值（ms） */
  const CHARGE_MS = 620;        /* 蓄力从 0 涨满的时长（ms） */
  const MOVE_TOL = 10;          /* 位移超过该像素即视为拖动 → 取消 */
  const DPR_CAP = 2;
  const MAX_PARTICLES = 140;
  const MAX_RINGS = 36;

  /* 冷白 / 冰青色板（只用于叠加提亮，保持克制、不刺眼） */
  const RGB_CORE = '238,251,255';
  const RGB_ICE  = '198,242,255';
  const RGB_CYAN = '148,226,255';
  const RGB_DEEP = '96,196,246';

  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced () { return !!(mq && mq.matches); }

  const canvas = doc.createElement('canvas');
  canvas.id = 'ripple-fx';
  canvas.setAttribute('aria-hidden', 'true');
  doc.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) { canvas.remove(); return; }

  let W = 0, H = 0, DPR = 1;
  let raf = 0;
  let gesture = null;     /* 当前跟踪的唯一手势 */
  let holdTimer = 0;

  const rings = [];       /* 扩散环 { x,y,t0,life,delay,r0,r1,w0,w1,alpha,rgb,ease } */
  const particles = [];   /* 飞散水珠 / 火花 { x0,y0,vx,vy,t0,life,size,alpha,rgb,drag,streak } */
  const flashes = [];     /* 径向辉光 { x,y,t0,life,r0,r1,peak,rgb,attack,pow } */
  const sweeps = [];      /* 雷达扫描扇 { x,y,t0,life,R,k } */
  const ticks = [];       /* 刻度余晖环 { x,y,t0,life,R,k } */

  const stats = { clicks: 0, shocks: 0, cancelled: 0, holds: 0, maxCharge: 0, frames: 0, rafStarted: 0, lastShockK: 0 };

  function now () { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function clamp01 (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOutCubic (p) { p = 1 - p; return 1 - p * p * p; }
  function easeOutQuad (p) { p = 1 - p; return 1 - p * p; }
  function rgba (rgb, a) { return 'rgba(' + rgb + ',' + (a < 0 ? 0 : a).toFixed(3) + ')'; }
  function rand (a, b) { return a + Math.random() * (b - a); }

  function fit () {
    DPR = Math.min(DPR_CAP, Math.max(1, window.devicePixelRatio || 1));
    W = Math.max(1, Math.round(window.innerWidth));
    H = Math.max(1, Math.round(window.innerHeight));
    const cw = Math.round(W * DPR), ch = Math.round(H * DPR);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
  }

  function alive () {
    return !!((gesture && gesture.phase === 'charge') || rings.length || particles.length || flashes.length || sweeps.length || ticks.length);
  }
  function wake () {
    if (!raf) { raf = window.requestAnimationFrame(tick); stats.rafStarted++; }
    if (canvas.style.display !== 'block') canvas.style.display = 'block';
  }
  function sleep () {
    raf = 0;
    ctx.clearRect(0, 0, W, H);
    if (canvas.style.display !== 'none') canvas.style.display = 'none';
  }

  function bounded (arr, max) { if (arr.length > max) arr.splice(0, arr.length - max); }

  /* ---------- 触发：普通点击水波 ---------- */
  function fireClick (x, y) {
    const t0 = now();
    stats.clicks++;
    flashes.push({ x: x, y: y, t0: t0, life: 0.34, r0: 8, r1: 76, peak: 0.15, rgb: RGB_CYAN, attack: 0.016, pow: 1.8 });
    rings.push({ x: x, y: y, t0: t0, life: 0.30, delay: 0, r0: 3, r1: 22, w0: 1.8, w1: 0.5, alpha: 0.50, rgb: RGB_CORE, ease: 2.4 });
    rings.push({ x: x, y: y, t0: t0, life: 0.46, delay: 0, r0: 5, r1: 44, w0: 1.5, w1: 0.4, alpha: 0.50, rgb: RGB_ICE, ease: 2.2 });
    rings.push({ x: x, y: y, t0: t0, life: 0.50, delay: 0.065, r0: 4, r1: 66, w0: 1.0, w1: 0.3, alpha: 0.26, rgb: RGB_CYAN, ease: 2.0 });
    const n = 7;
    for (let i = 0; i < n; i++) {
      if (particles.length >= MAX_PARTICLES) break;
      const ang = (i / n) * TAU + rand(-0.25, 0.25);
      const sp = rand(28, 74);
      particles.push({ x0: x + Math.cos(ang) * 4, y0: y + Math.sin(ang) * 4, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t0: t0 + rand(0, 0.03), life: rand(0.28, 0.42), size: rand(0.8, 1.6), alpha: 0.42, rgb: RGB_ICE, drag: 5.2, streak: 0 });
    }
    bounded(flashes, 12); bounded(rings, MAX_RINGS); bounded(particles, MAX_PARTICLES);
    wake();
  }

  /* ---------- 触发：长按蓄力松开后的强水波 + 雷达声呐冲击（k: 0.55 → 1） ---------- */
  function fireShock (x, y, k) {
    const t0 = now();
    k = Math.max(0.5, Math.min(1, k || 1));
    stats.shocks++; stats.lastShockK = Math.round(k * 100) / 100;
    const base = Math.min(Math.max(W, H) * 0.52, 760);
    const R = Math.max(280, base * (0.72 + 0.28 * k));
    /* 1) 照亮环境的径向辉光（大而柔、缓慢衰减，不刺眼；稍慢的二次余晖让照亮感更持续） */
    flashes.push({ x: x, y: y, t0: t0, life: 1.05, r0: 26, r1: R * 1.12, peak: 0.38 * k, rgb: RGB_CYAN, attack: 0.06, pow: 1.7 });
    flashes.push({ x: x, y: y, t0: t0, life: 1.5, r0: R * 0.35, r1: R * 1.25, peak: 0.13 * k, rgb: RGB_DEEP, attack: 0.16, pow: 1.4 });
    /* 2) 击水前沿：一圈很快的粗环，利落不拖泥带水 */
    rings.push({ x: x, y: y, t0: t0, life: 0.46, delay: 0, r0: 10, r1: R * 0.52, w0: 3.0, w1: 0.8, alpha: 0.62 * k, rgb: RGB_CORE, ease: 2.6 });
    /* 3) 多道扩散环（水面被砸出一圈圈波纹） */
    rings.push({ x: x, y: y, t0: t0, life: 0.95, delay: 0.04, r0: 8, r1: R * 0.72, w0: 2.0, w1: 0.5, alpha: 0.40 * k, rgb: RGB_ICE, ease: 2.0 });
    rings.push({ x: x, y: y, t0: t0, life: 1.15, delay: 0.16, r0: 8, r1: R * 0.92, w0: 1.6, w1: 0.4, alpha: 0.28 * k, rgb: RGB_CYAN, ease: 1.8 });
    rings.push({ x: x, y: y, t0: t0, life: 1.35, delay: 0.30, r0: 8, r1: R * 1.10, w0: 1.2, w1: 0.3, alpha: 0.18 * k, rgb: RGB_DEEP, ease: 1.7 });
    /* 4) 雷达扫描扇 + 刻度余晖环 */
    sweeps.push({ x: x, y: y, t0: t0, life: 1.3, R: R * 0.92, k: k });
    ticks.push({ x: x, y: y, t0: t0, life: 1.38, R: R * 0.60, k: k });
    /* 5) 中心爆闪 + 向外飞散的粒子 */
    flashes.push({ x: x, y: y, t0: t0, life: 0.34, r0: 4, r1: 46 * (0.7 + 0.3 * k), peak: 0.5 * k, rgb: RGB_CORE, attack: 0.014, pow: 2.2 });
    const n = Math.round(16 + 24 * k);
    for (let i = 0; i < n; i++) {
      if (particles.length >= MAX_PARTICLES) break;
      const ang = rand(0, TAU);
      const sp = rand(0.30, 1.05) * R * 1.5;
      particles.push({ x0: x, y0: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t0: t0 + rand(0, 0.05), life: rand(0.55, 1.1), size: rand(1.0, 2.3), alpha: 0.62, rgb: i % 3 === 0 ? RGB_CORE : (i % 3 === 1 ? RGB_ICE : RGB_CYAN), drag: 3.4, streak: 1 });
    }
    bounded(rings, MAX_RINGS); bounded(flashes, 12); bounded(sweeps, 3); bounded(ticks, 3); bounded(particles, MAX_PARTICLES);
    wake();
  }

  /* ---------- 逐类绘制（返回 true 表示本帧后继续保留） ---------- */
  function drawFlash (f, t) {
    const age = (t - f.t0) / 1000;
    if (age < 0) return true;
    const u = age / f.life;
    if (u >= 1) return false;
    const a = Math.min(1, age / f.attack) * Math.pow(1 - u, f.pow) * f.peak;
    if (a <= 0.0015) return true;
    const r = f.r0 + (f.r1 - f.r0) * easeOutCubic(u);
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
    g.addColorStop(0, rgba(RGB_CORE, a));
    g.addColorStop(0.38, rgba(f.rgb, a * 0.58));
    g.addColorStop(1, rgba(f.rgb, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
    return true;
  }

  function drawRing (r, t) {
    const age = (t - r.t0) / 1000 - r.delay;
    if (age < 0) return true;
    const u = age / r.life;
    if (u >= 1) return false;
    const e = 1 - Math.pow(1 - u, r.ease);
    const rad = r.r0 + (r.r1 - r.r0) * e;
    const a = r.alpha * Math.pow(1 - u, 1.5);
    if (a <= 0.002) return true;
    ctx.strokeStyle = rgba(r.rgb, a);
    ctx.lineWidth = r.w1 + (r.w0 - r.w1) * Math.pow(1 - u, 1.3);
    ctx.beginPath(); ctx.arc(r.x, r.y, Math.max(0.5, rad), 0, TAU); ctx.stroke();
    return true;
  }

  function drawParticle (p, t) {
    const age = (t - p.t0) / 1000;
    if (age < 0) return true;
    const u = age / p.life;
    if (u >= 1) return false;
    const decay = Math.exp(-p.drag * age);
    const k1 = (1 - decay) / p.drag;
    const x = p.x0 + p.vx * k1, y = p.y0 + p.vy * k1;
    const a = p.alpha * Math.pow(1 - u, 1.7);
    if (a <= 0.002) return true;
    if (p.streak) {
      ctx.strokeStyle = rgba(p.rgb, a);
      ctx.lineWidth = p.size;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + p.vx * decay * 0.034, y + p.vy * decay * 0.034); ctx.stroke();
    } else {
      ctx.fillStyle = rgba(p.rgb, a);
      ctx.beginPath(); ctx.arc(x, y, p.size, 0, TAU); ctx.fill();
    }
    return true;
  }

  /* 雷达扫描扇：绕中心顺时针扫过一圈多，带拖尾余辉 + 前沿亮线 + 末端亮点 */
  function drawSweep (e, t) {
    const age = (t - e.t0) / 1000;
    if (age < 0) return true;
    if (age >= e.life) return false;
    const env = Math.min(1, age / 0.05) * Math.pow(1 - age / e.life, 1.35);
    if (env <= 0.002) return true;
    const k = e.k;
    const rr = e.R * (0.80 + 0.20 * easeOutCubic(Math.min(1, age / 0.30)));
    const ang = -Math.PI / 2 + age * 5.1;   /* 1.3 s 约扫 1.05 圈 */
    const span = 1.15;                       /* 拖尾角宽（约 66°） */
    const N = 30;
    for (let i = 0; i < N; i++) {
      const a = ang - (i / N) * span;
      const w = Math.pow(1 - i / N, 2.0);
      const la = env * k * 0.07 * w;
      if (la < 0.004) continue;
      ctx.strokeStyle = rgba(i < 3 ? RGB_CORE : RGB_ICE, la);
      ctx.lineWidth = Math.max(1, rr * 0.058);
      ctx.beginPath();
      ctx.moveTo(e.x + Math.cos(a) * rr * 0.07, e.y + Math.sin(a) * rr * 0.07);
      ctx.lineTo(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr);
      ctx.stroke();
    }
    /* 前沿亮线 */
    ctx.strokeStyle = rgba(RGB_CORE, env * k * 0.42);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(e.x + Math.cos(ang) * 6, e.y + Math.sin(ang) * 6);
    ctx.lineTo(e.x + Math.cos(ang) * rr, e.y + Math.sin(ang) * rr);
    ctx.stroke();
    /* 前沿末端亮点 */
    const hx = e.x + Math.cos(ang) * rr, hy = e.y + Math.sin(ang) * rr;
    const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 16);
    hg.addColorStop(0, rgba(RGB_CORE, 0.72 * env * k));
    hg.addColorStop(1, rgba(RGB_CORE, 0));
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hx, hy, 16, 0, TAU); ctx.fill();
    return true;
  }

  /* 刻度余晖环：一圈短刻度，扫描束刚扫过的位置最亮、其后余辉渐暗（雷达屏的余晖感） */
  function drawTicks (e, t) {
    const age = (t - e.t0) / 1000;
    if (age < 0) return true;
    if (age >= e.life) return false;
    const env = Math.min(1, age / 0.08) * Math.pow(1 - age / e.life, 1.5);
    if (env <= 0.002) return true;
    const k = e.k;
    const R = e.R * (0.965 + 0.035 * easeOutCubic(Math.min(1, age / 0.35)));
    const sweepAng = -Math.PI / 2 + age * 5.1;
    ctx.strokeStyle = rgba(RGB_CYAN, 0.10 * env * k);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(e.x, e.y, R, 0, TAU); ctx.stroke();
    const N = 48;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU - Math.PI / 2;
      let behind = (sweepAng - a) % TAU;
      if (behind < 0) behind += TAU;
      const glow = Math.exp(-behind * 1.15);
      const major = i % 4 === 0;
      const len = (major ? 11 : 5.5) * (0.7 + 0.3 * k);
      const la = env * k * (0.14 + 0.62 * glow) * (major ? 1 : 0.7);
      if (la < 0.004) continue;
      const c = Math.cos(a), s = Math.sin(a);
      ctx.strokeStyle = rgba(major ? RGB_ICE : RGB_CYAN, la);
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(e.x + c * R, e.y + s * R);
      ctx.lineTo(e.x + c * (R + len), e.y + s * (R + len));
      ctx.stroke();
    }
    return true;
  }

  /* 蓄力反馈：核心柔光 + 外环刻度 + 进度弧 + 向心聚拢的光点；强度随按住时长涨到满 */
  function drawCharge (t) {
    const g = gesture;
    const c = g.c;
    const age = Math.max(0, (t - g.chargeT0) / 1000);
    const x = g.x, y = g.y;
    /* 核心柔光 */
    const gr = 24 + 30 * c;
    const gg = ctx.createRadialGradient(x, y, 0, x, y, gr);
    gg.addColorStop(0, rgba(RGB_CORE, 0.14 + 0.20 * c));
    gg.addColorStop(0.45, rgba(RGB_CYAN, 0.07 + 0.10 * c));
    gg.addColorStop(1, rgba(RGB_CYAN, 0));
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(x, y, gr, 0, TAU); ctx.fill();
    /* 核心亮点 */
    ctx.fillStyle = rgba(RGB_CORE, 0.55 + 0.35 * c);
    ctx.beginPath(); ctx.arc(x, y, 2.6 + 2.2 * c, 0, TAU); ctx.fill();
    /* 蓄力外环 + 缓慢转动的刻度 */
    const R0 = 30 + 8 * c;
    ctx.strokeStyle = rgba(RGB_ICE, 0.20 + 0.26 * c);
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, R0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * (TAU / 12) + age * 0.7;
      const l = i % 3 === 0 ? 6.5 : 3.4;
      ctx.strokeStyle = rgba(RGB_CYAN, 0.18 + 0.34 * c);
      ctx.lineWidth = i % 3 === 0 ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * (R0 + 3), y + Math.sin(a) * (R0 + 3));
      ctx.lineTo(x + Math.cos(a) * (R0 + 3 + l), y + Math.sin(a) * (R0 + 3 + l));
      ctx.stroke();
    }
    /* 进度弧：从 12 点方向顺时针填满整圈 = 蓄满 */
    const RA = R0 + 11;
    const a0 = -Math.PI / 2, a1 = a0 + TAU * c;
    ctx.strokeStyle = rgba(RGB_CORE, 0.48 + 0.38 * c);
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, RA, a0, a1); ctx.stroke();
    const hx = x + Math.cos(a1) * RA, hy = y + Math.sin(a1) * RA;
    const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 10);
    hg.addColorStop(0, rgba(RGB_CORE, 0.85));
    hg.addColorStop(1, rgba(RGB_CORE, 0));
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hx, hy, 10, 0, TAU); ctx.fill();
    /* 向心聚拢的光点（循环滑向中心） */
    for (let i = 0; i < 8; i++) {
      const ph = ((age * 0.95 + i / 8) % 1);
      const rr = 8 + (RA + 26 - 8) * Math.pow(1 - ph, 1.35);
      const a = i * (TAU / 8) + age * 0.9;
      const la = (0.16 + 0.5 * c) * Math.sin(Math.PI * ph);
      if (la < 0.01) continue;
      ctx.fillStyle = rgba(RGB_ICE, la);
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 1.5 + 1.1 * c, 0, TAU); ctx.fill();
    }
    /* 蓄满后：外圈缓慢呼吸提示（约 0.65 Hz，低频柔和，不闪烁） */
    if (c >= 0.999) {
      const br = 0.5 + 0.5 * Math.sin(age * 4.1);
      ctx.strokeStyle = rgba(RGB_ICE, 0.10 + 0.10 * br);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, RA + 7 + 1.5 * br, 0, TAU); ctx.stroke();
    }
  }

  /* ---------- 全局唯一的 rAF：空闲即停 ---------- */
  function tick (t) {
    raf = 0;
    if (doc.hidden) return;                      /* 后台暂停，回来时由 visibilitychange 按需重启 */
    if (gesture && gesture.phase === 'charge') {
      gesture.c = clamp01((t - gesture.t0 - HOLD_MS) / CHARGE_MS);
      if (gesture.c > stats.maxCharge) stats.maxCharge = gesture.c;
    }
    ctx.clearRect(0, 0, W, H);
    for (let i = flashes.length - 1; i >= 0; i--) { if (!drawFlash(flashes[i], t)) flashes.splice(i, 1); }
    for (let i = rings.length - 1; i >= 0; i--) { if (!drawRing(rings[i], t)) rings.splice(i, 1); }
    for (let i = sweeps.length - 1; i >= 0; i--) { if (!drawSweep(sweeps[i], t)) sweeps.splice(i, 1); }
    for (let i = ticks.length - 1; i >= 0; i--) { if (!drawTicks(ticks[i], t)) ticks.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) { if (!drawParticle(particles[i], t)) particles.splice(i, 1); }
    if (gesture && gesture.phase === 'charge') drawCharge(t);
    stats.frames++;
    if (alive()) raf = window.requestAnimationFrame(tick);
    else sleep();
  }

  /* ---------- 手势跟踪 ---------- */
  function isEditable (t) {
    if (!t || t.nodeType !== 1) return false;
    const tag = t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION') return true;
    if (t.isContentEditable) return true;
    return !!(t.closest && t.closest('[contenteditable="true"],[contenteditable=""]'));
  }

  function cancelGesture (why) {
    if (!gesture) return;
    if (gesture.phase === 'charge') stats.cancelled++;
    clearTimeout(holdTimer); holdTimer = 0;
    gesture = null;
    if (!alive()) sleep();
  }

  function onDown (e) {
    if (reduced()) return;
    if (typeof e.button === 'number' && e.button !== 0) return;   /* 只认左键 / 触摸 / 笔尖；右键、中键、侧键不介入 */
    if (isEditable(e.target)) return;                             /* 输入框 / 文本域 / 可编辑区不触发 */
    if (gesture) { cancelGesture('multi'); return; }              /* 已有一指在手，再来一指：取消旧手势，不接管 */
    fit();
    gesture = { id: e.pointerId, pointerType: e.pointerType || 'mouse', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: now(), phase: 'pending', chargeT0: 0, c: 0 };
    clearTimeout(holdTimer);
    holdTimer = setTimeout(function () {
      holdTimer = 0;
      if (!gesture || gesture.phase !== 'pending' || doc.hidden || reduced()) return;
      gesture.phase = 'charge';
      gesture.chargeT0 = now();
      gesture.c = 0;
      stats.holds++;
      wake();
    }, HOLD_MS);
  }

  function onMove (e) {
    if (!gesture || e.pointerId !== gesture.id) return;
    gesture.x = e.clientX; gesture.y = e.clientY;
    const dx = e.clientX - gesture.x0, dy = e.clientY - gesture.y0;
    if (dx * dx + dy * dy > MOVE_TOL * MOVE_TOL) cancelGesture('move');   /* 拖动 / 滚动 / 划词 → 取消 */
  }

  function onUp (e) {
    if (!gesture || e.pointerId !== gesture.id) return;
    const g = gesture;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (dx * dx + dy * dy > MOVE_TOL * MOVE_TOL) { cancelGesture('move'); return; }
    clearTimeout(holdTimer); holdTimer = 0;
    gesture = null;
    if (reduced()) { if (!alive()) sleep(); return; }
    if (g.phase === 'charge') {
      const c = clamp01((now() - g.t0 - HOLD_MS) / CHARGE_MS);
      fireShock(e.clientX, e.clientY, 0.55 + 0.45 * c);
    } else {
      fireClick(e.clientX, e.clientY);
    }
  }

  function onCancel (e) {
    if (!gesture) return;
    if (e && e.pointerId !== undefined && e.pointerId !== gesture.id) return;
    cancelGesture('cancel');
  }

  function onContextMenu (e) {
    /* 仅「触摸长按蓄力中」压住系统右键菜单，保证蓄力不被打断；桌面右键菜单不受影响 */
    if (gesture && gesture.phase === 'charge' && gesture.pointerType === 'touch') e.preventDefault();
  }

  function onVis () {
    if (doc.hidden) {                                            /* 标签页隐藏：取消手势、清空效果并停 rAF */
      cancelGesture('hidden');
      rings.length = 0; particles.length = 0; flashes.length = 0; sweeps.length = 0; ticks.length = 0;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      sleep();
    } else if (alive()) wake();
  }

  window.addEventListener('pointerdown', onDown, { capture: true, passive: true });
  window.addEventListener('pointermove', onMove, { capture: true, passive: true });
  window.addEventListener('pointerup', onUp, { capture: true, passive: true });
  window.addEventListener('pointercancel', onCancel, { capture: true, passive: true });
  window.addEventListener('pointerout', function (e) { if (e.pointerType === 'mouse' && !e.relatedTarget) cancelGesture('left'); }, { capture: true, passive: true });
  window.addEventListener('blur', function () { cancelGesture('blur'); });
  window.addEventListener('wheel', function () { cancelGesture('wheel'); }, { passive: true });
  window.addEventListener('scroll', function () { cancelGesture('scroll'); }, { passive: true });
  document.addEventListener('contextmenu', onContextMenu);
  document.addEventListener('selectstart', function (e) { if (gesture && gesture.phase === 'charge') e.preventDefault(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cancelGesture('esc'); });
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('resize', function () { if (canvas.style.display === 'block') fit(); }, { passive: true });
  window.addEventListener('orientationchange', function () { if (canvas.style.display === 'block') setTimeout(fit, 180); }, { passive: true });

  /* 只读统计 + 测试触发入口（不参与业务逻辑） */
  window.__rippleFx = {
    version: 1,
    holdMs: HOLD_MS,
    chargeMs: CHARGE_MS,
    stats: function () {
      return {
        clicks: stats.clicks, shocks: stats.shocks, cancelled: stats.cancelled, holds: stats.holds,
        maxCharge: Math.round(stats.maxCharge * 1000) / 1000, frames: stats.frames,
        raf: raf !== 0, rafStarted: stats.rafStarted, active: alive(),
        display: canvas.style.display || 'none', dpr: DPR, w: W, h: H,
        rings: rings.length, particles: particles.length, flashes: flashes.length, sweeps: sweeps.length, ticks: ticks.length,
        reduced: reduced(), gesture: gesture ? gesture.phase : null, lastShockK: stats.lastShockK
      };
    },
    fireClick: fireClick,
    fireShock: fireShock
  };
}

/* ============================================================
   七、视觉层延后启动：先让首屏的 HTML / CSS 完成绘制，再编译液态玻璃着色器
   并启动海面下潜与精灵循环，避免初始化卡住首屏
   ============================================================ */
(function bootVisuals () {
  let started = false;
  function start () {
    if (started) return;
    started = true;
    try { initCardGlass(); } catch (e) { console.error('[card-glass]', e); }
    try { initSearchGlass(); } catch (e) { console.error('[search-glass]', e); }
    try { initNavGlass(); } catch (e) { console.error('[nav-glass]', e); }
    try { initOceanDive(); } catch (e) { console.error('[ocean]', e); }
    try { initRippleRadar(); } catch (e) { console.error('[ripple-fx]', e); }
  }
  function idle () {
    const raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
    raf(function () {
      raf(function () {
        if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 420 });
        else setTimeout(start, 0);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', idle, { once: true });
  else idle();
  setTimeout(start, 1500); /* 兜底：极端情况下（后台标签页 / rAF 被暂停）也保证启动 */
})();
