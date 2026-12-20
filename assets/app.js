/* ============================================================
   一、灵感数据（1 张卡片；网格末尾的 ＋ 空白卡片用于占位“添加新卡片”）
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
    source: '来源：小红书 @稻草 · #生肖羊 #美陈设计 #IP设计'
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
uniform vec2  u_mouse;    // 指针在搜索框内的位置（-1..1）
uniform float u_hover;    // 悬停强度 0..1
uniform float u_focus;    // 聚焦强度 0..1
uniform float u_pulse;    // 点击 / 输入时的脉冲
uniform vec4  u_ripple;   // x, y, startTime, strength（uv 坐标：高度 = 1）
uniform float u_intro;
uniform float u_radius;   // 内圆角半径（以搜索框高度为 1，由 CSS 计算值换算）
uniform float u_squircle; // 1 = CSS corner-shape: squircle（Apple 连续曲率圆角，superellipse(2) → n=4）

float sq(float x){ return x * x; }

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

/* 与 CSS 同一形状的圆角距离场：sqn=0 为普通圆角，sqn=1 为连续曲率圆角（n=4 的超椭圆角） */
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
  vec2 uv = (frag - 0.5 * u_res) / H;
  float asp = u_res.x / H;
  float t = u_time;
  float px = 1.0 / H;                            /* 1 设备像素对应的 uv 长度 */

  float introE = smoothstep(0.0, 1.0, clamp(u_intro, 0.0, 1.0));
  float hover = clamp(u_hover, 0.0, 1.0);
  float focus = clamp(u_focus, 0.0, 1.0);
  float active = max(hover, focus);
  float energy = 0.62 + 0.26 * active + 0.22 * u_pulse;

  vec2 b = vec2(asp * 0.5, 0.5);
  float d = sdGlass(uv, b, u_radius, u_squircle);
  float edge = -d;                               /* 到外沿的内侧距离（>0 在框内） */
  vec2 nrm = glassNormal(uv, b, u_radius, u_squircle);

  /* 外框：只有贴着边缘的一圈画玻璃，中间输入区完全透明 */
  float RING = 0.175;
  float th = clamp(edge / RING, 0.0, 1.0);
  float rimMask = smoothstep(RING + 0.050, RING - 0.050, edge) * smoothstep(-0.006, 0.010, edge);
  float inBody = smoothstep(RING + 0.060, RING - 0.060, edge) * smoothstep(0.0, 0.012, edge);
  float inside = smoothstep(-1.5 * px, 0.5 * px, edge);

  vec2 pxp = vec2(u_mouse.x * asp * 0.5, u_mouse.y * 0.5);
  float nearPtr = exp(-sq((uv.x - pxp.x) / 1.10) * 0.65 - sq((uv.y - pxp.y) / 0.55) * 0.65);
  float topness = smoothstep(-0.55, 0.55, uv.y);

  /* 环境光：主光在左上，辅光在右侧，光源角度缓慢摆动 → 高光沿轮廓游走 */
  vec2 L1 = normalize(vec2(-0.52 + 0.16 * sin(t * 0.17), 0.86));
  vec2 L2 = normalize(vec2(0.80, 0.28 - 0.12 * sin(t * 0.13 + 0.7)));
  float nl1 = dot(nrm, L1);
  float key = pow(max(nl1, 0.0), 3.0);           /* 宽主光 */
  float keyS = pow(max(nl1, 0.0), 14.0);         /* 高光尖峰 */
  float fill = pow(max(dot(nrm, L2), 0.0), 4.0); /* 右侧辅光 */
  float opp = pow(max(dot(nrm, -L1), 0.0), 3.0); /* 对侧内反射 */

  /* 光池沿横向缓慢移动：环境里的光源在玻璃轮廓上滑过，勾出轮廓 */
  float travX = 0.34 * asp * sin(t * 0.21);
  float trav = 0.45 + 0.55 * exp(-sq((uv.x - travX) / (0.42 * asp)));
  float keyLit = key * trav;

  /* 一、玻璃本体：克制的暗墨色，顶部略暖；越靠外沿越实 */
  vec3 fillCol = mix(vec3(0.030, 0.050, 0.054), vec3(0.050, 0.062, 0.062), topness);
  float fillA = inBody * (0.78 + 0.12 * (1.0 - th));

  /* 二、沿框缓慢流动的宽光束：冷暖柔和过渡 */
  float flow = 0.5 + 0.5 * sin(uv.x * 1.35 - t * 0.22 + uv.y * 1.40);
  float flow2 = 0.5 + 0.5 * sin(uv.x * 0.65 + t * 0.11 - uv.y * 0.90 + 1.7);
  float band = smoothstep(0.55, 1.0, flow) * (0.65 + 0.35 * flow2);
  float hueMix = smoothstep(-0.5, 0.5, uv.y + 0.22 * sin(uv.x * 1.1 + t * 0.16));
  vec3 bandCol = mix(vec3(0.52, 0.64, 0.68), vec3(0.84, 0.80, 0.72), hueMix);
  vec3 L = bandCol * band * (0.10 + 0.10 * energy + 0.09 * nearPtr * hover + 0.07 * focus) * rimMask;

  float ex = max(edge, 0.0) / px;                /* 内缩了多少设备像素 */

  /* 三、轮廓发丝线：R/G/B 沿法线各错开不到 1px，形成极细的棱镜彩边；只亮在迎光侧 */
  vec3 hair = vec3(
    exp(-sq((ex + 0.45 - 1.25) / 1.05)),
    exp(-sq((ex - 1.25) / 1.05)),
    exp(-sq((ex - 0.45 - 1.25) / 1.05)));
  hair *= smoothstep(-0.6, 0.6, ex);
  L += hair * vec3(0.985, 0.995, 1.0)
       * (0.085 + 0.82 * keyLit + 0.16 * keyS + 0.24 * fill) * energy;

  /* 四、主镜面高光带：苹果玻璃的亮边不是一条线，而是迎光侧一条有厚度的光带 */
  float specBand = exp(-sq((ex - 4.0) / 3.0)) * smoothstep(0.0, 1.4, ex);
  L += vec3(0.97, 0.99, 1.0) * specBand
       * (0.035 + 0.34 * keyLit + 0.09 * fill + 0.08 * keyS) * energy;

  /* 五、内壁反射：玻璃厚度里的第二条光，迎光侧偏冷、对侧（右下）偏暖 */
  float innerLine = exp(-sq((ex - 9.0) / 3.0));
  vec3 menCol = mix(vec3(0.78, 0.90, 1.0), vec3(1.0, 0.95, 0.86), clamp(0.5 + 0.5 * nrm.x + 0.15 * nrm.y, 0.0, 1.0));
  L += menCol * innerLine * (0.026 + 0.08 * keyLit + 0.14 * opp + 0.06 * fill) * energy;

  /* 六、贴壁光晕：从轮廓向内扩散的柔和光，迎光侧更亮；交互时整圈亮起来 */
  float rimGlow = smoothstep(RING + 0.11, RING - 0.02, edge);
  float halo = exp(-max(edge, 0.0) / 0.105) * smoothstep(-0.008, 0.018, edge) * rimGlow;
  float wide = exp(-max(edge, 0.0) / 0.27) * smoothstep(0.0, 0.04, edge) * rimGlow;
  vec3 haloCol = mix(vec3(0.80, 0.92, 1.0), vec3(1.0, 0.96, 0.90), clamp(0.5 + 0.5 * nrm.x, 0.0, 1.0));
  L += haloCol * halo * (0.040 + 0.16 * keyLit + 0.07 * fill + 0.04 * opp) * energy;
  L += mix(vec3(0.74, 0.87, 0.94), vec3(0.92, 0.90, 0.84), hueMix) * wide
       * (0.012 + 0.020 * keyLit + 0.020 * active + 0.045 * u_pulse);

  /* 指针在框沿上的反光 + 局部光晕 */
  float ptrGlint = exp(-sq((uv.x - pxp.x) / 0.55)) * exp(-sq((uv.y - (pxp.y + 0.34)) / 0.28));
  L += vec3(0.90, 0.95, 0.98) * ptrGlint * (0.12 * hover + 0.10 * focus) * (0.35 + 0.65 * key) * rimMask;
  L += vec3(0.76, 0.90, 0.95) * nearPtr * (0.045 * hover + 0.035 * focus) * halo;

  /* 点击脉冲 */
  float rt = t - u_ripple.z;
  if (u_ripple.w > 0.001 && rt > 0.0 && rt < 2.6) {
    float rr = length((uv - u_ripple.xy) * vec2(0.80, 1.35));
    float front = rt * 1.25;
    float rip = exp(-sq((rr - front) / 0.22)) * exp(-rt * 1.6) * u_ripple.w;
    L += vec3(0.85, 0.90, 0.90) * rip * 0.20 * rimMask;
  }

  L *= inside * introE;
  fillA *= introE;

  /* 颗粒只落在玻璃上，输入区保持干净 */
  float frame = floor(t * 12.0);
  float grain = (hash21(frag + vec2(frame * 7.31, frame * 3.17)) - 0.5) * 0.018;
  float alpha = clamp(fillA + max(max(L.r, max(L.g, L.b)), 0.0), 0.0, 1.0);
  L *= 1.0 + grain * step(0.02, alpha);

  vec3 premult = fillCol * fillA + L;
  premult = min(premult, vec3(alpha));
  gl_FragColor = vec4(max(premult, 0.0), alpha);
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
uniform vec2  u_mouse;    // 指针在导航条内的位置（-1..1）
uniform float u_hover;
uniform float u_intro;
uniform float u_radius;   // 内圆角半径（以导航条高度为 1）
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
  vec2 uv = (frag - 0.5 * u_res) / H;
  float asp = u_res.x / H;
  float t = u_time;
  float px = 1.0 / H;
  float introE = smoothstep(0.0, 1.0, clamp(u_intro, 0.0, 1.0));
  float hover = clamp(u_hover, 0.0, 1.0);
  float energy = 0.66 + 0.24 * hover;

  vec2 b = vec2(asp * 0.5, 0.5);
  float d = sdGlass(uv, b, u_radius, u_squircle);
  float edge = -d;                               /* 到外沿的内侧距离（>0 在条内） */
  vec2 nrm = glassNormal(uv, b, u_radius, u_squircle);

  float RING = 0.105;                            /* 玻璃壁宽度 */
  float rim = smoothstep(RING + 0.040, RING - 0.040, edge) * smoothstep(-0.008, 0.010, edge);
  float bodyMask = smoothstep(0.0, 0.10, edge);
  float inside = smoothstep(-1.5 * px, 0.5 * px, edge);
  float bottomness = smoothstep(0.20, -0.42, uv.y);   /* 底边为 1 */
  float topness = smoothstep(-0.20, 0.42, uv.y);      /* 顶边为 1 */

  vec2 pxp = vec2(u_mouse.x * asp * 0.5, u_mouse.y * 0.5);
  float nearPtr = exp(-sq((uv.x - pxp.x) / 0.85) * 0.7 - sq((uv.y - pxp.y) / 0.42) * 0.7);

  /* 环境光：主光左上、辅光右侧，光源角度缓慢摆动 → 高光沿轮廓游走 */
  vec2 L1 = normalize(vec2(-0.50 + 0.18 * sin(t * 0.19), 0.86));
  vec2 L2 = normalize(vec2(0.82, 0.26 - 0.12 * sin(t * 0.15 + 0.8)));
  float nl1 = dot(nrm, L1);
  float key = pow(max(nl1, 0.0), 3.0);
  float keyS = pow(max(nl1, 0.0), 14.0);
  float fill = pow(max(dot(nrm, L2), 0.0), 4.0);
  float opp = pow(max(dot(nrm, -L1), 0.0), 3.0);

  /* 光池缓慢滑过整条横条：亮边随之移动 */
  float travX = 0.34 * asp * sin(t * 0.23);
  float trav = 0.42 + 0.58 * exp(-sq((uv.x - travX) / (0.40 * asp)));
  float keyLit = key * trav;
  float ptrBoost = 1.0 + 0.65 * nearPtr * hover;
  float ex = max(edge, 0.0) / px;

  /* 一、沿玻璃壁缓慢流动的宽光束 */
  float flow = 0.5 + 0.5 * sin(uv.x * 1.55 - t * 0.28 + 0.55 * sin(uv.y * 3.2 + t * 0.22));
  float flow2 = 0.5 + 0.5 * sin(uv.x * 0.72 + t * 0.13 - uv.y * 1.6 + 1.9);
  float band = smoothstep(0.52, 1.0, flow) * (0.62 + 0.38 * flow2);
  float hueMix = smoothstep(-0.42, 0.42, uv.y + 0.30 * sin(uv.x * 1.15 - t * 0.18));
  vec3 bandCol = mix(vec3(0.56, 0.70, 0.72), vec3(0.86, 0.82, 0.74), hueMix);
  vec3 L = bandCol * band * (0.07 + 0.05 * hover + 0.05 * nearPtr * hover) * rim;

  /* 二、玻璃内部很淡的流动水光 */
  float wash = 0.5 + 0.5 * sin(uv.x * 2.1 - t * 0.17 + uv.y * 2.4 + 0.8);
  float wash2 = 0.5 + 0.5 * sin(uv.x * 0.9 + t * 0.11 - uv.y * 1.7 + 2.2);
  L += mix(vec3(0.36, 0.52, 0.52), vec3(0.58, 0.52, 0.40), hueMix)
       * pow(wash * wash2, 2.2) * (0.020 + 0.014 * hover) * bodyMask;

  /* 三、轮廓发丝线（1px 内的色散）：只亮在迎光侧 */
  vec3 hair = vec3(
    exp(-sq((ex + 0.50 - 1.40) / 1.05)),
    exp(-sq((ex - 1.40) / 1.05)),
    exp(-sq((ex - 0.50 - 1.40) / 1.05)));
  hair *= smoothstep(-0.6, 0.6, ex);
  L += hair * vec3(0.985, 0.995, 1.0)
       * (0.085 + 0.82 * keyLit + 0.16 * keyS + 0.24 * fill) * energy * ptrBoost;

  /* 四、主镜面高光带：迎光侧一条有厚度的亮带 */
  float specBand = exp(-sq((ex - 4.2) / 3.2)) * smoothstep(0.0, 1.5, ex);
  L += vec3(0.97, 0.99, 1.0) * specBand
       * (0.032 + 0.32 * keyLit + 0.08 * fill + 0.07 * keyS) * energy * ptrBoost;

  /* 五、内壁反射：底边厚玻璃唇边 + 对侧暖色内反射 */
  float innerLine = exp(-sq((ex - 9.0) / 3.4));
  vec3 menCol = mix(vec3(0.78, 0.90, 1.0), vec3(1.0, 0.94, 0.84), clamp(0.5 + 0.5 * nrm.x + 0.12 * nrm.y, 0.0, 1.0));
  L += menCol * innerLine * (0.028 + 0.08 * keyLit + 0.15 * opp + 0.06 * fill + 0.06 * bottomness) * energy;

  /* 六、贴壁光晕 + 整块玻璃内部的宽光：交互时整体亮起来 */
  float rimGlow = smoothstep(RING + 0.11, RING - 0.02, edge);
  float halo = exp(-max(edge, 0.0) / 0.11) * smoothstep(-0.008, 0.018, edge) * rimGlow;
  float wide = exp(-max(edge, 0.0) / 0.26) * smoothstep(0.0, 0.04, edge) * rimGlow;
  vec3 haloCol = mix(vec3(0.80, 0.92, 1.0), vec3(1.0, 0.96, 0.90), clamp(0.5 + 0.5 * nrm.x, 0.0, 1.0));
  L += haloCol * halo * (0.042 + 0.16 * keyLit + 0.07 * fill + 0.04 * opp) * energy * ptrBoost;
  L += mix(vec3(0.74, 0.87, 0.94), vec3(0.92, 0.90, 0.84), hueMix) * wide
       * (0.014 + 0.024 * keyLit + 0.022 * hover + 0.024 * nearPtr * hover);

  /* 七、顶部窗光：贴着上沿的一抹细长高光，跟着光池移动 */
  float topGloss = exp(-sq((ex - 3.4) / 2.6)) * smoothstep(-0.2, 0.55, nrm.y) * (0.45 + 0.55 * trav);
  L += vec3(0.95, 0.98, 1.0) * topGloss * (0.055 + 0.13 * key + 0.055 * hover);

  /* 八、常驻的斜向玻璃反光 */
  vec2 sdir = normalize(vec2(0.86, 0.51));
  float sc = dot(uv, sdir);
  float sheenPos = mod(t * 0.030, 2.4) - 1.2;
  float sheen = exp(-sq((sc - sheenPos) / 0.17));
  L += vec3(0.86, 0.92, 0.94) * sheen * (0.022 + 0.013 * hover) * bodyMask;

  /* 九、底部唇边的一层冷暖折射光 */
  float lip = exp(-sq((uv.y + 0.445) / 0.034)) * smoothstep(0.012, 0.06, edge);
  L += mix(vec3(0.68, 0.83, 0.90), vec3(0.94, 0.88, 0.76), 0.5 + 0.5 * sin(uv.x * 1.3 - t * 0.22))
       * lip * (0.042 + 0.036 * hover);

  /* 十、指针附近的玻璃壁反光 + 柔光 */
  L += vec3(0.92, 0.95, 0.96) * nearPtr * (0.10 + 0.12 * hover) * (rim + 0.6 * halo);
  L += vec3(0.76, 0.90, 0.95) * nearPtr * hover * 0.05 * bodyMask;

  L *= inside * introE;

  /* 细颗粒只落在有高光的地方 */
  float frame = floor(t * 12.0);
  float grain = (hash21(frag + vec2(frame * 7.31, frame * 3.17)) - 0.5) * 0.014;
  float a = clamp(max(L.r, max(L.g, L.b)), 0.0, 1.0);
  L *= 1.0 + grain * step(0.015, a);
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
   四、海面与深海 — 向下滚动即下潜（背景纯代码实时合成；生物与水面景物用开源 SVG 剪影）
   · #ocean-bg   WebGL 着色器：海面天光 → 近海 → 暮光 → 午夜 → 超深渊
   · #ocean-life 2D 画布：水面随机景物（冰山 / 帆船 / 渔船 / 灯塔 / 浮标 / 海鸥）、气泡、海雪、发光浮游生物、按深度随机偶遇的海洋生物、点击声呐涟漪
   滚动深度 0 → 10,935 m（挑战者深渊），只用于背景、生物与氛围，不在页面上显示深度读数；
   背景思路参考 GitHub 同类项目：The Deep Sea 的滚动下潜叙事、ABYSSAL 的深度色阶 /
   光柱衰减 / 海雪视差、Pasang 的深海生物发光分层、abyssal-garden 的零素材纯代码
   海洋、ABYSS - Life at Every Depth 的五深度带物种分布；
   生物与水面景物剪影改自 GitHub 开源图标库 game-icons/icons（CC BY 3.0，
   作者 Lorc / Delapouite / Pierre Leducq），运行时内联着色、发光与动态合成。
   ============================================================ */
function initOceanDive () {
  const docEl = document.documentElement;
  const bg = document.getElementById('ocean-bg');
  const life = document.getElementById('ocean-life');
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const TAU = Math.PI * 2;

  /* ---------- 深度模型：滚动进度 → 深度（米）→ 海层 ---------- */
  const STOPS = [[0, 0], [0.12, 200], [0.28, 1000], [0.54, 4000], [0.72, 6000], [1, 10935]];
  const ZONES = [
    { max: 200,     name: '透光带',   accent: '#e6b36a' },
    { max: 1000,    name: '暮光带',   accent: '#c9b18b' },
    { max: 4000,    name: '午夜带',   accent: '#9fb3c4' },
    { max: 6000,    name: '深渊带',   accent: '#a99bbf' },
    { max: Infinity, name: '超深渊带', accent: '#c2949e' },
  ];
  function depthAt (p) {
    for (let i = 1; i < STOPS.length; i++) {
      if (p <= STOPS[i][0]) {
        const a = STOPS[i - 1], b = STOPS[i];
        return a[1] + (b[1] - a[1]) * ((p - a[0]) / (b[0] - a[0]));
      }
    }
    return STOPS[STOPS.length - 1][1];
  }
  function smoothstep (a, b, x) {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function rand (a, b) { return a + Math.random() * (b - a); }

  /* ---------- 每次进站都不同的水面：水线高低 / 天色 / 太阳位置 / 水上景物 ---------- */
  const initW = window.innerWidth;
  /* 初始水线落在画面中间偏上（距顶部约 37%–42%），让首屏上方留出完整的天空 */
  let surfBase = initW < 640 ? rand(0.565, 0.605) : (initW >= 1520 ? rand(0.555, 0.615) : rand(0.56, 0.605)); /* 水线 uv.y（越大越靠上）：0.58 ≈ 距顶部 40% */
  let surfWarm = Math.random() < 0.34 ? rand(0.62, 1) : rand(0, 0.10); /* 0 冷青白天 → 1 暖金黄昏 */
  let surfSunX = rand(0.24, 0.84);                /* 太阳 / 天光的横向位置 */
  const surfaceItems = [];
  const surfaceGulls = [];
/* ---------- 水面随机场景：每次进站，水线高低 / 天色 / 太阳位置 / 水上景物都重新抽取 ---------- */
  const SURFACE_KINDS = {
    iceberg:    { frac: [0.066, 0.096], above: 1.04, wide: 1.34 },
    sailboat:   { frac: [0.082, 0.112], above: 1.72, wide: 1.18 },
    trawler:    { frac: [0.082, 0.110], above: 1.48, wide: 1.12 },
    lighthouse: { frac: [0.072, 0.098], above: 2.16, wide: 1.46 },
    buoy:       { frac: [0.068, 0.094], above: 0.94, wide: 0.96 }
  };
  const SURFACE_POOL = [
    { id: 'iceberg', w: 0.17 }, { id: 'iceberg', w: 0.14 },
    { id: 'sailboat', w: 0.24 }, { id: 'trawler', w: 0.17 },
    { id: 'lighthouse', w: 0.12 }, { id: 'buoy', w: 0.16 }
  ];

  function pickSurfaceKind (pool) {
    let total = 0;
    for (let i = 0; i < pool.length; i++) total += pool[i].w;
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) return pool[i].id; }
    return pool[pool.length - 1].id;
  }

  /* spec 只在调试 / 截图时传入；正常进站走随机抽取 */
  function buildSurfaceScene (spec) {
    surfaceItems.length = 0;
    surfaceGulls.length = 0;
    const picked = [];
    if (Array.isArray(spec)) {
      for (let i = 0; i < spec.length; i++) {
        const sp = spec[i];
        picked.push({
          id: sp.kind || sp.id,
          xf: typeof sp.xf === 'number' ? sp.xf : 0.1 + 0.8 * (i + 0.5) / spec.length,
          t: typeof sp.sizeT === 'number' ? sp.sizeT : rand(0.30, 0.80)
        });
      }
    } else {
      const r = Math.random();
      let count = r < 0.24 ? 0 : r < 0.66 ? 1 : 2;
      const narrow = window.innerWidth < 900;
      const wide = window.innerWidth >= 1520;
      /* 宽屏时导航栏两侧有足够留白，把景物放进两侧留白里，避免被导航遮挡 */
      const navLeftPx = Math.max(0, 18 + (window.innerWidth - 1216) / 2);
      const gutterX = wide ? (navLeftPx / 2) / window.innerWidth : 0.11;
      let slots;
      if (!wide) {
        /* 中小屏首屏是左对齐的长标题：景物只放在右侧留白、最多一个，避免压在文字后面 */
        if (count > 1) count = 1;
        slots = [window.innerWidth < 520 ? 0.78 : 0.83];
      } else if (count === 1) slots = [Math.random() < 0.5 ? gutterX + 0.012 : 1 - gutterX - 0.036];
      else slots = [gutterX + 0.012, 1 - gutterX - 0.036];
      const pool = SURFACE_POOL.slice();
      const jit = wide ? 0.004 : (narrow ? 0.006 : 0.008);
      for (let i = 0; i < count; i++) {
        const id = pickSurfaceKind(pool);
        for (let k = 0; k < pool.length; k++) if (pool[k].id === id) { pool.splice(k, 1); break; }
        picked.push({ id: id, xf: Math.max(0.04, Math.min(0.96, slots[i] + rand(-jit, jit))), t: Math.random() });
      }
    }
    for (let i = 0; i < picked.length; i++) {
      const id = picked[i].id;
      if (!picked[i].id || !SURFACE_KINDS[id]) continue;
      const f = SURFACE_KINDS[id].frac;
      surfaceItems.push({
        kind: id,
        xf: Math.max(0.03, Math.min(0.97, picked[i].xf)),
        sizeFrac: f[0] + (f[1] - f[0]) * picked[i].t,
        ph: rand(0, TAU), dir: Math.random() < 0.5 ? -1 : 1,
        heel: rand(-0.03, 0.03), variant: Math.floor(rand(0, 3)),
        drift: rand(1.2, 3.0) * (Math.random() < 0.5 ? -1 : 1),
        seed: rand(0, 100)
      });
    }
    /* 海鸥：偶尔有几只掠过水面上方 */
    if (!spec && Math.random() < 0.42) {
      const nG = 1 + Math.floor(rand(0, 3));
      for (let i = 0; i < nG; i++) {
        surfaceGulls.push({
          xf: rand(0.12, 0.88), alt: rand(0.30, 0.78), ph: rand(0, TAU),
          flap: rand(1.6, 2.6), drift: rand(3, 9) * (Math.random() < 0.5 ? -1 : 1),
          sz: rand(0.80, 1.15)
        });
      }
    }
    surfaceItems.sort(function (a, b) { return a.sizeFrac - b.sizeFrac; });
  }

  /* 水线在屏幕上的位置与斜率：与 WebGL 着色器里的 wv / surfY 保持同一套公式 */
  function surfaceNormAt (p) {
    return surfBase + 0.62 * smoothstep(0.0, 0.20, p);
  }
  function surfacePointAt (x, t, p) {
    const px = x / Math.max(1, lh);
    const wv = Math.sin(px * 3.3 + t * 0.62) * 0.020
             + Math.sin(px * 6.1 - t * 1.02 + 1.3) * 0.010
             + Math.sin(px * 10.7 + t * 1.45 + 2.1) * 0.0045;
    return {
      y: lh * (1 - (surfaceNormAt(p) + 0.02 - wv)),
      slope: 3.3 * 0.020 * Math.cos(px * 3.3 + t * 0.62)
           + 6.1 * 0.010 * Math.cos(px * 6.1 - t * 1.02 + 1.3)
           + 10.7 * 0.0045 * Math.cos(px * 10.7 + t * 1.45 + 2.1)
    };
  }

/* ============================================================
     图鉴素材：GitHub 高星开源图标库 game-icons/icons（CC BY 3.0）
     · Lorc / Delapouite / Pierre Leducq 的现成 SVG 剪影，清理底色后内联
     · 运行时离线着色：渐变染色 + 玻璃高光 + 模糊光晕（不联网、无位图生成）
     · 生物与水面景物全部取自这一套，画风统一为「发光标本剪影」
     ============================================================ */
  const ICON_SVG = {
    fish: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M162.624 52.61C97.727 52.9 43.2 71.024 20.26 77.065c180.533-16.45 207.453 29.552 202.45 80.002-18.22 37.848-25.254 55.3-27.918 70.57-.1-.087-.194-.175-.297-.263-.137 1.532-.252 3.068-.353 4.604-1.174 9.332-.916 18.495-.844 31.853.232 42.953 20.353 78.605 35.563 123.858-19.41 34.982-62.905 40.407-111.138 40.017 15.68 4.238 57.39 35.154 183.93-18.266-18.39 38.19-101.927 66.29-104.35 80.708 95.706-8.18 156.83-50.263 172.442-113.7 26.875-16.655 51.02-37.67 71.22-88.49 4.977-15.1 26.364-16.513 42.844-20.37 8.092-1.892 12.803-17.88 0-19.664-16.856-3.743-41.087-1.758-50.568-18.963C359.963 85.33 251.557 52.22 162.624 52.61zM68.11 170.79c-6.35-.04-11.513.988-14.995 3.296 52.984 29.347 72.777 42.044 73.205 52.064.306 18.476-56.007 23.49-57.59 33.362-.602 3.75 45.222 28.75 51.972 38.277 8.175 14.697-18.264 35.887-52.675 58.995 7.18 11.277 72.52-13.598 116.69-36.805-7.365-34.743-12.074-70.132-6.827-105.548-32.393-23.226-82.256-43.47-109.78-43.643zm309.805 34.105c17.18 0 31.3 14.12 31.3 31.3s-14.12 31.3-31.3 31.3-31.298-14.12-31.298-31.3 14.12-31.3 31.298-31.3zm-71.578 12.435c4.01.062 8.036.29 12.076.705l.487.05.478.102c7.506 1.608 10.558 7.368 12.705 12.56 2.147 5.19 3.38 11.144 4.006 17.52 1.25 12.75.433 26.886-5.97 37.98-3.817 6.613-9.487 8.915-16.46 11.564-6.97 2.65-15.513 4.687-25.05 5.833-19.078 2.29-42.133 1.066-62.616-8.352l-19.9-9.147 20.58-7.487c9.96-3.622 17.247-7.86 22.49-11.594-8.457-3.524-18.93-9.306-28.448-18.88l-10.3-10.36 13.886-4.54c26.63-8.707 53.964-16.39 82.035-15.952zm71.578 5.565c-7.45 0-13.298 5.85-13.298 13.3 0 5.78 3.525 10.582 8.582 12.45a13.773 13.008 0 0 1-1.802-6.397 13.773 13.008 0 0 1 13.773-13.008 13.773 13.008 0 0 1 4.546.746c-2.2-4.245-6.607-7.09-11.8-7.09zm-71.863 12.443c-19.507-.27-39.51 4.09-59.924 10.098 11.728 7.197 22.06 8.86 22.06 8.86l14.735 2.25-8.855 11.99s-3.546 4.686-10.194 10.02c-2.56 2.052-5.814 4.29-9.447 6.55 10.906 1.81 22.13 1.855 32.033.665 8.256-.99 15.592-2.804 20.81-4.786 5.216-1.982 8.043-5.09 7.26-3.736 2.872-4.975 4.633-17.148 3.645-27.227-.494-5.038-1.58-9.627-2.724-12.393-.48-1.16-.863-1.54-1.085-1.813-2.764-.23-5.53-.438-8.313-.476z"/></svg>',
    manta: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M21.732 21.732C115.44 146.675 131.057 256.001 115.44 334.09c16.476 5.492 27.146 9.056 34.75 13.402-4.53 1.401-9.472 3.01-14.605 4.815-20.447 7.19-43.892 16.797-57.791 31.25-14.689 15.274-23.998 40.669-30.81 62.767-6.813 22.099-1.635 42.635-1.635 42.635s12.333-16.25 18.834-37.334c6.5-21.085 16.658-45.272 26.584-55.594 9.135-9.5 31.343-19.908 50.789-26.746 8.692-3.056 16.722-5.493 23.058-7.295 4.299 7.593 7.85 18.227 13.297 34.57 78.09-15.617 187.415 0 312.358 93.708C474.65 443.414 459.03 365.324 412.178 256c-9.776-29.327-13.43-52.534-10.969-69.623 15.121-2.598 24.97-12.368 31.266-22.035 6.821-10.474 11.285-20.903 17.302-26.92l-12.726-12.727c-9.6 9.6-14.16 21.383-19.658 29.825-1.928 2.959-3.753 5.487-5.8 7.578-46.029-15.344-46.347-15.662-61.69-61.692 2.09-2.046 4.618-3.871 7.577-5.799 8.442-5.498 20.224-10.057 29.825-19.658l-12.727-12.726c-6.017 6.017-16.446 10.48-26.92 17.302-9.667 6.297-19.437 16.145-22.035 31.266-17.09 2.462-40.296-1.193-69.623-10.969C146.676 52.97 68.586 37.35 21.732 21.732zM215.766 131.06h17.998c0 14.741 2.215 26.782 6.447 35.652 4.232 8.87 10.13 14.748 19.22 18.498l-6.863 16.639c-13.023-5.373-22.744-15.11-28.601-27.387-5.858-12.276-8.201-26.909-8.201-43.402zm-41.553 2.51l17.967 1.052c-.767 13.08 2.013 31.07 9.017 47.291 7.005 16.22 18.026 30.535 33.139 38.285l-8.211 16.016c-19.896-10.202-33.258-28.194-41.451-47.166-8.193-18.973-11.424-39.062-10.461-55.479zm152.578 119c3.75 9.09 9.628 14.988 18.498 19.22 8.87 4.232 20.91 6.447 35.652 6.447v17.998c-16.493 0-31.126-2.343-43.402-8.2-12.276-5.858-22.014-15.579-27.387-28.602l16.639-6.864zm-34.988 25.095c7.75 15.113 22.064 26.134 38.285 33.139 16.22 7.004 34.211 9.784 47.29 9.017l1.054 17.967c-16.417.963-36.506-2.268-55.479-10.46-18.972-8.194-36.964-21.556-47.166-41.452l16.016-8.21z"/></svg>',
    turtle: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M426.7 63.83c-7.2 2.78-14.2 9.16-20 16.46 4.6 19.6-4.6 40.81-11.9 56.01 19.4-.6 53 6.3 68.4-2.3 18.4-10.3 35-46.21 29.8-63.71-18.8-4.75-50.3-11.83-66.3-6.46zm-149.3 8.56l-1.7 12.6c12.3 2.9 23.4 7.4 33.7 14.5 1.6-11.2 4.5-21 12.3-27.3-14.7-1-30.1-.9-44.3.2zm193.3 2c-14.1 8-27.9 13.7-34.4 22.4-6.4-5.6-10.5-12-8.6-20.9 14.1-6.1 29.2-4.7 43-1.5zm-211.7 0c-10.8 1.4-21.5 3.4-32.2 6.1 10.8.1 21.9.5 31.1 1.5zm73.2 12.6c-8.3 17.01-3.1 28.61 3.6 41.91 8.8-15 16.5-31.01 23-47.71-9-1.8-20.6-.5-26.6 5.8zm46.1-6.2C320 240.2 158.9 331.4 17.99 320.7c1.2 36.6 60.44 21.1 81.95 17.1 52.16-10 119.46-33 167.66-74.6 38.7-33.3 74.3-72.9 98.2-111.2 7.4-16.4 28.9-46.9 24-65.71-1.6-4.5-7.1-4.5-11.5-5.5zM196.5 100.2c10.7 5.9 19.9 13.2 28.7 20.2 3.4-7.3 8.6-14.6 16.3-21.61-14.7-.6-31.5.2-45 1.41zm71.6 1.5c-18.5 10.6-25.5 20.2-28.4 30.3 10.1 10 21.1 23.9 30.1 36.2-.9-23.7 19.8-44.1 36.8-48-11.1-10.4-22.9-15.3-38.5-18.5zm-101.4 6c-1.4 12.8-2.8 25.7-1 37.8 10.6-10.5 25.8-16.5 38.8-18.2-11.7-8.8-23.3-16.3-37.8-19.6zm-19.2 10.2c-12.2 14.5-22.7 31.6-31.8 48.2 9.3-4.3 20.3-7.4 34.3-8.1-3.9-13.8-3.6-27.5-2.5-40.1zm149.1 25.8c-12.9 11.8-8.6 31.4-5.3 45.4 14.9-16.1 28.4-33.8 40.1-52.8-11.6.2-25.9.5-34.8 7.4zM170 169.1c-.5 18.3 4.5 40.3 10.7 57.8 15.4-33 41.5-50.3 74.8-47.6-8.6-11.6-18.8-24.5-27.4-33.4-24.6-2-45.5 1.2-58.1 23.2zM105.7 147c-11.18 10.3-21.2 21.1-30.11 32.2 3.78.4 7.55 1.5 11.2 3.2 5.57-10.9 11.85-23.1 18.91-35.4zm46.3 28.7c-28 .5-38.8 11.2-53.36 24.2-4.87 20.5-6.6 40.8-5.13 60.5 17.69-22.5 44.29-35.3 70.19-27.3-6.1-17-11.1-37.6-11.7-57.4zm66.6 30.1c-14.6 10.3-24.4 29.2-27.5 50.8l-1.4 9.4c31.7-16.1 61.5-37.2 87.9-62.9-20.4-8-41.7-9.3-59 2.7zm-159.71-3.6c-10.67 16.4-19.12 33.3-25.53 50.3 17.8-4.6 33.58 5.5 42.99 17.6-2.72-23.2-1.33-47.1 4.01-70.9-7.6-4.3-15.53-1.3-21.47 3zm296.71-3.3c-8.8 11.7-18.2 23.1-28.1 34 7 17.3 6.1 37.5-1.5 52.8-9.4 18.9-25 33.7-36.9 60.8-5 11.9-11.3 62.5 3.6 63.3 47.2-27.1 100.3-90.1 103-142.4-6.6-28.1-22.3-48.5-40.1-68.5zM129 252.8c-14.3 7.1-27.7 22.9-34.72 45.7 29.92-5.4 59.92-15.2 88.62-29.1-16.5-17.2-33.7-26.7-53.9-16.6zm-87.41 16.1c-17.44 4.2-19.14 18.7-21.5 33.8 17.13 1.3 34.63.9 52.24-1-3.9-14.8-15.21-32.7-30.74-32.8zM144 345.5c-9.6 2.8-19 5.3-28.2 7.4-8 14.4-20.49 34.1-22.38 50.8.74 17 5.02 31.9 10.58 46.4 46.3-32.7 51.8-65.4 40-104.6z"/></svg>',
    jelly: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M129.4 18c7.4 8.62 16.4 16.58 26.4 24.01 13.5 10.05 28.8 19.1 44.5 27.03 3.9-4.94 8.3-9.51 13-13.65-16.7-8.16-33-17.56-46.8-27.81-4.2-3.12-8.1-6.33-11.8-9.58zm273.7 9.98c-21 6.85-33.9 18.97-49 32.28 4.3 4.25 8.2 8.88 11.6 13.82 14.6-12.72 22.4-23.95 43.2-29.07 20.8-5.12 57.9-5.49 85.1-2.69V24.24c-31.8-4.27-69.9-3.11-90.9 3.74zm-122 19.91c-47.3 0-85.4 38.34-85.4 85.91 0 47.6 38.1 86 85.4 86 4.9 0 9.7-.4 14.3-1.2-1.5-27.7-11.8-55.9-32.5-82 3.3-5.4 6.4-11 9.4-16.6 3.6 6 9.3 9.6 15.4 9.6 10.6 0 19.1-10.3 19.1-23.1 0-12.42-8.1-22.6-18.4-23.03 4.2-11.79 7.2-23.32 8.7-34.07-5.2-.99-10.5-1.51-16-1.51zm18.2 1.95c15.4 25.92 35.4 61.16 35.6 87.76.2 27.3-19.9 56.6-35.8 80.3 38.6-8.3 67.5-42.7 67.5-84.1 0-41.28-28.8-75.6-67.3-83.96zm-153.6 32.8c-38.9.65-84.13 27.26-121.15 52.96-2.22 1.5-4.4 3.1-6.55 4.6v22.2c5.33-4 10.94-8 16.81-12.1 35.95-24.9 80.89-49.2 111.09-49.7 7.7-.1 21.3 5.6 33.7 12.7 1.3-6.2 3.1-12.2 5.4-17.93-12.4-7.09-26-12.95-39.3-12.73zM494 124c-12 16.9-26.2 31.3-40.1 35.2-25.3 7.3-48.9 8.9-72.8 1.3-1.4 5.6-3.4 11-5.7 16.2 27.8 8.9 55.5 7.9 83.5-.1 13.7-3.9 25.2-12.7 35.1-23.5zm-310.7 43.9c-7.6 3.4-16.2 6.4-25.2 9.2-31.4 9.5-68.73 16-93.95 38.8-13.13 11.9-17.8 29.7-20.67 48-2.88 18.4-3.79 37.9-6.63 54.2-3.93 13.7-6.99 30.1-18.85 36.2v19c5.15-1.3 9.75-3.5 13.81-6.4 14.29-10.4 19.64-27.8 22.78-45.7 3.13-18 4.02-37.6 6.67-54.5 2.65-16.9 7.22-30.4 14.97-37.4 19.59-17.8 54.37-25 87.07-35 9.5-2.9 18.7-6 27.4-10-2.9-5.2-5.4-10.7-7.4-16.4zm179.5 29.7c-3.7 4.8-7.9 9.3-12.4 13.4 7.5 4.9 15.6 10.3 23.7 16.2 33.8 24.5 68.4 57.7 74.5 84.6 1.6 6.9-.1 13.8-4.3 21.8-4.3 8.1-11 16.8-18 25.8-6.9 8.9-14.1 18.2-19 28.4-4.8 10.3-7.2 22.3-2.9 34.1v.1c4.6 12.6 14.8 22.2 26.7 30.1 11.8 7.9 25.7 14.3 39 19.3 8.4 3.2 16.6 5.9 23.9 8v-18.8c-5.5-1.7-11.5-3.7-17.5-6-12.5-4.8-25.3-10.7-35.4-17.5-10.1-6.7-17.2-14.3-19.7-21.2v-.1c-2.4-6.5-1.4-12.6 2.2-20.3 3.6-7.7 10-16.2 16.9-25.1 6.9-8.9 14.3-18.2 19.7-28.4 5.4-10.2 8.8-21.9 6-34.2-8.4-36.9-46.4-69.7-81.6-95.2-7.5-5.4-14.8-10.4-21.8-15zM215 213.7c-29 22.9-44.6 47.9-50.6 73.8-6.8 29.4-1.2 58.9 9 86.8-38.7 18.4-76.93 31.1-102.75 55.2-10.36 10.1-11.68 25-9.54 39.4 1.22 8.2 3.58 16.7 6.56 25.1h19.21c-3.78-9.7-6.72-19.3-7.96-27.7-1.73-11.7-.1-19.6 4.27-23.8 30.41-22.2 67.51-39.6 96.81-51.4 12.6 31.9 31.9 61.9 44.2 90.9 1.8 4.2 3.3 8.2 4.5 12h18.9c-1.7-6.2-4-12.5-6.7-18.9-13.9-33.5-32.3-63.1-44.7-91.9 31.4-15.9 61.3-35.4 78.2-65 12.3-21.5 13.7-52.6 12.9-80.6-6.1.3-12.5.2-18.1-.5.8 27.1-1.8 57.1-10.4 72.1-13.9 24.1-39.9 42-69.2 57.1-8.9-25.3-13.2-50.6-7.7-74.7 5.3-22.8 19.3-45.5 48.5-67.2-5.5-3.1-10.6-6.7-15.4-10.7zm118.5 9.8c-5.3 3.1-10.9 5.8-16.8 7.9 1.9 2.4 3.9 4.9 5.8 7.5 13.5 18 25.3 40.7 24.3 53.3-.4 6.3-3.6 11.7-9.2 17.6-5.6 5.8-13.6 11.6-22 17.6-8.3 6-17 12.2-24 20-7 7.7-12.5 17.5-12.5 29.2.1 11.8 5.3 21.8 12.1 29.8 6.9 8 15.5 14.4 23.9 20.6 16.7 12.4 31.8 23.8 34.9 37.3 1.6 7 .6 18-1.9 29.7h18.8c2.3-11.6 3.1-23.2.7-33.7-5.2-22.6-25.4-35.6-41.8-47.7-8.3-6.1-15.8-12-20.9-18-5.1-5.9-7.8-11.3-7.8-18 0-6.3 2.6-11.4 7.8-17.1 5.2-5.8 13-11.5 21.3-17.5 8.2-5.9 17-12.1 24.3-19.7 7.4-7.6 13.4-17.1 14.3-28.7 1.7-22.9-13.5-46.3-27.8-65.5-1.2-1.6-2.4-3.1-3.5-4.6z"/></svg>',
    ghostjelly: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M258.25 19.594c-76.095.492-152.275 42.48-171.844 139.812-2.706 13.46.208 22.172 7.406 30.063 6.18 6.774 16.286 12.65 29.313 17.155 8.87-6.015 17.417-19.395 20.47-34.156 1.136 15.568 7.102 33.066 17.28 42.53 12.807 1.726 26.597 2.752 40.78 3.188C205.5 123.968 313.99 114.71 323.22 208.5c11.655-2.437 22.868-5.327 33.28-8.656 11.107-15.656 7.692-26.07 5.03-41 8.16 11.035 11.332 22.095 28.314 27.25 9.952-5.37 18.034-11.312 23.687-17.5 8.163-8.936 11.494-17.695 9.97-28.47-10.676-75.457-84.34-119.695-161.625-120.53-1.208-.013-2.417-.008-3.625 0zm-29.22 23.093c24.367 0 44.126 19.73 44.126 44.094 0 24.367-19.76 44.126-44.125 44.126-2.338 0-4.633-.18-6.874-.53-3.684 14.55-16.865 25.343-32.562 25.343-18.552 0-33.594-15.044-33.594-33.595 0-16.984 12.604-31.03 28.97-33.28-.032-.682-.032-1.375-.032-2.064 0-24.365 19.727-44.093 44.093-44.093zm95.345 55.97c10.8 0 19.563 8.764 19.563 19.562 0 10.797-8.764 19.53-19.563 19.53-10.8 0-19.53-8.733-19.53-19.53 0-10.8 8.73-19.564 19.53-19.564zm77.156 102.312c-5.32 3-11.025 5.787-17.03 8.374 12.71 15.545 19.88 34.71 22.75 54.25 4.855 33.055-4.353 66.41-16.813 78.97-24.31 24.5-30.547 57.464-23.125 88.248 5.573 23.115 18.495 45.298 36.938 63.407h29.03c-24.623-17.53-41.752-42.65-47.81-67.783-6.2-25.704-1.406-50.908 18.25-70.718 19.685-19.842 27.573-57.107 22.03-94.845-3.062-20.85-10.79-42.05-24.22-59.906zm-41.06 17.25c-5.997 1.886-12.2 3.595-18.533 5.186 8.91 16.314 14.04 30.545 15.625 43.063 2.682 21.173-3.548 38.124-20.187 56.592-23.118 25.66-24.01 54.512-27.563 82.625-3.5 27.702-9.055 55.82-38.812 88.532h24.344c23.8-31.292 29.794-60.816 33-86.19 3.687-29.18 4.24-51.718 22.906-72.436 19.127-21.23 28.188-45.065 24.844-71.47-1.838-14.506-7.098-29.6-15.625-45.905zm-39.75 9.905c-21.83 4.216-44.707 6.853-67.033 8.03-16.476.87-33.335 1.24-49.875.845-14.306 14.035-26.07 29.54-33.78 45.813-12.875 27.174-13.776 57.767 5.562 82.812.295.382.57.788.844 1.188-10.236 6.08-21.41 11.5-33.25 16.75-23.037 10.21-48.35 19.324-72.813 31.125 6.505-27.637 17.068-49.704 29.188-62.063 16.996-17.333 35.44-32.76 46-57.844 6.838-16.245 9.966-35.98 7.75-61.905-6.59-1.016-12.964-2.276-19.094-3.72 2.97 26.23.066 44.26-5.876 58.376-8.568 20.355-24.4 33.955-42.125 52.033-18.482 18.845-31.744 49.66-37.814 86.75-9.37 5.463-18.45 11.502-27.062 18.406v24.936c7.454-7.247 15.6-13.632 24.25-19.406-1.067 14.096-1.178 28.833-.22 43.97h18.75c-1.257-19.685-.448-38.66 1.94-56.158 26.77-14.288 56.505-24.9 84.717-37.406 10.524-4.664 20.864-9.69 30.72-15.375-.125 10.524-4.077 23.175-12.344 37.19-14.266 24.18-40.91 50.666-77.344 71.75h34.344c26.386-19.128 46.457-40.83 59.094-62.25 11.775-19.96 17.327-40.537 13.906-58.095 21.25-15.403 38.72-35.33 48.28-63.47 9.112 1.75 18.513.996 25.314-2.124.256-.116.5-.252.75-.374-7.986 68.863-42.73 137.217-112.313 186.313h30.72c69.553-58.027 100.686-136.855 102.03-213.033 18.65-7.55 31.337-26.797 26.782-53.062zM211.75 255.72c1.172 3.966 3.024 7.484 5.375 10.718l2.938 4.03-1.72 4.688c-3.335 9.118-1.49 15.308 3.5 21.375 2.123 2.58 4.95 4.976 8.25 7.064-7.543 23.296-20.897 39.753-38.124 52.844-.512-.75-1.034-1.492-1.595-2.22-14.877-19.267-14.336-40.467-3.47-63.406 5.618-11.855 14.223-23.8 24.845-35.093z"/></svg>',
    squid: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M231.64 60.34c-12.222 25.912-25.13 60.62-35.005 94.2-9.876 33.577-16.674 66.33-17.137 87.16-.366 5.434-.428 16.186 3.441 19.769.354.044 2.042-.023 5.036-1.52C206.12 250.876 231 247 256 247c25 0 49.879 3.876 68.025 12.95 2.994 1.496 4.682 1.563 5.036 1.519 3.16-4.29 3.503-15.532 3.441-19.77-.463-20.83-7.26-53.582-17.137-87.16-9.876-33.578-22.783-68.287-35.006-94.2-3.156-7.181-14.372-37.082-24.359-36.929-11.033.17-20.534 28.866-24.36 36.93zm-19.35-1.01c-22.495 17.595-50.172 42.38-59.099 65.879 3.844 14.31 13.763 23.683 23.69 32.91 10.069-33.526 22.243-69.391 35.408-98.789zm87.458.084c14.486 34.704 26.414 66.864 35.371 98.705 8.94-9.37 22.031-19.506 23.69-32.91-14.587-30.414-35.718-47.832-59.061-65.795zM59.141 132.908c-1.58 16.937 1.915 40.013 22.1 65.059 7.353-2.053 13.734-5.085 18.849-8.805 4.686 7.938 11.747 16.622 13.142 26.002 2.483 20.992-16.236 50.36-32.93 78.406-8.346 14.023-16 27.735-18.952 41.672-2.952 13.937.299 29.29 12.925 39.701 10.218 8.425 23.768 7.778 35.793 3.82 12.025-3.956 23.95-11.202 34.889-19.029 7.06-5.05 13.69-10.38 19.453-15.293 2.153.612 4.427 1.26 6.518 1.852-16.292 19.786-28.73 40.123-41.442 56.566-15.118 19.557-29.787 33.155-51.869 37.018-14.315 2.504-38.035-6.199-59.617-17.904v20.634c20.471 10.629 42.631 18.514 62.719 15 27.966-4.891 46.849-22.837 63.008-43.74 15.094-19.525 28.567-42.016 46.302-62.271 1.846.498 3.654.98 5.422 1.445-1.64 8.025-3.884 18.264-6.758 29.475-6.4 24.973-16.2 54.243-26.617 68.955C152.87 464.473 134.68 480.039 115.7 494h29.633c12.473-10.292 23.685-21.183 31.436-32.129 13.547-19.132 22.75-49.092 29.36-74.887 2.87-11.197 5.128-21.447 6.808-29.619 4.463 1.019 8.713 1.911 12.763 2.655-1.643 24.417-5.836 78.135-12.521 106.425-1.844 7.804-4.818 17.395-8.285 27.555h19.058c2.725-8.389 5.086-16.396 6.744-23.414 7.277-30.79 11.324-83.063 12.938-108.104 4.323.371 8.553.564 12.777.551 1.95 43.763 2.743 87.742 5.139 130.967h18.027c-2.096-43.95-3.693-88.095-5.195-132.139 3.673-.452 7.44-1.024 11.38-1.738.38 5.529.842 11.73 1.497 18.799 1.818 19.612 4.637 42.788 9.638 59.08 5.076 16.534 13.858 36.316 23.649 55.998h20.203c-11.208-21.998-21.476-44.444-26.644-61.281-4.1-13.357-7.15-36.333-8.922-55.46a765.6 765.6 0 0 1-1.637-20.935 575.888 575.888 0 0 0 10.267-2.572c3.057 9.82 8.226 25.34 15.202 42.2 11.633 28.113 27.316 59.935 49.884 75.462 22.168 15.252 56.768 18.44 86.559 19.238 10.42.28 20.164.147 28.543-.132v-18.006c-8.18.281-17.8.42-28.06.144-28.52-.764-61.584-5.576-76.838-16.072-15.656-10.771-32.309-40.577-43.456-67.516-6.583-15.911-11.488-30.572-14.445-40.023 1.963-.545 4.33-1.225 6.36-1.793 4.641 9.226 11.72 22.387 20.34 35.209 7.687 11.437 16.456 22.577 26.468 30.44 10.012 7.861 23.045 12.843 35.332 7.3 6.99-3.153 12.479-8.084 15.666-14.094 3.187-6.01 4.078-12.672 3.756-19.267-.644-13.19-5.758-26.93-11.342-41.164-5.584-14.234-11.796-28.855-15.426-42.14-3.63-13.287-4.442-24.843-1.15-33.306 9.78-15.892 23.432-29.033 36.545-38.726 5.337 4.231 12.244 7.662 20.318 9.916 20.185-25.045 23.679-48.122 22.1-65.059-24.536 7.73-42.168 26.434-54.592 41.766-16.116 12.277-34.131 27.545-41.146 45.576-5.508 14.157-3.544 29.547.562 44.576 4.106 15.03 10.589 30.097 16.031 43.97 5.443 13.875 9.69 26.662 10.12 35.468.214 4.402-.43 7.604-1.678 9.957-6.948 10.457-17.25 6.263-23.979 1.07-7.397-5.808-15.532-15.74-22.646-26.324-14.228-21.168-24.639-44.565-24.639-44.565l-.273.122-8.707-17.413C333.255 319.258 323.253 325 312 325c-18.119 0-33-14.881-33-33 0-9.453 4.055-18.02 10.502-24.057C279.092 266.037 267.532 265 256 265c-9.084 0-18.178.652-26.72 1.857C236.43 272.928 241 281.965 241 292c0 18.119-14.881 33-33 33-14.421 0-26.782-9.43-31.23-22.414-8.236 18.35-29.464 33.224-42.288 42.51-10.107 7.231-20.993 13.59-30.04 16.568-9.049 2.977-14.835 2.594-18.717-.607-7.893-6.508-8.85-12.247-6.766-22.084 2.083-9.837 8.706-22.58 16.812-36.198 16.213-27.236 39.1-57.896 35.336-89.724-1.284-10.863-7.458-20.852-12.984-29.346-13.686-20.938-36.79-44.905-58.982-50.797zM208 277c-8.39 0-15 6.61-15 15s6.61 15 15 15 15-6.61 15-15-6.61-15-15-15zm104 0c-8.39 0-15 6.61-15 15s6.61 15 15 15 15-6.61 15-15-6.61-15-15-15z"/></svg>',
    angler: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M442.906 52.156c-.806.02-1.617.076-2.437.188-13.124 1.79-22.993 13.47-30.47 32.875-5.993 15.552-10.81 37.088-13.938 66.5-32.023-22.095-63.766-29.543-95.28-25.845l-26.97-60.063-24.968 71.282L198.5 107.28l-.813 63.064-46.562 1.75 12.53 30.562c-17.504 16.246-34.963 34.403-52.405 53.844l-92.813-45.375 44.876 75.906-36.47 39.095 36.282 2.78-40.47 59.876 108.064-64.905 87.56 42.53-49.75 17.376 35.564 13.814-32.563 22.22 52.157.967-4.593 46.845 59.312-72.03L365 437.654 496.063 270.47c-3.87-6.63-7.735-12.974-11.594-19.095l-119.376 150.97-4.72 5.967-6.78-3.406-44.344-22.22 8.375-16.717 37.53 18.81L473.69 234.907c-20.158-29.63-40.187-52.59-60.094-69.656 2.96-34.52 8.11-58.353 13.875-73.313 6.36-16.51 12.884-20.706 15.5-21.062 1.306-.178 2.63.047 4.75 1.53 2.118 1.485 4.693 4.293 7 8.19 4.582 7.743 8.005 19.562 8.217 31.686-7.95 3.715-13.437 11.804-13.437 21.157 0 12.878 10.436 23.313 23.313 23.313 12.876 0 23.312-10.435 23.312-23.313 0-9.752-6.002-18.114-14.5-21.593-.284-15.23-4.225-29.62-10.813-40.75-3.322-5.615-7.346-10.478-12.375-14-3.77-2.642-8.322-4.49-13.125-4.875-.8-.065-1.6-.083-2.406-.064zm-52.344 158.156c3.147-.125 6.36.236 9.563 1.094 3.054.82 5.872 2.054 8.438 3.625-.14 0-.268-.03-.407-.03-9.922 0-17.97 6.636-17.97 14.813.002 8.176 8.048 14.812 17.97 14.812 6.503 0 12.16-2.86 15.313-7.125.645 4.24.462 8.684-.72 13.094-4.575 17.074-22.11 27.2-39.188 22.625-17.074-4.576-27.23-22.115-22.656-39.19 3.717-13.872 16.022-23.176 29.656-23.718zm-95.375 11.157l17.907 5.31-12.75 43.064 47.437 38.844-11.842 14.468-52.25-42.78-4.782-3.938 1.75-5.938 14.53-49.03zm-44.937 25.686l17.938 5.313-8.875 29.936 33.437 27.375-11.844 14.47-38.25-31.313-4.812-3.937 1.78-5.97 10.626-35.874z"/></svg>',
    eel: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M290.4 27.83C219 81.44 130.3 113.9 52.29 159.4c-5.97 3.5-7.78 6.9-8.57 12.3s.37 13.1 2.91 21.6c1.4 4.6 3.19 9.5 5.1 14.5 6.06-11.5 15.22-22.5 26.17-32.9 23.1-22.1 55.4-42.7 89.2-61.2 67.8-36.97 142.8-65.34 165.3-74.39-15.1-2.99-29.9-6.48-42-11.48zm94.1 18.23c-14.6 0-28.6 3.2-44.9 9.78-23 9.25-97.4 37.37-163.9 73.66-33.2 18.1-64.3 38.2-85.37 58.4-21.14 20.2-31.24 39.2-27.8 55.8 4.07 19.6 23.14 34.1 52.97 44.7 30 10.6 69.4 16.6 108.4 20.3 39.1 3.6 77.9 5 107.6 6.9 14.9 1 27.5 2.1 37.1 3.8 4.8.9 8.9 1.9 12.7 3.4 3.6 1.5 8 3.8 9.6 9.7 3.2 11.7-1.4 23.6-9.6 32.6-8.4 9.1-20.3 16.7-34.7 23.9-28.7 14.5-68 26.9-108.1 38-40.3 11-81.4 20.5-113.3 28.6-15.9 4.1-29.51 7.7-39.36 11-3.97 1.3-6.78 2.4-9.33 3.5 7.74 2.1 21.67 3.6 39.19 3.8 36.3.5 88.4-3.8 141.6-13.5 53.1-9.7 107.2-24.8 148-45.1 40.7-20.3 66.5-45.1 68.2-73.1 1.9-27.4-12.1-44.3-37.1-57.9-25-13.5-60.9-21.7-97.1-26.9-36.4-5.2-73.4-7.6-101.8-10.8-14.4-1.7-26.4-3.4-35.6-6.1-4.8-1.4-8.8-2.9-12.4-5.5-3.5-2.5-7.1-6.9-7.5-12.4-.4-8 4-14.7 9.4-20.2 5.3-5.6 12.3-10.5 20.6-15.3 16.5-9.5 38-18.3 59.4-26.1 42.7-15.5 85.5-26.4 85.5-26.4l1.5-.4 1.4.1c29.1 2.1 64.3-3.8 89.7-15.7 12.8-5.9 22.9-13.3 29-21.23 3.9-5.05 6-10.16 6.6-15.76-36.8 12.56-48.6 18.26-78.3 19.49l-.9-18.03c24.9-.98 34.1-4.88 62-14.57-26.1-10.97-46.5-18.01-64.3-20.85-5.6-.91-11-1.43-16.2-1.56h-2.9zm-11 17.11a16 16 0 0 1 16 16 16 16 0 0 1-16 16 16 16 0 0 1-16-16 16 16 0 0 1 16-16zM214.7 206.6c-4.3 2.9-8.1 5.8-10.6 8.3-2.6 2.7-3.4 4.5-3.6 5.7 1 .6 3.1 1.6 6.4 2.6 7.2 2.1 18.7 3.9 32.6 5.5 27.6 3.1 64.9 5.6 102.3 10.9 37.2 5.4 74.6 13.4 103.1 28.9 16.5 8.9 30 20.8 38.4 35.9.8-10.4.1-23.4-3.7-41.2C406 230 298.9 224 214.7 206.6zm157.8 140c-86.6 25.6-158.5 61.1-270.6 74.1-44.78 5.3-56.15 28-75.05 50.3 2.59 3.2 6.97 6.1 13.79 8.4 6.07 2.2 13.65 3.7 22.06 4.8-2.15-1.2-4.12-2.7-5.9-4.8-1.89-2.3-3.31-5.8-3.18-9.2.13-3.4 1.55-6.3 3.23-8.6 2.95-3.9 6.03-5.2 9.79-7 3.77-1.7 8.28-3.4 13.61-5.2 10.65-3.4 24.55-7.2 40.55-11.2 32.2-8.2 73.2-17.7 112.9-28.6 39.7-10.9 78.2-23.3 104.9-36.7 13.3-6.6 23.5-13.6 29.3-19.9 2.2-2.4 3.7-4.5 4.6-6.4z"/></svg>',
    octopus: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M150.25 19.97c-114.48-.574-139.972 184.95 20.563 212.124-29.5.534-55.382 8.11-91.75 25.97C-19.2 306.313.665 462.966 100.874 446c34.48-5.838 51.21-50.325.875-65.375 16.515 29.61-27.968 47.1-41.906 1.938-11.262-36.49 21.145-74.914 52.468-85 30.5-9.82 55.244-10.86 82.47-5.844-36.585 34.247-56.547 80.465-42.376 123.624 44.522 135.595 192.146 82.52 162.844-6.72-10.346-31.506-41.408-46.505-68-10.155 35.164-8.854 50.45 38.75 18.188 49.342-26.355 8.655-60.212-13.527-66.032-41.343-7.82-37.39 19.77-77.195 54.78-95.25 22.176 35.37 38.812 48.68 83.22 72.186 85.843 45.436 212.957-36.54 143.906-110.53-22.626-24.244-54.574-30.02-67.5 13.124 30.188-20.09 60.748 26.8 33.875 47.563-21.95 16.96-61.503 19.135-86.437 5.5-30.797-16.842-53.79-37.798-70.188-66.532 57.07 13.69 119.584-1.065 143-45.342 45.72-86.45-7.046-152.467-59.125-153.375-20.378-.356-40.654 9.237-54.875 31.5-17.85 27.946-9.815 61.533 35.157 59.124-29.11-21.628-1.9-63.623 26.717-45.343 23.378 14.932 22.494 51.88 9.75 77.28-15.165 30.23-60.573 50.738-95.062 24.657-3.008-5.71-5.563-11.683-7.78-17.843 8.99-6.49 14.874-17.028 14.874-28.875 0-17.772-13.252-32.64-30.345-35.218-9.763-47.134-23.34-92.648-84.844-112.594-13.64-4.424-26.437-6.472-38.28-6.53zm117.844 137.405c9.463 0 16.937 7.474 16.937 16.938 0 9.463-7.473 16.937-16.936 16.937-9.463 0-16.906-7.474-16.906-16.938 0-9.463 7.443-16.937 16.906-16.937zm-65.406 10.5c9.463 0 16.937 7.474 16.937 16.938 0 9.463-7.474 16.937-16.938 16.937-9.463 0-16.937-7.474-16.937-16.938 0-9.463 7.474-16.937 16.938-16.937z"/></svg>',
    flatfish: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M288.9 92.42c-5.3 0-10.7.33-16 .88-29.8 3.12-65 23.7-90 51.1-19.5 21.5-32.3 46.6-33.6 69.8l7.6 3.3c6.4-8.9 19.7-26.3 37.6-44.1 25.2-25.1 59.2-51.3 96.5-51 37.6.4 80.9 18 119.9 43.2 18.8 12.2 36.5 26.1 52 40.9-34.4-73.1-106-114.46-174-114.08zm1.9 47.98c-28.3-.3-59.8 22.1-83.6 45.8-23.8 23.6-39.7 47.4-39.7 47.4l-4.2 6.2-31.4-13.4c-7.9 9.9-11.1 24.3-10.7 38.7.4 12.7 4 25.1 7.8 32.5l27.9-12 4.1 6.1c37 54.4 101.5 83.4 157.7 85.5 56.4-7 128.7-26.7 169.3-84l-36-2.5 31.9-31.1c-9.8-15.4-23.8-31.4-40.3-46.3.3 1.1.4 2.3.4 3.5 0 8.8-7.2 16-16 16s-16-7.2-16-16 7.2-16 16-16h.9c-8.8-7.1-18.1-13.9-27.8-20.1-37-23.9-78.3-40-110.3-40.3zm87.7 50.8l15.8 8.6c-26.6 49.1-22.2 96.1 9.4 128.6l-13 12.6c-37.2-38.3-41.6-95.5-12.2-149.8zm-335.64 7c0 21.3-1.94 41.4-18.88 63.2 7.88 6.8 13.34 14.6 16.55 23.6 3.57 10.1 4.67 21.2 5.22 34.2 9.11 1.1 23.71-.3 38.01-4.2 10.03-2.8 19.94-6.7 28.04-10.7-5.3-10.6-8.2-24.2-8.6-38.7-.5-16.2 2.7-33.8 12.5-47.7-8.7-4.9-18.59-9.2-28.74-12.3-15.18-3.8-29.54-7.4-44.1-7.4zM428 248.8c8.8 0 16 7.2 16 16s-7.2 16-16 16-16-7.2-16-16 7.2-16 16-16zm-276.7 60.1c1.5 6.1 4.4 12.7 8.6 19.8 8.1 13.7 21 28.3 36.4 41.6 30.8 26.5 71.9 47.4 103.2 49.2 22.2 1.3 47-11.3 69-28.9 2.4-1.9 4.8-3.9 7.1-5.9-19.5 3-39 10.4-56.8 10.5-59.5-1.9-126.1-30.9-167.5-86.3zm270.1 59.6c-7.1 3.2-14.3 6.1-21.5 8.6 1.9 9.8 1.3 19.3.2 28.2 7.5-3.1 14.4-7.5 20.6-14.4 2.5-6.8 2.1-14.2.7-22.4z"/></svg>',
    shrimp: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M376.4 19.14c-24.4-.17-55.5 6.54-89 13.02-33.4 6.48-68.9 12.8-100.2 12.56-31.2-.24-57.4-6.91-74.6-24.83L99.67 32.35C128 59.39 166 63.49 200.2 62.49c-8.4 1.48-17.2 2.59-26.1 3.21-36.7 2.54-75.23-2.61-92.58-13.15l-9.34 15.38C96.57 82.72 136.4 86.36 175.3 83.65c38.6-2.68 75.7-11.02 94.7-29.9 7.1-1.28 14.1-2.59 20.9-3.92 33.6-6.51 64.5-12.84 85.3-12.69 10.5.1 18 1.91 21.9 4.57 2.3 1.53 3.9 3.15 4.8 5.78h18.3c-1.7-8.79-6.3-16.19-13-20.74-8.8-5.86-19.6-7.52-31.8-7.61zm51.7 46.1c-44.9-.24-134 8.46-209.4 29.2 1.1-.11 2.2-.17 3.3-.17 18.1 0 33 14.93 33 33.03s-14.9 33-33 33-33-14.9-33-33c0-13 7.7-24.3 18.7-29.71-27.9 8.31-53.4 18.31-73.4 30.21 51.7 27.3 77.4 63 99.9 97.3 73.4-20.4 119.8-42.8 174.9-95.9-24.1 5.9-35.3 6.5-56.2 5.7 28.1-10.5 97-43.23 118.7-55.9-29.4 2.28-74.5 12.38-100.9 18.44 14.9-13.43 51.3-28.42 64.4-32.08-2.2-.1-4.5-.1-7-.12zM222 112.3c-8.4 0-15 6.6-15 15s6.6 15 15 15 15-6.6 15-15-6.6-15-15-15zm-120.5 20.2c-17.58 26.8-31.42 52.3-41.44 76.2 25.1 34.2 57.14 63.2 115.54 80.3 10-17.5 24.4-35.6 43-54.6-25.3-38.9-51.8-75.5-117.1-101.9zm-48.93 96c-12.03 35.4-15.18 67.4-9.37 96.1 32.35 23.5 59.1 38.1 115.5 25.9-1-14.5 1.9-29.6 8.7-45.3-54.9-16.7-89.29-44.9-114.83-76.7zM231 247.2c-4.5 4.6-8.7 9.1-12.6 13.6 31.6 17.7 54.7 38.7 77.8 70.8l14.6-10.6c-23.4-32.4-48-55.2-79.8-73.8zm-28.3 32.9c-3.8 5.2-7.2 10.3-10.1 15.3 8.6 3.6 21.7 10.7 33.8 19 15 10.4 28.9 23.4 33.6 32.6l16-8.4c-7.7-14.6-23.2-27.7-39.3-38.9-11.9-8.3-23.8-15.1-34-19.6zm-20.1 35.5c-2.5 6.2-4.1 12.2-5.1 17.9 4.7 1 12.9 4 20.8 9.1 10.7 7.1 21.5 17.3 27 26.1l15.2-9.6c-7.6-12-19.7-23.2-32.3-31.5-8.6-5.6-17-10.4-25.6-12zM52 352.1c15.4 34.5 46.57 64.6 95.2 89.5 11.6-1 20.9-2.1 28.7-5.9 6.9-3.4 13.3-9 19.9-20.9-16.9-13.7-28.4-29.2-33.8-46.7-49.2 10.4-81.56.9-110-16zm370.1 72.6c-10.4-.1-43.1 4.2-75.8 11-23.5 5-47.6 11.5-64.9 18 11.7-3.1 25.8-4.3 41.3-4.7 6.1-.2 12.5-.2 18.9-.1 19.2.4 39.2 2.2 57 4.8 12.3 1.9 23.4 3.9 32.9 6.5 6.9-8.3 12.4-18.2 12.9-24.1.5-10.9-16.7-11.3-22.3-11.4zm-211.7.7c-9.7 14.2-19.1 24.7-34.1 29.5 21.2 8.8 44.9 16.8 71.4 24 8.3-7.3 16-17.2 14.3-27.7-19.8-7.8-37.1-16.3-51.6-25.8zm63.3 50.9l-9.2 8.3c13.3 4 34.8 9 59.2 8.2 36.3-1.3 84.3 2.2 114.8-10.5-48.8-12.3-126.4-27.6-164.8-6z"/></svg>',
    siphon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M292.97 13.594c-2.632.016-5.295.076-8 .187-5.774.24-12.015 1.07-18.126 1.75-169.278 18.935-231.652 152.474-88.75 258.72 87.533 65.08 84.216 129.8-87.594 210.25h125.563c27.99-26.536 97.72-16.83 117.968-1.75 82.612-58.804 67.125-198.108-39.124-245.28-134.93-59.91-118.62-158.366-23.97-176.376 53.675-10.214 97.9 17.11 106.314 50.812 12.404 49.682-36.528 108.388-114.47 38.53 75.468 131.223 168.275 38.942 161.19-44.374-4.14-48.648-49.446-92.985-131-92.468zM218 201.624c3.67.1 6.518 1.456 7.125 3.72.882 3.293-3.288 7.292-9.313 8.906-6.024 1.614-11.648.23-12.53-3.063-.883-3.293 3.287-7.26 9.312-8.875 1.882-.504 3.737-.732 5.406-.687zm23.344 21.47c6.026-.21 10.822 1.795 11.78 5.375 1.28 4.772-4.767 10.534-13.5 12.874-8.73 2.34-16.845.367-18.124-4.406-1.28-4.774 4.768-10.536 13.5-12.875 2.183-.585 4.335-.9 6.344-.97zm40.5 23c8.61.098 15.31 3.21 16.72 8.47 2.002 7.476-7.448 16.49-21.127 20.155-13.678 3.664-26.402.57-28.406-6.908-2.002-7.477 7.48-16.49 21.157-20.156 3.42-.916 6.76-1.422 9.907-1.53.59-.02 1.176-.04 1.75-.032zm41.22 35.875c11.767.13 20.948 4.345 22.873 11.53 2.74 10.22-10.21 22.584-28.906 27.594-18.693 5.01-36.073.78-38.81-9.438-2.74-10.22 10.21-22.584 28.905-27.594 4.674-1.252 9.262-1.913 13.563-2.062.806-.028 1.59-.04 2.375-.03zm13.998 51.092c19.08.054 34.165 7.447 35.688 18.5 1.806 13.1-16.16 26.385-40.125 29.688-23.966 3.303-44.85-4.65-46.656-17.75-1.807-13.1 16.158-26.385 40.124-29.688 3.744-.516 7.435-.76 10.97-.75zm-15.937 64.313c23.456-.2 42.226 8.895 43.844 22.313 1.847 15.333-19.42 30.493-47.47 33.875-28.05 3.38-52.277-6.292-54.125-21.625-1.848-15.334 19.386-30.525 47.438-33.907 3.506-.42 6.96-.626 10.312-.655z"/></svg>',
    iceberg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M304.28 29.19l-12.523 80.56 8.06 55.25h165.347l-8.61-97.642-35.503 19.42 5.786 51.58L411.94 83.1l-38.042-40.565zM121 43.144v84.408h28.246c-5.08-29.13-12.29-58.546-28.246-84.407zm135.28 58.695l-16 61.808-.243 1.354h53.313l-12.674-45.357zM61.362 145.55l8.7 21.45h85.648l17.4-21.45zm212.39 36l-6.11 34.19 7.308 39.683-39.31 64.613 16 71.705 32-16 14.656-22.713 3.584-13.707-7.264-53.698 24.447 49.52-3.528 51.95 16.107 36.65L336 489.68l19.69-31.145 4.47-41.22 13.32 54.576 37.813-9.452-6.934-167.79 14.988 99.475 28.93-28.932 23.507-144-.258-2.19h-73.912l1.44 6.71-23.49 101.577 7.693-96.355L372.252 219zm50.807 10.096l23.34 17.877 4.967 17.382-9.436 44.2-5.463-49.662z"/></svg>',
    sailboat: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M126.7 81.85L57.46 159l84.64 63.6c-4.8-46.9-9.8-93.8-15.4-140.75zm160.4 9.2l-30.2 2h-.1l1.4 23.45c12.2-.4 24.8 1.6 37.6 6.1l5.7-.4zm-42.5 2.6l-29.9 1.9-9.6 33.15 6.1-.5c11.3-6 22.9-9.6 34.8-11.1l-1.2-23.45zm60.3 40.05l-45.6 3.1h-.1l4 68.2c26.1-1.3 52.4 2.3 79 10.2zm-58.3 3.6l-43.9 3-14.6 46.9 36.9 22.6c8.4-1.9 16.8-3.3 25.2-4.1l-3.5-68.4zM53.53 173.5L19.99 366.3l131.91 4c-4-42.7-4.2-85.4-8.5-128-30.1-22.4-60.01-45.8-89.87-68.8zm114.77 17l2.1 178.7 88.3 1.1-10.1-128.6zm144.4 33.4l17.9 29.6 82.8 80.7 71-3.8zm-24 9.8l5.7 25.2 52.3 97 70.1 2.6zm-23.4 3.4L278 376.4l53.1-8.2zm232.2 107.1l-131.1 40.9-1.3 15.8L498 358.5zm-144.3 40.3l-16.2.3-3.3 9.1c-100 7.9-190.9 11.1-288.67 9.9l13.02 13.4c6.11 3.7 19.79 4.2 20.93 13H345.8c3.7-13.3 5.3-32.4 7.4-45.7z"/></svg>',
    trawler: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M232.54 67.154l-17.08 5.692L241.513 151h18.976zM71.28 106.707l-14.56 10.586L71 136.928V230h18v-68.322L161.234 261h22.258zM272 117v18h39v16h18v-16h39v-18zm-23 52v126h108.943l-5.111-46H279v-80zm48 0v62h53.834l-6.889-62zM89 279v16h110v-16zm-70.012 34l41.248 110h319.68l114.25-110H140.588C157.022 318.35 169 333.85 169 352c0 22.537-18.463 41-41 41s-41-18.463-41-41c0-18.15 11.978-33.65 28.412-39zM128 329c-12.81 0-23 10.19-23 23s10.19 23 23 23 23-10.19 23-23-10.19-23-23-23zm208 0h80v18h-80zM96 439c-28.777 2.338-51.11 8.201-78.61 16.387l5.22 17.226C45.822 467.213 71.59 457.287 96 457c23.665 0 49.275 16 80 16s56.335-16 80-16 49.275 16 80 16 56.335-16 80-16c27.734 2.18 46.87 7.726 73.39 15.613l5.22-17.226C468.536 448.762 443.471 439.273 416 439c-30.725 0-56.335 16-80 16s-49.275-16-80-16-56.335 16-80 16-49.275-16-80-16z"/></svg>',
    lighthouse: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M136 40.938l-88 44V184h176V84.937l-88-44zM480 48l-240 80v32l240 64V48zM64 96h31.406l.313 64H64V96zm47.406 0h48l.313 64h-48l-.314-64zm64 0H208v64h-32.28l-.314-64zM79.312 201L19.094 487h233.812l-.094-.438.125.094c7.327-10.582 26.22-22.905 46.032-28.22 10.19 18.728 29.766 30.564 53.03 30.564h4.125l2.688-3.125c11.347-13.123 19.005-24.272 35.843-27.906C404.94 477.692 426.263 489 448 489h5.25l2.594-4.563c8.78-15.503 11.158-17.993 28.844-28.75l-9.375-15.375c-16.44 10-24.038 17.37-32.063 30.344-15.508-1.633-29.613-11.073-34.75-25.656l-2.344-6.625-7 .656c-26.106 2.45-39.755 18.452-51.062 31.72-17.555-1.233-29.83-10.616-35.688-25.97l-2.656-6.967-7.375 1.343c-20.77 3.78-40.482 13.32-54.094 25.813L192.688 201H79.313zM87 256h18v48H87v-48zm80 128h18v48h-18v-48z"/></svg>',
    buoy: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M332.53 21.45l-38.774 56.273 14.422 2.027 6.93.975-1.948 13.863-31.687-4.455-1.256 8.912-4.45 31.652-.007.037-.004.037-7.654 54.427-31.03-4.363-1.79 8.14-40.817 185.604c6.63-.623 12.886-1.17 18.79-1.63l3.35-15.24 134.624 18.93-.984 15.587c5.568 2.076 11.38 4.294 17.61 6.732L380.33 200.98l-31.027-4.363 13.367-95.066-31.69-4.456 1.95-13.862 21.353 3.002L332.53 21.45zM174.007 71.224c-15.522 3.527-31.163 14.648-45.994 28.476C113.687 86.316 99.334 76.17 82.475 71.35l-4.95 17.304c15.107 4.32 28.602 14.202 44.112 29.71L128 124.73l6.363-6.367c15.35-15.35 32.643-27.09 43.63-29.588l-3.987-17.55zm142.03 42.213c1.16-.012 2.337.063 3.526.23 12.685 1.784 21.358 13.294 19.575 25.978-1.784 12.685-13.292 21.356-25.977 19.573-12.684-1.785-21.36-13.295-19.576-25.98 1.616-11.495 11.224-19.694 22.45-19.803zm-27.17 53.355c5.884 5.357 13.364 9.068 21.786 10.252 8.424 1.184 16.637-.32 23.77-3.848l-2.943 20.912-45.552-6.405 2.94-20.912zm-17.95 36.978l70.7 9.943-38.762 20.06-31.938-30.002zm-21.457 4.544l36.442 34.23-49.617 25.68 13.174-59.91zm111.384 15.717l-3.82 60.624-40.256-37.812 44.076-22.81zm-61.028 31.583l38.8 36.444-85.886-12.077 47.086-24.367zm-69.423 39.405l124.873 17.558-2.9 46.045-131.882-18.544 9.91-45.058zm21.962 93.798c-23.248-.01-51.884 3.056-95.332 7.653L95.807 494h320.386l-18.384-63.674c-72.987-29.56-100.19-40.694-140.874-41.467-1.505-.03-3.03-.043-4.58-.044z"/></svg>',
    gull: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M377 67.5c-29.1.42-59.1 23.22-68.2 91.7-1.7 12.6-8.4 24.8-18.2 36.5 7.1-3 14.1-4.8 21-4.8 5 0 9.8.9 14.5 2.9 19.1 8.4 30.9 19.7 36.4 32.5s4.3 26.1.7 37.6c-3.6 11.4-9.6 21.4-15.1 28.9-5.4 7.6-9.6 12.1-12.2 14.4-33.6 30.6-94.9 37.4-148.2 38.7-43.3 1.7-86.3-3-129.12-8.2 0 0-31.13 10-41.99 14.5 51.99 15.9 96.11 11 139.61 4.3 52 17.3 165.8 31.6 241.1-37.2 37.6-30.9 36.2-86.1 17.5-152.2l25.9-53C438 91.95 408 67.04 377 67.5zm24.9 33c4.4 0 8 3.6 8 8s-3.6 8-8 8-8-3.6-8-8 3.6-8 8-8zm57.6 14.6L442.7 145c6.2-.1 12.3-.4 16.9-1.1 13.7-3 22-8.5 35.8-8.3-6.7-11.4-19.1-17.8-35.9-20.5zm-148.6 93.6c-4.5.2-9.8 1.7-16.5 5-11.2 5.4-25.3 15.4-42.9 28.3-30.5 22.4-71.6 53.3-129.6 84.3 17.4 1.1 40.4 2.1 65.4 1.6 51.8-1.2 110.5-10.4 136.5-34.1h.1c-.1.1 4.9-5 9.6-11.5 4.7-6.5 9.8-15.1 12.5-23.8 2.8-8.8 3.3-17.3 0-25.1-3.4-7.9-10.8-16-27.1-23-1.6-.8-3.3-1.2-5-1.5-1-.1-2-.2-3-.2zm-2 173c-6.1 1.5-12.1 2.7-18 3.6v38.1c-5.8-.1-11.8 0-18 .5v-36.8c-6.1.4-12.1.5-18 .4V426c-4.3.7-8.6 1.5-13 2.5v16h104c-8-10.1-21-16.4-37-19.2z"/></svg>',
  };

  const ART_DEFS = {
    sardine:     { icon: 'fish',       stops: [[0, '#ffffff'], [0.32, '#d9f4ff'], [0.68, '#69bdf2'], [1, '#1d67b8']], glow: '120,215,255', halo: 0.46 },
    lanternfish: { icon: 'fish',       stops: [[0, '#d6f7ff'], [0.36, '#5cc0ec'], [0.72, '#2357b3'], [1, '#111f5e']], glow: '86,178,255',  halo: 0.44 },
    snailfish:   { icon: 'fish',       stops: [[0, '#ffffff'], [0.32, '#ffe9f7'], [0.66, '#e8a3d8'], [1, '#8a63c9']], glow: '230,165,255', halo: 0.58 },
    manta:       { icon: 'manta',      stops: [[0, '#e9fcff'], [0.30, '#9ad5e4'], [0.66, '#3b789b'], [1, '#15375d']], glow: '118,206,255', halo: 0.48 },
    turtle:      { icon: 'turtle',     stops: [[0, '#f7ffe9'], [0.32, '#b9efcd'], [0.68, '#4ebba7'], [1, '#1b6d82']], glow: '120,255,215', halo: 0.46 },
    moonjelly:   { icon: 'jelly',      stops: [[0, '#ffffff'], [0.34, '#daf5ff'], [0.70, '#83ceff'], [1, '#5a7fe8']], glow: '128,208,255', halo: 0.74 },
    atolla:      { icon: 'jelly',      stops: [[0, '#ffe1ec'], [0.30, '#ff8bab'], [0.64, '#ad2668'], [1, '#33185f']], glow: '255,92,142',  halo: 0.66 },
    hadaljelly:  { icon: 'ghostjelly', stops: [[0, '#fff0ff'], [0.30, '#ff9de2'], [0.66, '#b349d8'], [1, '#461b8a']], glow: '255,125,225', halo: 0.72 },
    siphon:      { icon: 'siphon',     stops: [[0, '#f3f0ff'], [0.32, '#b7b9ff'], [0.68, '#6a7df0'], [1, '#2f3bb0']], glow: '142,164,255', halo: 0.64 },
    vampire:     { icon: 'squid',      stops: [[0, '#ffe1e8'], [0.30, '#e57198'], [0.66, '#901f56'], [1, '#34113f']], glow: '255,108,150', halo: 0.54 },
    angler:      { icon: 'angler',     stops: [[0, '#d9d8ff'], [0.34, '#7e7ac9'], [0.68, '#372c76'], [1, '#130e2e']], glow: '120,120,255', halo: 0.40 },
    gulper:      { icon: 'eel',        stops: [[0, '#ece0ff'], [0.32, '#a085e5'], [0.68, '#5133a3'], [1, '#1e113c']], glow: '255,92,120',  halo: 0.52 },
    dumbo:       { icon: 'octopus',    stops: [[0, '#fff6ea'], [0.32, '#ffd7c6'], [0.68, '#f196a6'], [1, '#9e5092']], glow: '255,168,192', halo: 0.58, ears: true },
    tripod:      { icon: 'flatfish',   stops: [[0, '#ffffff'], [0.32, '#ecebff'], [0.68, '#ada6e0'], [1, '#5d5897']], glow: '190,198,255', halo: 0.56, legs: true },
    amphipod:    { icon: 'shrimp',     stops: [[0, '#fffdf3'], [0.32, '#ffe3ab'], [0.68, '#e9a05c'], [1, '#9e5832']], glow: '255,198,118', halo: 0.46 }
  };

  const ART_S = 384, ART_P = 24, ART_V = ART_S - ART_P * 2;
  const ART_K = ART_S / ART_V;
  const ART = {};
  const SURF_ARTS = {};
  let artImgs = null, artReadyAt = 0, surfArtWarm = -999;

  function artGlowCanvas (rgb) {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, 'rgba(' + rgb + ',1)');
    g.addColorStop(0.18, 'rgba(' + rgb + ',0.72)');
    g.addColorStop(0.48, 'rgba(' + rgb + ',0.20)');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 96, 96);
    return c;
  }
  const ART_GLOW = {
    amber:  artGlowCanvas('255,196,112'),
    red:    artGlowCanvas('255,96,120'),
    cyan:   artGlowCanvas('112,224,255'),
    pink:   artGlowCanvas('255,130,225'),
    violet: artGlowCanvas('150,135,255'),
    warm:   artGlowCanvas('255,226,176'),
    teal:   artGlowCanvas('110,255,214')
  };

  /* 在当前变换坐标系里画一个柔和光点（不改变调用方 composite / alpha） */
  function artDot (glow, x, y, r, a) {
    if (!glow || a <= 0.003) return;
    const pa = ctx.globalAlpha, pc = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, pa * a);
    ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = pa; ctx.globalCompositeOperation = pc;
  }

  /* 画染色精灵：vw = 图标 512 viewBox 对应的显示边长 */
  function drawArtSprite (art, vw, haloK) {
    if (!art || !art.sprite) return;
    const W = vw * ART_K;
    if (art.halo && haloK) {
      const pa = ctx.globalAlpha, pc = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, pa * haloK);
      ctx.drawImage(art.halo, -W / 2, -W / 2, W, W);
      ctx.globalAlpha = pa; ctx.globalCompositeOperation = pc;
    }
    ctx.drawImage(art.sprite, -W / 2, -W / 2, W, W);
  }

  function artGrad (c2, stops, y0, y1) {
    const g = c2.createLinearGradient(0, y0, 0, y1);
    for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  function makeCreatureSprite (def, img) {
    const S = ART_S, P = ART_P, V = ART_V;
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d');
    /* 小飞象章鱼：在 octopus 剪影后面加一对半透明「耳鳍」 */
    if (def.ears) {
      const eg = g.createLinearGradient(P, P + V * 0.10, P + V, P + V * 0.46);
      eg.addColorStop(0, '#fff4e6'); eg.addColorStop(0.55, '#ffc9c5'); eg.addColorStop(1, '#e786a2');
      g.fillStyle = eg;
      const ears = [[0.215, 0.330, 0.150, 0.094, -0.52], [0.625, 0.285, 0.150, 0.094, 0.48]];
      for (let i = 0; i < ears.length; i++) {
        const e = ears[i];
        g.save(); g.translate(P + e[0] * V, P + e[1] * V); g.rotate(e[4]);
        g.beginPath(); g.ellipse(0, 0, e[2] * V, e[3] * V, 0, 0, TAU); g.fill();
        g.restore();
      }
    }
    const tmp = document.createElement('canvas'); tmp.width = tmp.height = S;
    const tx = tmp.getContext('2d');
    tx.drawImage(img, P, P, V, V);
    tx.globalCompositeOperation = 'source-in';
    tx.fillStyle = artGrad(tx, def.stops, P, P + V);
    tx.fillRect(0, 0, S, S);
    /* 左上角斜向高光：让平涂剪影有玻璃/金属体积感 */
    tx.globalCompositeOperation = 'source-atop';
    const hl = tx.createRadialGradient(P + V * 0.30, P + V * 0.20, 0, P + V * 0.34, P + V * 0.28, V * 0.78);
    hl.addColorStop(0, 'rgba(255,255,255,.44)');
    hl.addColorStop(0.36, 'rgba(255,255,255,.09)');
    hl.addColorStop(0.78, 'rgba(0,0,0,.10)');
    hl.addColorStop(1, 'rgba(0,0,0,.26)');
    tx.fillStyle = hl; tx.fillRect(0, 0, S, S);
    tx.globalCompositeOperation = 'source-over';
    g.drawImage(tmp, 0, 0);
    /* 三脚架鱼：在 flatfish 剪影下面补三根细长的支鳍，呼应「三脚架」 */
    if (def.legs) {
      g.save();
      const lg = g.createLinearGradient(0, P + V * 0.55, 0, P + V * 0.95);
      lg.addColorStop(0, def.stops[2][1]); lg.addColorStop(1, def.stops[3][1]);
      g.strokeStyle = lg; g.lineCap = 'round';
      const legs = [[0.34, 0.585, 0.295, 0.905, 0.020], [0.505, 0.60, 0.50, 0.925, 0.022], [0.665, 0.585, 0.71, 0.895, 0.020]];
      for (let i = 0; i < legs.length; i++) {
        const L = legs[i];
        g.beginPath(); g.moveTo(P + L[0] * V, P + L[1] * V);
        g.quadraticCurveTo(P + (L[0] + L[2]) * 0.5 * V, P + (L[1] + L[3]) * 0.55 * V, P + L[2] * V, P + L[3] * V);
        g.lineWidth = L[4] * V; g.stroke();
      }
      g.restore();
    }
    return cv;
  }

  function makeHaloSprite (sprite, rgb) {
    const S = ART_S;
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d');
    if ('filter' in g) g.filter = 'blur(7px)';
    g.drawImage(sprite, 0, 0);
    g.filter = 'none';
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = 'rgba(' + rgb + ',1)';
    g.fillRect(0, 0, S, S);
    return cv;
  }

  function scanArtBounds (cv) {
    const S = ART_S, P = ART_P, V = ART_V;
    const d = cv.getContext('2d').getImageData(0, 0, S, S).data;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y += 2) {
      for (let x = 0; x < S; x += 2) {
        if (d[(y * S + x) * 4 + 3] > 16) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return {
      x0: x0 / S, y0: y0 / S, x1: x1 / S, y1: y1 / S,
      vb: { x0: (x0 - P) / V, y0: (y0 - P) / V, x1: (x1 - P) / V, y1: (y1 - P) / V }
    };
  }

  /* ---------- 水面景物配色：随每次进站的冷青白天 / 暖金黄昏变化 ---------- */
  function parseCol (s) {
    if (s.charAt(0) === '#') {
      const n = parseInt(s.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
    }
    const m = s.match(/[\d.]+/g) || [0, 0, 0, 1];
    return [+m[0], +m[1], +m[2], m[3] == null ? 1 : +m[3]];
  }
  function mixCol (a, b, t) {
    const A = parseCol(a), B = parseCol(b);
    return 'rgba(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' +
      Math.round(A[2] + (B[2] - A[2]) * t) + ',' + (A[3] + (B[3] - A[3]) * t).toFixed(3) + ')';
  }
  const SURF_PAL = {
    iceberg:   { day: [[0, '#ffffff'], [0.35, '#e1f8ff'], [0.70, '#99dcf1'], [1, '#4f9ec4']],
                 dusk: [[0, '#fffaf2'], [0.35, '#ffe8de'], [0.70, '#eab1c4'], [1, '#7185b3']] },
    iceunder:  { day: [[0, 'rgba(150,225,245,0.62)'], [0.45, 'rgba(70,155,195,0.34)'], [1, 'rgba(22,74,108,0.02)']],
                 dusk: [[0, 'rgba(240,200,205,0.55)'], [0.45, 'rgba(130,120,165,0.30)'], [1, 'rgba(40,45,85,0.02)']] },
    sailboat:  { day: [[0, '#fff8ea'], [0.36, '#f7ebd4'], [0.72, '#dcc6a3'], [1, '#9e8668']],
                 dusk: [[0, '#fff4de'], [0.34, '#ffdaaa'], [0.70, '#e9a170'], [1, '#9d5c52']] },
    trawler:   { day: [[0, '#f2fbfd'], [0.34, '#c3e2e8'], [0.70, '#7fb0bf'], [1, '#3e6f82']],
                 dusk: [[0, '#fff3dd'], [0.34, '#ffd6a8'], [0.70, '#d09062'], [1, '#73494a']] },
    lighthouse:{ day: [[0, '#fffdf5'], [0.34, '#fff1d1'], [0.68, '#f0c485'], [1, '#c17952']],
                 dusk: [[0, '#fff6e2'], [0.34, '#ffd8a4'], [0.68, '#f29f6a'], [1, '#a6524c']] },
    buoy:      { day: [[0, '#fff3df'], [0.35, '#ffcf9c'], [0.70, '#f27f57'], [1, '#b23e38']],
                 dusk: [[0, '#fff1d6'], [0.35, '#ffb97f'], [0.70, '#e9654c'], [1, '#8a2f3d']] },
    gull:      { day: [[0, '#ffffff'], [0.40, '#eefafc'], [0.75, '#c2e0e8'], [1, '#7da7b6']],
                 dusk: [[0, '#fffaf0'], [0.40, '#ffe6c2'], [0.75, '#e4ac86'], [1, '#9c6a60']] }
  };
  function surfStops (key, warm) {
    const p = SURF_PAL[key], a = p.day, b = p.dusk, out = [];
    for (let i = 0; i < a.length; i++) out.push([a[i][0], mixCol(a[i][1], b[i][1], warm)]);
    return out;
  }

  function makeSurfaceSprite (img, stops, opts) {
    const S = ART_S, P = ART_P, V = ART_V;
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d');
    const lineC = (P + (opts.lineY || 0) * V) / S;
    g.save();
    if (opts.clip === 'above') { g.beginPath(); g.rect(0, 0, S, P + (opts.lineY || 0) * V + 2); g.clip(); }
    else if (opts.clip === 'below') { g.beginPath(); g.rect(0, P + (opts.lineY || 0) * V, S, S); g.clip(); }
    g.drawImage(img, P, P, V, V);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = artGrad(g, stops, P, P + V);
    g.fillRect(0, 0, S, S);
    if (!opts.flat) {
      g.globalCompositeOperation = 'source-atop';
      const hl = g.createRadialGradient(P + V * 0.30, P + V * 0.18, 0, P + V * 0.32, P + V * 0.24, V * 0.8);
      hl.addColorStop(0, 'rgba(255,255,255,.30)');
      hl.addColorStop(0.40, 'rgba(255,255,255,.05)');
      hl.addColorStop(1, 'rgba(0,0,0,.20)');
      g.fillStyle = hl; g.fillRect(0, 0, S, S);
    }
    g.restore();
    return { sprite: cv, bounds: scanArtBounds(cv), lineC: (opts.lineY ? lineC : null) };
  }

  function buildSurfaceArts (imgs, warm) {
    const make = function (icon, pal, opts) {
      if (!imgs[icon]) return null;
      return makeSurfaceSprite(imgs[icon], surfStops(pal, warm), opts || {});
    };
    SURF_ARTS.icebergTop = make('iceberg', 'iceberg', { clip: 'above', lineY: 192 / 512 });
    SURF_ARTS.icebergUnder = make('iceberg', 'iceunder', { clip: 'below', lineY: 192 / 512, flat: true });
    if (SURF_ARTS.icebergUnder) SURF_ARTS.icebergUnder.lineC = SURF_ARTS.icebergTop ? SURF_ARTS.icebergTop.lineC : SURF_ARTS.icebergUnder.lineC;
    SURF_ARTS.sailboat = make('sailboat', 'sailboat');
    SURF_ARTS.trawler = make('trawler', 'trawler');
    SURF_ARTS.lighthouse = make('lighthouse', 'lighthouse');
    SURF_ARTS.buoy = make('buoy', 'buoy');
    SURF_ARTS.gull = make('gull', 'gull');
  }

  function ensureSurfaceArt () {
    if (!artImgs || surfArtWarm === surfWarm) return;
    surfArtWarm = surfWarm;
    buildSurfaceArts(artImgs, surfWarm);
  }

  function artFadeK () {
    if (!artReadyAt) return 0;
    return smoothstep(0, 0.55, (performance.now() - artReadyAt) / 1000);
  }

  function buildAllArt (imgs) {
    artImgs = imgs;
    for (const key in ART_DEFS) {
      const def = ART_DEFS[key], img = imgs[def.icon];
      if (!img) continue;
      const sprite = makeCreatureSprite(def, img);
      ART[key] = {
        sprite: sprite,
        halo: makeHaloSprite(sprite, def.glow),
        bounds: scanArtBounds(sprite),
        glow: def.glow,
        haloA: def.halo
      };
    }
    surfArtWarm = -999;
    ensureSurfaceArt();
    artReadyAt = performance.now();
  }

  (function preloadArt () {
    const imgs = {}, keys = Object.keys(ICON_SVG);
    let left = keys.length;
    if (!left) return;
    for (let i = 0; i < keys.length; i++) {
      (function (k) {
        const im = new Image();
        im.onload = function () { imgs[k] = im; if (--left === 0) buildAllArt(imgs); };
        im.onerror = function () { if (--left === 0) buildAllArt(imgs); };
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ICON_SVG[k]);
      })(keys[i]);
    }
  })();

/* ============ 水面景物绘制：现成 SVG 剪影（冰山 / 帆船 / 渔船 / 灯塔 / 浮标 / 海鸥） ============ */
  const SURF_DRAW = {
    /* vw：以 s 为单位的 512 viewBox 显示边长；anchorX：视觉重心在 viewBox 的横向位置 */
    iceberg:    { vw: 2.90, anchorX: 0.500, sink: 0.000, rotK: 0.28 },
    sailboat:   { vw: 2.06, anchorX: 0.500, sink: 0.028, rotK: 0.85 },
    trawler:    { vw: 1.86, anchorX: 0.500, sink: 0.028, rotK: 0.75 },
    lighthouse: { vw: 2.44, anchorX: 0.268, sink: 0.000, rotK: 0 },
    buoy:       { vw: 1.58, anchorX: 0.575, sink: 0.016, rotK: 0.85 }
  };

  /* 在「以水线为原点」的局部坐标里画水面景物剪影：底部对齐基线，anchorX 对齐 x=0 */
  function paintSurfaceArt (key, vw, anchorX, sinkPx, haloK) {
    const a = SURF_ARTS[key];
    if (!a || !a.sprite) return false;
    const W = vw * ART_K;
    const ax = (ART_P + anchorX * ART_V) / ART_S;
    const dx = -W * ax;
    const dy = a.lineC != null ? -W * a.lineC : -W * a.bounds.y1 + (sinkPx || 0);
    if (haloK && a.halo) {
      const pa = ctx.globalAlpha, pc = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, pa * haloK);
      ctx.drawImage(a.halo, dx, dy, W, W);
      ctx.globalAlpha = pa; ctx.globalCompositeOperation = pc;
    }
    ctx.drawImage(a.sprite, dx, dy, W, W);
    return true;
  }

  /* 把 viewBox 坐标里的一个点（如灯火位置）换算成水面景物的局部坐标 */
  function surfLocal (key, md, vw, sinkPx, vbx, vby) {
    const a = SURF_ARTS[key];
    const yb = a && a.bounds ? a.bounds.vb.y1 : 0.95;
    return [(vbx - md.anchorX) * vw, sinkPx + (vby - yb) * vw];
  }

  function drawSurfaceWaterBase (it, x, y0, vw, s, t, a0) {
    const kind = it.kind, md = SURF_DRAW[kind];
    if (!SURF_ARTS[kind]) return;
    /* 水下倒影：同一枚剪影垂直翻转、压扁、降低透明度 */
    ctx.save();
    ctx.globalAlpha = a0 * (kind === 'lighthouse' ? 0.13 : 0.18);
    ctx.translate(x, y0 + Math.max(1, s * 0.018));
    ctx.scale(1, -0.46);
    if (kind === 'trawler') ctx.scale(it.drift < 0 ? -1 : 1, 1);
    paintSurfaceArt(kind, vw, md.anchorX, md.sink * s, 0);
    ctx.restore();
    /* 水线接触处的细涟漪 */
    const foam = mixCol('rgba(218,246,252,0.52)', 'rgba(255,233,204,0.48)', surfWarm);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const rr = vw * (0.16 + 0.055 * k) + Math.sin(t * 1.1 + it.ph + k * 1.7) * vw * 0.012;
      ctx.globalAlpha = a0 * (0.50 - 0.17 * k);
      ctx.strokeStyle = foam;
      ctx.lineWidth = Math.max(0.8, s * (0.018 - 0.006 * k));
      ctx.beginPath();
      ctx.ellipse(x + (k ? vw * 0.028 : -vw * 0.020), y0 + Math.max(1, s * 0.014) + k * s * 0.025, rr,
        Math.max(1.2, s * (0.026 + 0.010 * k)), 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 冰山：水线以上白青冰峰，水线以下半透明冰体（同一枚 SVG 切开上下两层） */
  function drawSurfaceIceberg (it, s, vw, sinkPx, t) {
    const top = SURF_ARTS.icebergTop, under = SURF_ARTS.icebergUnder;
    if (!top || !top.sprite) return;
    const W = vw * ART_K, dx = -W * 0.5, dy = -W * top.lineC;
    if (under && under.sprite) {
      ctx.save();
      ctx.globalAlpha = ctx.globalAlpha * 0.94;
      ctx.drawImage(under.sprite, dx, dy, W, W);
      ctx.restore();
    }
    ctx.drawImage(top.sprite, dx, dy, W, W);
    const pa = ctx.globalAlpha;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = mixCol('rgba(214,246,255,0.64)', 'rgba(255,236,216,0.56)', surfWarm);
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      ctx.globalAlpha = pa * (0.50 - 0.16 * k);
      ctx.lineWidth = Math.max(0.9, s * (0.017 - 0.005 * k));
      ctx.beginPath();
      ctx.ellipse((k ? 1 : -1) * vw * 0.12, 1.5 + k * s * 0.022, vw * (0.16 + 0.05 * k),
        Math.max(1.1, s * 0.024), 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSurfaceSailboat (it, s, vw, sinkPx, md, t) {
    paintSurfaceArt('sailboat', vw, md.anchorX, sinkPx, 0);
  }

  function drawSurfaceTrawler (it, s, vw, sinkPx, md, t) {
    const flip = it.drift < 0 ? -1 : 1;
    ctx.save();
    ctx.scale(flip, 1);
    paintSurfaceArt('trawler', vw, md.anchorX, sinkPx, 0);
    /* 驾驶室的一粒暖灯 */
    const lp = surfLocal('trawler', md, vw, sinkPx, 0.565, 0.378);
    const blink = 0.72 + 0.28 * Math.sin(t * 1.7 + it.ph);
    artDot(ART_GLOW.warm, lp[0], lp[1], s * 0.24, 0.42 * blink);
    artDot(ART_GLOW.warm, lp[0], lp[1], s * 0.085, 0.88 * blink);
    ctx.restore();
  }

  function drawSurfaceLighthouse (it, s, vw, sinkPx, md, t) {
    const flip = it.xf > 0.60 ? -1 : 1; /* 靠右时把光束转向海面中央，避免照出屏幕 */
    ctx.save();
    ctx.scale(flip, 1);
    paintSurfaceArt('lighthouse', vw, md.anchorX, sinkPx, 0);
    const lp = surfLocal('lighthouse', md, vw, sinkPx, 0.266, 0.245);
    const blink = 0.74 + 0.26 * Math.sin(t * 1.55 + it.ph);
    artDot(ART_GLOW.warm, lp[0], lp[1], vw * 0.36, 0.50 * blink);
    artDot(ART_GLOW.warm, lp[0], lp[1], vw * 0.13, 0.92 * blink);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,247,222,' + (0.92 * blink).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(lp[0], lp[1], Math.max(1.2, vw * 0.022), 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawSurfaceBuoy (it, s, vw, sinkPx, md, t) {
    paintSurfaceArt('buoy', vw, md.anchorX, sinkPx, 0);
    const lp = surfLocal('buoy', md, vw, sinkPx, 0.648, 0.060);
    const wave = Math.max(0, Math.sin(t * 1.85 + it.ph));
    const flash = 0.30 + 0.70 * wave * wave * wave;
    artDot(ART_GLOW.amber, lp[0], lp[1], s * 0.36 + s * 0.10 * flash, 0.30 + 0.55 * flash);
    artDot(ART_GLOW.warm, lp[0], lp[1], s * 0.11, 0.55 + 0.45 * flash);
  }

  /* 海鸥：用站姿海鸥剪影浮在水面上，随波轻晃 */
  function drawSurfaceGulls (t, p, vis, unit, skyAvail) {
    if (!surfaceGulls.length) return;
    const art = SURF_ARTS.gull;
    if (!art || !art.sprite) return;
    for (let i = 0; i < surfaceGulls.length; i++) {
      const g = surfaceGulls[i];
      const span = lw + 160;
      let gx = g.xf * lw + t * g.drift * 0.55;
      gx = ((gx + 80) % span + span) % span - 80;
      const pt = surfacePointAt(gx, t, p);
      const sz = Math.max(15, unit * 0.030 * g.sz);
      const vw = sz * 1.04;
      const dir = g.drift < 0 ? -1 : 1;
      const bob = Math.sin(t * 1.35 + g.ph) * sz * 0.05;
      const gy = pt.y + bob;
      const a0 = vis * 0.90;
      /* 倒影 */
      ctx.save();
      ctx.globalAlpha = a0 * 0.15;
      ctx.translate(gx, gy + 1.5);
      ctx.scale(dir, -0.40);
      paintSurfaceArt('gull', vw, 0.50, 0, 0);
      ctx.restore();
      /* 海鸥本体 */
      ctx.save();
      ctx.globalAlpha = a0;
      ctx.translate(gx, gy);
      ctx.rotate(Math.sin(t * 1.25 + g.ph) * 0.045);
      ctx.scale(dir, 1 + 0.03 * Math.sin(t * g.flap + g.ph));
      paintSurfaceArt('gull', vw, 0.50, 0, 0);
      ctx.restore();
    }
  }

  /* 水面场景总入口：画在粒子层最底部、WebGL 海面之上；下潜时随水线一起升出画面并淡出 */
  function drawSurfaceScene (dt, t, p) {
    if (!surfaceItems.length && !surfaceGulls.length) return;
    const vis = 1 - smoothstep(0.065, 0.165, p);
    if (vis <= 0.004) return;
    ensureSurfaceArt();
    const fade = artFadeK();
    if (fade <= 0.01) return;
    const unit = Math.max(280, Math.min(lh, lw * 1.35));
    const skyAvail = Math.max(30, lh * (1 - surfBase - 0.02) - 30);
    let navL = 0, navR = 0, navB = 0;
    const navEl = document.querySelector('.nav');
    if (navEl) {
      const nr = navEl.getBoundingClientRect();
      navL = nr.left; navR = nr.right; navB = nr.bottom;
    }
    drawSurfaceGulls(t, p, vis * fade, unit, skyAvail);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < surfaceItems.length; i++) {
      const it = surfaceItems[i];
      if (it.kind === 'sailboat' || it.kind === 'trawler') {
        it.xf += (it.drift / Math.max(1, lw)) * dt;
        if (it.xf > 0.97) it.xf = 0.03; else if (it.xf < 0.03) it.xf = 0.97;
      }
      const meta = SURFACE_KINDS[it.kind], md = SURF_DRAW[it.kind];
      if (!md) continue;
      const x = it.xf * lw;
      let s = Math.min(unit * it.sizeFrac, skyAvail / meta.above);
      /* 如果景物横向会撞上顶部导航，就压低高度让它完整露在导航下方 */
      const navPad = s * (meta.wide || 1) + 8;
      if (navB > 0 && x + navPad > navL && x - navPad < navR) {
        const availUnderNav = Math.max(18, lh * (1 - surfBase - 0.02) - (navB + 26));
        s = Math.min(s, availUnderNav / meta.above);
      }
      if (s < 3) continue;
      const pt = surfacePointAt(x, t, p);
      const bobAmp = (it.kind === 'iceberg' || it.kind === 'lighthouse') ? s * 0.011 : (it.kind === 'buoy' ? s * 0.046 : s * 0.030);
      const bob = Math.sin(t * (it.kind === 'buoy' ? 1.5 : 0.85) + it.ph) * bobAmp;
      const y0 = pt.y + bob;
      const vw = s * md.vw;
      const sinkPx = (md.sink || 0) * s;
      const a0 = vis * fade;
      ctx.save();
      ctx.globalAlpha = a0;
      if (it.kind !== 'iceberg') drawSurfaceWaterBase(it, x, y0, vw, s, t, a0);
      ctx.translate(x, y0);
      let rot = 0;
      if (it.kind !== 'lighthouse') {
        rot = pt.slope * md.rotK;
        if (it.kind === 'buoy') rot += Math.sin(t * 1.25 + it.ph) * 0.06;
        else if (it.kind === 'sailboat' || it.kind === 'trawler') rot += it.heel + Math.sin(t * 0.8 + it.ph) * 0.022;
      }
      ctx.rotate(rot);
      switch (it.kind) {
        case 'iceberg': drawSurfaceIceberg(it, s, vw, sinkPx, t); break;
        case 'sailboat': drawSurfaceSailboat(it, s, vw, sinkPx, md, t); break;
        case 'trawler': drawSurfaceTrawler(it, s, vw, sinkPx, md, t); break;
        case 'lighthouse': drawSurfaceLighthouse(it, s, vw, sinkPx, md, t); break;
        case 'buoy': drawSurfaceBuoy(it, s, vw, sinkPx, md, t); break;
      }
      ctx.restore();
    }
    ctx.restore();
  }

  /* ---------- 一、WebGL 海面与深水着色器 ---------- */
  const VERT = 'attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}';
  const FRAG = [
    'precision highp float;',
    'uniform vec2 u_res;',
    'uniform float u_time;',
    'uniform float u_depth;',
    'uniform float u_surf0;',
    'uniform float u_warm;',
    'uniform float u_sunx;',
    'float hash (vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    'float vnoise (vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  float a = hash(i);',
    '  float b = hash(i + vec2(1.0, 0.0));',
    '  float c = hash(i + vec2(0.0, 1.0));',
    '  float d = hash(i + vec2(1.0, 1.0));',
    '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
    '}',
    'float fbm (vec2 p) {',
    '  float s = 0.0;',
    '  float a = 0.5;',
    '  for (int i = 0; i < 4; i++) {',
    '    s += a * vnoise(p);',
    '    p = p * 2.02 + vec2(17.3, 9.1);',
    '    a *= 0.5;',
    '  }',
    '  return s;',
    '}',
    'void main () {',
    '  vec2 uv = gl_FragCoord.xy / u_res;',
    '  float aspect = u_res.x / u_res.y;',
    '  vec2 p = vec2(uv.x * aspect, uv.y);',
    '  float d = u_depth;',
    '  float t = u_time;',
    '',
    '  /* 水体底色：近海青蓝 → 暮光蓝 → 午夜靛蓝 → 深渊墨蓝 → 超深渊近黑 */',
    '  vec3 col = mix(vec3(0.028, 0.130, 0.155), vec3(0.017, 0.075, 0.105), smoothstep(0.02, 0.24, d));',
    '  col = mix(col, vec3(0.010, 0.036, 0.062), smoothstep(0.20, 0.50, d));',
    '  col = mix(col, vec3(0.006, 0.018, 0.036), smoothstep(0.48, 0.74, d));',
    '  col = mix(col, vec3(0.003, 0.007, 0.015), smoothstep(0.72, 1.0, d));',
    '',
    '  /* 从水面上方透下来的环境光：越深越弱 */',
    '  float lit = exp(-d * 9.5);',
    '  float down = 1.0 - uv.y;',
    '  col += vec3(0.060, 0.150, 0.160) * lit * (exp(-down * 2.5) * 0.95 + 0.10);',
    '  col += vec3(0.016, 0.036, 0.048) * exp(-d * 2.9) * exp(-down * 1.7) * 0.85;',
    '',
    '  /* 透光带：头顶的海面、波光焦散与光柱 */',
    '  if (d < 0.38) {',
    '    float surfY = mix(u_surf0, u_surf0 + 0.62, smoothstep(0.0, 0.20, d));',
    '    float wv = sin(p.x * 3.3 + t * 0.62) * 0.020',
    '             + sin(p.x * 6.1 - t * 1.02 + 1.3) * 0.010',
    '             + sin(p.x * 10.7 + t * 1.45 + 2.1) * 0.0045;',
    '    float yrel = uv.y + wv;',
    '    float above = smoothstep(surfY - 0.010, surfY + 0.050, yrel);',
    '    float sunAmt = exp(-d * 12.0);',
    '',
    '    /* 水线以上的天窗：流动的波光 + 太阳光斑 */',
    '    if (above > 0.001) {',
    '      vec2 q = vec2(p.x * 3.4 + t * 0.10, uv.y * 5.6 + t * 0.07);',
    '      float n1 = fbm(q);',
    '      float n2 = fbm(q * 1.72 + vec2(5.2, 1.3) - vec2(t * 0.05, 0.0));',
    '      float caust = pow(clamp(1.0 - abs(n1 - n2) * 3.4, 0.0, 1.0), 5.0);',
    '      vec2 sunPos = vec2(aspect * u_sunx, 1.03);',
    '      float sd = length((p - sunPos) * vec2(1.0, 1.55));',
    '      float sun = exp(-sd * 2.3);',
    '      vec3 coolSky = mix(vec3(0.095, 0.270, 0.300), vec3(0.34, 0.55, 0.54), 0.25 + 0.50 * n1);',
    '      float warmGrad = 1.0 - smoothstep(surfY - 0.02, surfY + 0.16, yrel);',
    '      vec3 warmSky = mix(vec3(0.18, 0.27, 0.33), vec3(0.84, 0.55, 0.36), warmGrad);',
    '      warmSky = mix(warmSky, vec3(0.93, 0.78, 0.59), (0.10 + 0.34 * n1) * warmGrad);',
    '      vec3 sky = mix(coolSky, warmSky, u_warm);',
    '      sky += mix(vec3(0.40, 0.55, 0.55), vec3(0.90, 0.68, 0.44), u_warm) * caust * 0.72;',
    '      sky += mix(vec3(0.64, 0.80, 0.80), vec3(0.98, 0.82, 0.58), u_warm) * sun * 0.42;',
    '      sky += mix(vec3(0.34, 0.54, 0.56), vec3(0.90, 0.64, 0.42), u_warm) * smoothstep(surfY + 0.11, surfY, yrel) * 0.12;',
    '      col = mix(col, sky, above);',
    '    }',
    '',
    '    /* 水下：水线附近的光网焦散 */',
    '    float under = 1.0 - above;',
    '    float uDist = max(surfY - yrel, 0.0);',
    '    vec2 cu = vec2(p.x * 3.3 + t * 0.11, uv.y * 4.4 - t * 0.15);',
    '    float a1 = fbm(cu);',
    '    float a2 = fbm(cu * 1.86 + vec2(11.3, 4.7));',
    '    float net = pow(clamp(1.0 - abs(a1 - a2) * 2.8, 0.0, 1.0), 4.0);',
    '    float netFade = exp(-uDist * 4.6) * sunAmt * under;',
    '    col += vec3(0.20, 0.40, 0.40) * net * netFade * 0.22;',
    '',
    '    /* 光柱：从水面斜射下来，越深越淡 */',
    '    float rx = p.x * 1.85 + (1.0 - uv.y) * 0.92 + sin(t * 0.09) * 0.14;',
    '    float rn = fbm(vec2(rx * 1.25, 3.1 + t * 0.032));',
    '    float shafts = smoothstep(0.46, 0.84, rn);',
    '    float rayFade = exp(-uDist * 2.0) * sunAmt * under;',
    '    col += vec3(0.26, 0.42, 0.42) * shafts * shafts * rayFade * 0.34;',
    '  }',
    '',
    '  /* 暮光带以下：深水里缓慢流动的雾状暗流 */',
    '  if (d > 0.24) {',
    '    float mist = fbm(vec2(p.x * 1.7 + t * 0.016, uv.y * 1.35 - t * 0.020 + d * 4.2));',
    '    col += vec3(0.012, 0.032, 0.048) * mist * smoothstep(0.20, 0.72, d) * (0.45 + 0.55 * uv.y);',
    '  }',
    '',
    '  /* 上亮下暗的纵向光比 + 四角暗角 */',
    '  col *= 0.80 + 0.30 * uv.y;',
    '  vec2 vv = uv - 0.5;',
    '  col *= 1.0 - 0.58 * dot(vv, vv);',
    '',
    '  /* 细颗粒抖动，抹平暗部色带 */',
    '  col += (hash(gl_FragCoord.xy + fract(t) * 37.0) - 0.5) * 0.010;',
    '  col = max(col, vec3(0.0));',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  let gl = null;
  try {
    gl = bg.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'default' }) || bg.getContext('experimental-webgl');
  } catch (e) { gl = null; }

  let oceanReady = false;
  let uRes = null, uTime = null, uDepth = null, uSurf0 = null, uWarm = null, uSunx = null;
  if (gl) {
    try {
      const vs = gl.createShader(gl.VERTEX_SHADER);
      gl.shaderSource(vs, VERT); gl.compileShader(vs);
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(fs, FRAG); gl.compileShader(fs);
      if (gl.getShaderParameter(vs, gl.COMPILE_STATUS) && gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
        const prog = gl.createProgram();
        gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl.useProgram(prog);
          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          const loc = gl.getAttribLocation(prog, 'a_pos');
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
          uRes = gl.getUniformLocation(prog, 'u_res');
          uTime = gl.getUniformLocation(prog, 'u_time');
          uDepth = gl.getUniformLocation(prog, 'u_depth');
          uSurf0 = gl.getUniformLocation(prog, 'u_surf0');
          uWarm = gl.getUniformLocation(prog, 'u_warm');
          uSunx = gl.getUniformLocation(prog, 'u_sunx');
          oceanReady = true;
        }
      }
    } catch (e) { oceanReady = false; }
  }
  if (!oceanReady) docEl.classList.add('no-ocean');
  bg.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    oceanReady = false;
    docEl.classList.add('no-ocean');
  }, false);

  let bgW = 0, bgH = 0;
  /* 自适应渲染分辨率：初始 1.0，若平均帧间隔高于 ~38fps 就逐步降低像素比，低于则缓慢回升 */
  let renderScale = 1, perfAcc = 0, perfN = 0;
  let docMaxScroll = 1;
  function measureScroll () { docMaxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight); }
  measureScroll();
  if ('ResizeObserver' in window) {
    try { new ResizeObserver(measureScroll).observe(document.body); } catch (e) {}
  }
  function resizeBG () {
    if (!oceanReady) return;
    const s = Math.min(window.devicePixelRatio || 1, 1.5) * renderScale;
    let w = Math.max(1, Math.round(window.innerWidth * s));
    let h = Math.max(1, Math.round(window.innerHeight * s));
    const maxPix = 2.4e6 * renderScale * renderScale;
    if (w * h > maxPix) {
      const k = Math.sqrt(maxPix / (w * h));
      w = Math.max(1, Math.round(w * k));
      h = Math.max(1, Math.round(h * k));
    }
    if (w === bgW && h === bgH) return;
    bgW = w; bgH = h; bg.width = w; bg.height = h;
    gl.viewport(0, 0, w, h);
    if (uRes) gl.uniform2f(uRes, w, h);
  }

  /* ---------- 二、粒子层：气泡 / 海雪 / 发光浮游生物 / 随机偶遇生物 / 点击涟漪 ---------- */
  const ctx = life.getContext('2d');
  let lw = 0, lh = 0, ldpr = 1;
  let snow = [], bubbles = [], sparks = [], rings = [];
  let creatures = [], encTimer = 2.6, lastLifeZone = -2, autoEncounter = true;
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

/* ---------- 生物图鉴：按真实栖息深度（米）划分，下潜途中随机偶遇，不是每次都有 ---------- */
  const SPECIES = [
    { id: 'sardine',      slot: 'small', min: 0,     max: 180,   weight: 1.70 },  /* 浅海沙丁鱼群 */
    { id: 'manta',        slot: 'big',   min: 0,     max: 380,   weight: 0.70 },  /* 蝠鲼 */
    { id: 'turtle',       slot: 'big',   min: 0,     max: 130,   weight: 0.65 },  /* 海龟 */
    { id: 'moonjelly',    slot: 'big',   min: 25,    max: 330,   weight: 0.95 },  /* 海月水母 */
    { id: 'lanternfish',  slot: 'small', min: 160,   max: 980,   weight: 1.75 },  /* 灯笼鱼群 */
    { id: 'siphonophore', slot: 'big',   min: 260,   max: 1100,  weight: 0.90 },  /* 管水母 */
    { id: 'vampire',      slot: 'big',   min: 460,   max: 1450,  weight: 0.62 },  /* 吸血鬼乌贼 */
    { id: 'atolla',       slot: 'big',   min: 950,   max: 4100,  weight: 0.95 },  /* 环冠水母 */
    { id: 'angler',       slot: 'big',   min: 1000,  max: 4000,  weight: 0.92 },  /* 深海鮟鱇 */
    { id: 'gulper',       slot: 'big',   min: 1500,  max: 4200,  weight: 0.72 },  /* 吞噬鳗 */
    { id: 'dumbo',        slot: 'big',   min: 2100,  max: 5200,  weight: 0.72 },  /* 小飞象章鱼 */
    { id: 'tripod',       slot: 'big',   min: 3900,  max: 6100,  weight: 0.88 },  /* 三脚架鱼 */
    { id: 'snailfish',    slot: 'big',   min: 5900,  max: 8700,  weight: 1.00 },  /* 马里亚纳狮子鱼 */
    { id: 'hadaljelly',   slot: 'big',   min: 6400,  max: 10935, weight: 0.58 },  /* 深渊幽灵水母 */
    { id: 'amphipod',     slot: 'small', min: 6200,  max: 10935, weight: 1.25 }   /* 超深渊钩虾群 */
  ];

  const JELLY_PAL = {
    moon:   { glow: ['110,200,255', '70,150,240'], bell: ['220,246,255', '130,200,255', '70,150,230'], rim: 'rgba(205,240,255,0.55)',  tent: '150,215,255', arm: '190,230,255', core: '215,245,255', crown: false },
    atolla: { glow: ['100,125,255', '80,60,210'],  bell: ['255,175,195', '210,60,100', '80,20,65'],   rim: 'rgba(255,150,185,0.50)', tent: '255,135,170', arm: '255,170,200', core: '255,190,210', crown: true  },
    hadal:  { glow: ['255,110,190', '150,80,255'], bell: ['255,205,235', '180,70,160', '55,20,90'],   rim: 'rgba(255,170,225,0.50)', tent: '220,150,255', arm: '255,190,235', core: '255,210,240', crown: true  }
  };

  function viewK () {
    return Math.max(0.62, Math.min(1.25, Math.min(lw / 1440, lh / 900)));
  }

  /* 深度契合度：在栖息区间中段为 1，靠近两端平滑衰减到 0；区间之外为 0 */
  function depthFit (sp, m) {
    if (m < sp.min || m > sp.max) return 0;
    const span = sp.max - sp.min;
    const feather = Math.max(30, Math.min(span * 0.22, 420));
    let f = 1;
    if (sp.min > 0) f *= smoothstep(sp.min, sp.min + feather, m);
    if (sp.max < 10935) f *= 1 - smoothstep(sp.max - feather, sp.max, m);
    return Math.max(0, f);
  }

  /* 发光点：复用预渲染的光斑贴图，自动乘以当前的 globalAlpha */
  function glowSprite (idx, x, y, r, a) {
    if (a <= 0.004) return;
    const prev = ctx.globalAlpha;
    const R = r * 3.6;
    ctx.globalAlpha = Math.max(0, Math.min(1, prev * a));
    ctx.drawImage(SPARK_SPRITES[idx], x - R, y - R, R * 2, R * 2);
    ctx.globalAlpha = prev;
  }

/* ============ 生物绘制：game-icons.net 现成剪影精灵 + 各物种的发光/配色/摆动 ============ */
  function paintJellyArt (c, t, a0) {
    const key = c.id === 'atolla' ? 'atolla' : (c.id === 'hadaljelly' ? 'hadaljelly' : 'moonjelly');
    const A = ART[key];
    if (!A || !A.sprite) return;
    const R = c.size, S = R * 4.35;
    const sp = c.pulseSpeed || 1.05;
    const pulse = Math.sin(t * sp + c.ph);
    const sx = 0.955 + 0.055 * pulse, sy = 1.03 - 0.05 * pulse;
    const x = c.x + Math.sin(t * 0.33 + c.ph) * c.sway;
    const y = c.y + Math.cos(t * 0.41 + c.ph) * c.sway * 0.45 + Math.sin(t * 0.72 + c.ph) * 6 * c.k;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.30 + c.ph) * 0.07);
    ctx.scale(sx, sy);
    artDot(ART_GLOW.cyan, 0, -R * 0.05, S * 0.62, 0.26 + 0.10 * pulse);
    drawArtSprite(A, S, A.haloA);
    if (key !== 'moonjelly') {
      /* 环冠水母 / 深渊幽灵水母：伞缘一圈旋转的冷光冠环（像一顶会发光的小王冠） */
      const ghost = key === 'hadaljelly';
      const ringA = Math.min(1, 0.52 + 0.30 * pulse + 0.22 * (c.startle || 0));
      const rx = ghost ? S * 0.330 : S * 0.255, ry = ghost ? S * 0.090 : S * 0.085;
      ctx.save();
      ctx.translate(0, ghost ? -S * 0.045 : -S * 0.220);
      ctx.rotate(t * 0.35 + c.ph);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = ghost ? 'rgba(255,150,240,' + (0.26 * ringA).toFixed(3) + ')' : 'rgba(120,220,255,' + (0.26 * ringA).toFixed(3) + ')';
      ctx.lineWidth = S * 0.055;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = ghost ? 'rgba(255,214,250,' + ringA.toFixed(3) + ')' : 'rgba(185,242,255,' + ringA.toFixed(3) + ')';
      ctx.lineWidth = S * 0.020;
      ctx.setLineDash([S * 0.125, S * 0.060]);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCreatureArt (c, t) {
    const a0 = ctx.globalAlpha;
    const sh = c.startle || 0;
    const k = c.k;
    switch (c.id) {
      case 'sardine': {
        const A = ART.sardine;
        if (!A || !A.sprite) break;
        for (let i = 0; i < c.fish.length; i++) {
          const f = c.fish[i];
          const fx = c.x + c.dir * (f.ox + Math.sin(t * 0.7 + f.ph) * 8 * k);
          const fy = c.y + f.oy + Math.sin(t * 0.9 + f.ph * 1.7) * 6 * k;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(Math.sin(t * 0.8 + f.ph) * 0.10 + f.tilt + c.dir * 0.02);
          ctx.scale(c.dir, 1);
          ctx.scale(1, 1 + 0.08 * Math.sin(t * f.sp + f.ph));
          ctx.globalAlpha = a0 * (0.72 + 0.28 * f.bright);
          drawArtSprite(A, f.l * 1.95, A.haloA * (0.55 + 0.45 * f.bright));
          ctx.restore();
        }
        break;
      }
      case 'lanternfish': {
        const A = ART.lanternfish;
        if (!A || !A.sprite) break;
        for (let i = 0; i < c.fish.length; i++) {
          const f = c.fish[i];
          const fx = c.x + c.dir * (f.ox + Math.sin(t * 0.6 + f.ph) * 9 * k);
          const fy = c.y + f.oy + Math.sin(t * 1.0 + f.ph * 1.5) * 7 * k;
          const L = f.l * 2.20;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(Math.sin(t * 0.8 + f.ph) * 0.12 + f.tilt);
          ctx.scale(c.dir, 1);
          ctx.scale(1, 1 + 0.08 * Math.sin(t * f.sp + f.ph));
          ctx.globalAlpha = a0 * (0.72 + 0.28 * f.bright);
          drawArtSprite(A, L, A.haloA);
          /* 腹侧一排冷光发光器 */
          for (let j = 0; j < 4; j++) {
            const gx = (0.11 - j * 0.082) * L;
            const gy = (0.225 + (j % 2) * 0.022) * L;
            const tw = 0.5 + 0.5 * Math.sin(t * 2.5 + f.ph + j * 1.25);
            artDot(ART_GLOW.cyan, gx, gy, L * 0.160, 0.55 + 0.42 * tw);
          }
          ctx.restore();
        }
        break;
      }
      case 'manta': {
        const A = ART.manta;
        if (!A || !A.sprite) break;
        const S = c.size * 2.45;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 0.55 + c.ph) * 10 * k);
        ctx.rotate(Math.sin(t * 0.45 + c.ph) * 0.10 + sh * Math.sin(t * 5) * 0.03);
        ctx.scale(c.dir, 1);
        const fl = Math.sin(t * (c.flapSpeed || 1.3) * 1.35 + c.ph);
        ctx.scale(1 - 0.045 * fl, 1 + 0.13 * fl);
        artDot(ART_GLOW.cyan, 0, 0, S * 0.80, 0.22);
        drawArtSprite(A, S, A.haloA);
        ctx.restore();
        break;
      }
      case 'turtle': {
        const A = ART.turtle;
        if (!A || !A.sprite) break;
        const S = c.size * 3.95;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 0.6 + c.ph) * 8 * k);
        ctx.rotate(Math.sin(t * 0.5 + c.ph) * 0.08 + sh * Math.sin(t * 4.5) * 0.025);
        ctx.scale(c.dir, 1);
        drawArtSprite(A, S, A.haloA);
        ctx.restore();
        break;
      }
      case 'moonjelly':
      case 'atolla':
      case 'hadaljelly': {
        paintJellyArt(c, t, a0);
        break;
      }
      case 'siphonophore': {
        const A = ART.siphon;
        if (!A || !A.sprite) break;
        const S = c.len * 1.12;
        ctx.save();
        ctx.translate(c.x + Math.sin(t * 0.30 + c.ph) * 14 * k, c.y + Math.cos(t * 0.37 + c.ph) * 10 * k);
        ctx.rotate(c.rot + Math.sin(t * 0.28 + c.ph) * 0.09);
        artDot(ART_GLOW.violet, 0, 0, S * 0.72, 0.24);
        drawArtSprite(A, S, A.haloA);
        /* 珠链：模拟管水母一长串发光的个员 */
        for (let i = 0; i < 11; i++) {
          const fr = i / 10;
          const bx = (-0.300 + Math.sin(t * 0.6 + fr * 4.2 + c.ph) * 0.085 + fr * 0.065) * S;
          const by = (0.350 + fr * 0.50 + Math.sin(t * 0.9 + fr * 6 + c.ph) * 0.022) * S;
          const tw = 0.5 + 0.5 * Math.sin(t * 1.8 + fr * 7 + c.ph);
          artDot(i % 3 === 0 ? ART_GLOW.pink : ART_GLOW.cyan, bx, by, S * (0.056 - 0.030 * fr), 0.22 + 0.58 * tw);
        }
        ctx.restore();
        break;
      }
      case 'vampire': {
        const A = ART.vampire;
        if (!A || !A.sprite) break;
        const S = c.size * 3.45;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 0.5 + c.ph) * 8 * k);
        ctx.rotate(Math.sin(t * 0.42 + c.ph) * 0.08 + sh * Math.sin(t * 5) * 0.025);
        ctx.scale(c.dir, 1);
        const br = 1 + 0.055 * Math.sin(t * 0.95 + c.ph);
        ctx.scale(1 / br, br);
        artDot(ART_GLOW.red, 0, 0, S * 0.60, 0.20);
        drawArtSprite(A, S, A.haloA);
        ctx.restore();
        break;
      }
      case 'angler': {
        const A = ART.angler;
        if (!A || !A.sprite) break;
        const S = c.size * 3.55;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 0.7 + c.ph) * 6 * k);
        ctx.rotate(Math.sin(t * 0.5 + c.ph) * 0.05 + sh * Math.sin(t * 6) * 0.02);
        ctx.scale(c.dir, 1);
        const lb = 0.5 + 0.5 * Math.sin(t * 2.0 + c.ph);
        const lx = S * 0.30, ly = -S * 0.265;
        artDot(ART_GLOW.amber, lx, ly, S * 0.40 + S * 0.05 * lb, 0.42 + 0.24 * lb);
        drawArtSprite(A, S, A.haloA);
        artDot(ART_GLOW.amber, lx, ly, S * 0.17, 0.55 + 0.35 * lb);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,247,220,' + (0.72 + 0.24 * lb).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(lx, ly, Math.max(1.3, S * 0.020), 0, TAU);
        ctx.fill();
        ctx.restore();
        ctx.restore();
        break;
      }
      case 'gulper': {
        const A = ART.gulper;
        if (!A || !A.sprite) break;
        const S = c.len * 1.24;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 0.55 + c.ph) * 10 * k);
        ctx.rotate(Math.sin(t * 0.6 + c.ph) * 0.07 + sh * Math.sin(t * 5) * 0.02);
        ctx.scale(c.dir, 1);
        ctx.scale(1, 1 + 0.045 * Math.sin(t * 1.05 + c.ph));
        artDot(ART_GLOW.violet, 0, 0, S * 0.60, 0.15);
        drawArtSprite(A, S, A.haloA);
        const tb = 0.5 + 0.5 * Math.sin(t * 1.8 + c.ph);
        artDot(ART_GLOW.red, -S * 0.34, S * 0.30, S * 0.11 + S * 0.03 * tb, 0.48 + 0.34 * tb);
        ctx.restore();
        break;
      }
      case 'dumbo': {
        const A = ART.dumbo;
        if (!A || !A.sprite) break;
        const S = c.size * 3.65;
        ctx.save();
        ctx.translate(c.x + Math.sin(t * 0.42 + c.ph) * 10 * k, c.y + Math.cos(t * 0.55 + c.ph) * 8 * k);
        ctx.rotate(Math.sin(t * 0.58 + c.ph) * 0.08);
        ctx.scale(c.dir, 1);
        ctx.scale(1, 1 + 0.05 * Math.sin(t * 1.05 + c.ph));
        drawArtSprite(A, S, A.haloA);
        ctx.restore();
        break;
      }
      case 'tripod': {
        const A = ART.tripod;
        if (!A || !A.sprite) break;
        const S = c.size * 3.35;
        ctx.save();
        ctx.translate(c.x + Math.sin(t * 0.45 + c.ph) * 7 * k, c.y + Math.sin(t * 0.8 + c.ph) * 5 * k);
        ctx.rotate(Math.sin(t * 0.36 + c.ph) * 0.04);
        ctx.scale(c.dir, 1);
        drawArtSprite(A, S, A.haloA);
        ctx.restore();
        break;
      }
      case 'snailfish': {
        const A = ART.snailfish;
        if (!A || !A.sprite) break;
        const S = c.size * 3.55;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 0.72 + c.ph) * 8 * k);
        ctx.rotate(Math.sin(t * 0.6 + c.ph) * 0.07 + sh * Math.sin(t * 5) * 0.02);
        ctx.scale(c.dir, 1);
        ctx.scale(1.14, 1 + 0.05 * Math.sin(t * 1.25 + c.ph));
        drawArtSprite(A, S, A.haloA);
        ctx.restore();
        break;
      }
      case 'amphipod': {
        const A = ART.amphipod;
        if (!A || !A.sprite) break;
        for (let i = 0; i < c.fish.length; i++) {
          const f = c.fish[i];
          const fx = c.x + c.dir * (f.ox + Math.sin(t * 0.9 + f.ph) * 10 * k);
          const fy = c.y + f.oy + Math.sin(t * 1.3 + f.ph * 1.6) * 6 * k;
          const cs = f.cs || 1;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(f.tilt + Math.sin(t * 2.2 + f.ph) * 0.28);
          ctx.scale(c.dir, 1);
          ctx.scale(cs, cs);
          ctx.globalAlpha = a0 * (0.78 + 0.18 * (0.5 + 0.5 * Math.sin(t * 2 + f.ph)));
          drawArtSprite(A, f.l * 2.15, A.haloA * 0.85);
          ctx.restore();
        }
        break;
      }
    }
  }

  /* ============ 随机偶遇调度 ============ */
  function spawnCreature (sp, opts) {
    opts = opts || {};
    const k = viewK();
    const dir = opts.dir || (Math.random() < 0.5 ? -1 : 1);
    const c = {
      id: sp.id, sp: sp, slot: sp.slot, dir: dir, k: k,
      ph: opts.ph != null ? opts.ph : rand(0, TAU),
      age: opts.age || 0, fadeIn: 1.8, dur: 30, startle: 0,
      x: lw * 0.5, y: lh * 0.5, vx: 0, vy: 0, par: 0.16, half: 120 * k,
      size: 44 * k, sway: 14 * k
    };
    switch (sp.id) {
      case 'sardine': {
        c.dur = 260; c.fadeIn = 1.2; c.par = 0.2; c.half = 170 * k;
        c.y = lh * rand(0.12, 0.82); c.vx = dir * rand(32, 46) * k;
        c.x = dir > 0 ? -c.half : lw + c.half;
        const n = Math.round(rand(11, 16));
        c.fish = [];
        for (let i = 0; i < n; i++) c.fish.push({ ox: rand(-88, 84) * k, oy: rand(-38, 38) * k, l: rand(19, 27) * k, ph: rand(0, TAU), sp: rand(5.8, 8.4), tilt: rand(-0.10, 0.10), bright: Math.random() });
        break;
      }
      case 'manta': {
        c.size = rand(126, 156) * k; c.half = c.size * 1.15;
        c.y = lh * rand(0.24, 0.56); c.vx = dir * rand(38, 50); c.dur = 260; c.fadeIn = 1.6; c.par = 0.22;
        c.x = dir > 0 ? -c.half : lw + c.half;
        c.flapSpeed = rand(1.15, 1.5);
        break;
      }
      case 'turtle': {
        c.size = rand(38, 47) * k; c.half = c.size * 2.6;
        c.y = lh * rand(0.22, 0.68); c.vx = dir * rand(30, 40); c.dur = 260; c.fadeIn = 1.6; c.par = 0.2;
        c.x = dir > 0 ? -c.half : lw + c.half;
        break;
      }
      case 'moonjelly': {
        c.size = rand(40, 58) * k; c.pal = JELLY_PAL.moon; c.dur = rand(24, 32); c.fadeIn = 2.6; c.par = 0.12;
        c.x = lw * rand(0.14, 0.86); c.y = lh * rand(0.22, 0.76); c.vx = rand(-6, 6); c.vy = rand(-7, 3);
        c.sway = 16 * k; c.pulseSpeed = rand(1.0, 1.3); c.half = c.size * 3.2;
        break;
      }
      case 'lanternfish': {
        c.dur = 260; c.fadeIn = 1.2; c.par = 0.2; c.half = 150 * k;
        c.y = lh * rand(0.22, 0.80); c.vx = dir * rand(36, 50) * k;
        c.x = dir > 0 ? -c.half : lw + c.half;
        const n = Math.round(rand(9, 13));
        c.fish = [];
        for (let i = 0; i < n; i++) c.fish.push({ ox: rand(-72, 70) * k, oy: rand(-30, 30) * k, l: rand(19, 25) * k, ph: rand(0, TAU), sp: rand(6.5, 9.5), tilt: rand(-0.12, 0.12), bright: Math.random() });
        break;
      }
      case 'siphonophore': {
        c.len = rand(230, 330) * k; c.rot = rand(-0.55, 0.55); c.dur = rand(24, 32); c.fadeIn = 2.4; c.par = 0.1; c.half = c.len * 0.85;
        c.x = lw * rand(0.18, 0.82); c.y = lh * rand(0.30, 0.72); c.vx = rand(-6, 6); c.vy = rand(-7, -2);
        break;
      }
      case 'vampire': {
        c.size = rand(44, 58) * k; c.dur = rand(26, 34); c.fadeIn = 2.2; c.par = 0.1; c.half = c.size * 2.6;
        c.x = lw * rand(0.16, 0.84); c.y = lh * rand(0.30, 0.70); c.vx = rand(-6, 6); c.vy = rand(-5, 3);
        break;
      }
      case 'atolla': {
        c.size = rand(34, 50) * k; c.pal = JELLY_PAL.atolla; c.dur = rand(26, 34); c.fadeIn = 2.4; c.par = 0.12;
        c.x = lw * rand(0.16, 0.84); c.y = lh * rand(0.24, 0.74); c.vx = rand(-6, 6); c.vy = rand(-6, 3);
        c.sway = 14 * k; c.pulseSpeed = rand(0.9, 1.2); c.half = c.size * 3.2;
        break;
      }
      case 'angler': {
        c.size = rand(52, 66) * k; c.half = c.size * 2.2;
        c.y = lh * rand(0.44, 0.72); c.vx = dir * rand(20, 28) * k; c.dur = 300; c.fadeIn = 1.6; c.par = 0.18;
        c.x = dir > 0 ? -c.half : lw + c.half;
        break;
      }
      case 'gulper': {
        c.len = rand(310, 380) * k; c.half = c.len * 0.78;
        c.y = lh * rand(0.36, 0.66); c.vx = dir * rand(26, 36) * k; c.dur = 320; c.fadeIn = 1.8; c.par = 0.18;
        c.x = dir > 0 ? -c.half : lw + c.half;
        break;
      }
      case 'dumbo': {
        c.size = rand(42, 54) * k; c.dur = rand(26, 34); c.fadeIn = 2.2; c.par = 0.1; c.half = c.size * 2.8;
        c.x = lw * rand(0.16, 0.84); c.y = lh * rand(0.28, 0.70); c.vx = rand(-5, 5); c.vy = rand(-8, -2);
        break;
      }
      case 'tripod': {
        c.size = rand(48, 60) * k; c.dur = rand(26, 34); c.fadeIn = 2.2; c.par = 0.14; c.half = c.size * 2.4;
        c.x = lw * rand(0.18, 0.82); c.y = lh * rand(0.46, 0.62); c.vx = rand(-5, 5); c.vy = rand(-2, 2);
        break;
      }
      case 'snailfish': {
        c.size = rand(44, 56) * k; c.half = c.size * 2.6;
        c.y = lh * rand(0.26, 0.70); c.vx = dir * rand(26, 36) * k; c.dur = 260; c.fadeIn = 1.8; c.par = 0.18;
        c.x = dir > 0 ? -c.half : lw + c.half;
        break;
      }
      case 'hadaljelly': {
        c.size = rand(38, 52) * k; c.pal = JELLY_PAL.hadal; c.dur = rand(26, 34); c.fadeIn = 2.4; c.par = 0.12;
        c.x = lw * rand(0.16, 0.84); c.y = lh * rand(0.24, 0.72); c.vx = rand(-6, 6); c.vy = rand(-6, 3);
        c.sway = 14 * k; c.pulseSpeed = rand(0.8, 1.05); c.half = c.size * 3.2;
        break;
      }
      case 'amphipod': {
        c.dur = 320; c.fadeIn = 1.4; c.par = 0.18; c.half = 115 * k;
        c.y = lh * rand(0.30, 0.76); c.vx = dir * rand(18, 26) * k;
        c.x = dir > 0 ? -c.half : lw + c.half;
        const n = Math.round(rand(6, 8));
        c.fish = [];
        for (let i = 0; i < n; i++) c.fish.push({ ox: rand(-48, 48) * k, oy: rand(-34, 34) * k, l: rand(17, 23) * k, ph: rand(0, TAU), cs: rand(0.7, 1.3), tilt: rand(-0.5, 0.5) });
        break;
      }
    }
    if (opts.x != null) c.x = opts.x;
    if (opts.y != null) c.y = opts.y;
    if (opts.size) c.size = opts.size;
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
    /* —— 偶遇节拍：每隔几秒判定一次，可能遇见，也可能空手 —— */
    if (autoEncounter) {
      encTimer -= dt;
      if (encTimer <= 0) {
        encTimer = rand(4.4, 8.8);
        tryAutoSpawn(meters);
      }
    }
    /* 刚进入新的海层时，把下一次判定稍微提前：新深度更容易“有新东西” */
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
      const aOut = 1 - smoothstep(c.dur - 2.4, c.dur, c.age);
      const alpha = aIn * aOut * smoothstep(0.0, 0.30, fit);
      const outX = c.x < -c.half - 40 || c.x > lw + c.half + 40;
      const outY = c.y < -c.half * 1.8 - 220 || c.y > lh + c.half * 1.8 + 220;
      if (c.age >= c.dur || outX || outY || fit <= 0.0005) { creatures.splice(i, 1); continue; }
      if (alpha <= 0.004) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = 'source-over';
      drawCreatureArt(c, t);
      ctx.restore();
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

    /* —— 水面随机景物：冰山 / 帆船 / 渔船 / 灯塔 / 浮标 / 海鸥 —— */
    drawSurfaceScene(dt, t, p);

    /* —— 海雪：始终存在，越深越暗 —— */
    const snowDim = 1 - 0.45 * smoothstep(0.25, 0.85, p);
    for (let i = 0; i < snow.length; i++) {
      const s = snow[i];
      s.y += s.vy * dt - dScroll * s.z * 0.65;
      s.x += (Math.sin(t * 0.45 + s.ph) * s.sw + s.vx) * dt;
      if (s.y > lh + 6) s.y -= lh + 12;
      if (s.y < -6) s.y += lh + 12;
      if (s.x > lw + 6) s.x -= lw + 12;
      if (s.x < -6) s.x += lw + 12;
      const a = s.a * snowDim * (0.72 + 0.28 * Math.sin(t * 0.8 + s.ph));
      if (a <= 0.005) continue;
      ctx.fillStyle = 'rgba(232,236,224,' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }

    /* —— 气泡：只在海面附近 —— */
    const bubFade = 1 - smoothstep(0.045, 0.135, p);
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
        let a = (0.10 + 0.50 * tw * tw) * sparkFade * (0.50 + glowBoost * 0.50) + s.flare * 0.6 + glowBoost * 0.08 * tw;
        if (a <= 0.012) continue;
        a = Math.min(1, a);
        const Rr = s.r * 7;
        ctx.globalAlpha = a * 0.85;
        ctx.drawImage(SPARK_SPRITES[s.ci], s.x - Rr, s.y - Rr, Rr * 2, Rr * 2);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(236,244,236,' + (a * 0.78).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0.6, s.r * 0.55), 0, TAU); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    /* —— 按当前深度随机偶遇的海洋生物 —— */
    stepCreatures(dt, t, meters, dScroll);

    /* —— 点击声呐涟漪 —— */
    drawRings(dt);
  }

  /* ---------- 三、主循环：深度平滑、深度计、着色器与粒子 ---------- */
  resizeBG();
  seedLife();
  buildSurfaceScene();
  window.__oceanSurface = {
    state: function () {
      return { base: surfBase, warm: surfWarm, sunX: surfSunX, items: surfaceItems.map(function (i) { return i.kind; }), gulls: surfaceGulls.length, art: Object.keys(SURF_ARTS), artReady: !!artReadyAt };
    },
    rebuild: function (opts) {
      opts = opts || {};
      if (typeof opts.base === 'number') surfBase = opts.base;
      if (typeof opts.warm === 'number') surfWarm = opts.warm;
      if (typeof opts.sunX === 'number') surfSunX = opts.sunX;
      buildSurfaceScene(opts.spec || null);
    }
  };

  function onResize () {
    resizeBG();
    measureScroll();
    /* 手机地址栏显隐只改变高度：不重新撒粒子，避免闪烁；宽度变化或高度大幅变化时才重排 */
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    const reseed = Math.abs(w - lw) > 2 || Math.abs(h - lh) > 150 || !snow.length;
    sizeLife();
    if (reseed) seedLife();
  }
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', function () { setTimeout(onResize, 180); }, { passive: true });

  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    const tg = e.target;
    if (tg && tg.closest && tg.closest('a,button,input,textarea,select,label,.card,.modal,.nav,.about-card,.search,.toast')) return;
    rings.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (rings.length > 4) rings.shift();
    for (let i = 0; i < sparks.length; i++) {
      const dx = sparks[i].x - e.clientX, dy = sparks[i].y - e.clientY;
      if (dx * dx + dy * dy < 190 * 190) sparks[i].flare = 1;
    }
    startleCreatures(e.clientX, e.clientY, 300);
  }, { passive: true });

  let initP = 0;
  try {
    initP = Math.min(1, Math.max(0, (window.scrollY || 0) / Math.max(1, docEl.scrollHeight - window.innerHeight)));
  } catch (e) { initP = 0; }
  let smoothP = initP;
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

    /* 帧率自适应：每 40 帧统计一次真实帧间隔，动态调整海面着色器分辨率 */
    if (rawDt > 0 && rawDt < 0.25) { perfAcc += rawDt; perfN++; }
    if (perfN >= 40) {
      const avg = perfAcc / perfN; perfAcc = 0; perfN = 0;
      if (avg > 0.026 && renderScale > 0.62) {
        renderScale = Math.max(0.62, renderScale * 0.86);
        resizeBG();
      } else if (avg < 0.0165 && renderScale < 1) {
        renderScale = Math.min(1, renderScale * 1.08);
        resizeBG();
      }
    }

    const sy = window.scrollY || window.pageYOffset || 0;
    const maxScroll = docMaxScroll;
    const targetP = Math.min(1, Math.max(0, sy / maxScroll));
    if (reduceMotion) smoothP = targetP;
    else smoothP += (targetP - smoothP) * (1 - Math.exp(-dt * 4.6));
    if (Math.abs(targetP - smoothP) < 0.0002) smoothP = targetP;

    const dScroll = sy - lastScroll;
    lastScroll = sy;
    glowBoost = Math.min(1, glowBoost + Math.min(0.25, Math.abs(dScroll) * 0.0035));
    glowBoost *= Math.exp(-dt * 1.8);

    const meters = depthAt(smoothP);

    /* WebGL 海面 */
    if (oceanReady) {
      if (uTime) gl.uniform1f(uTime, tSec);
      if (uDepth) gl.uniform1f(uDepth, smoothP);
      if (uSurf0) gl.uniform1f(uSurf0, surfBase);
      if (uWarm) gl.uniform1f(uWarm, surfWarm);
      if (uSunx) gl.uniform1f(uSunx, surfSunX);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* 粒子层 */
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
  const heroCount   = $('heroCount');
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
  function showToast (msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3000);
  }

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
      '<article class="card" data-id="' + esc(it.id) + '" data-glass="' + esc(it.glass || 'prism') + '" style="--i:' + (i % 9) + '" tabindex="0" role="button" aria-label="打开灵感：' + esc(it.title) + '">' +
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
    const hlsUrl = it.video;
    const fallbackUrl = it.videoFallback || '';
    let hls = null;
    let fallback = false;
    let mediaRetried = false;
    let netRetried = false;
    let destroyed = false;
    let nativeMode = false;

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
        function switchToFallback (text) {
      if (fallback || destroyed) return;
      fallback = true;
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
        capLevelToPlayerSize: true,       /* 清晰度不超过播放器实际像素 */
        abrEwmaDefaultEstimate: 420000,   /* 保守的初始带宽估计 */
        abrBandWidthFactor: 0.82,         /* 降档留 18% 余量，弱网优先不卡 */
        abrBandWidthUpFactor: 0.58,       /* 升档要求约 1.7 倍余量，避免反复横跳 */
        maxBufferLength: 10,
        maxMaxBufferLength: 24,
        maxBufferSize: 2400000,           /* 约 2.4 MB：高清档只预取 ~13 秒，弱网低码率档可攒到 24 秒 */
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
        if (!destroyed) setOverlay('缓冲中… 网络较慢时会自动降低清晰度');
      });
      function updateLevelBadge (idx) {
        if (!hls || !hls.levels || !hls.levels[idx]) return;
        const h = levelHeight(hls.levels[idx].height || 0);
        setBadge('自动画质 · ' + h + 'P', h <= 240);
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

  [$('heroRandom'), $('navRandom')].forEach(function (btn) {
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
    if (e.key === '/' && modal.hidden && tag !== 'INPUT' && tag !== 'TEXTAREA') {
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
  heroCount.textContent = INSPIRATIONS.length;
  renderChips();
  renderGrid();
  updateFavUI();
  syncFromLocation();
})();

/* ============================================================
   六、视觉层延后启动：先让首屏的 HTML / CSS 完成绘制，再编译 WebGL 着色器、
   构建精灵并启动海面与液态玻璃循环，避免重型初始化卡住首屏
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
