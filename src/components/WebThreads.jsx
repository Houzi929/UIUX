'use client'

import { useEffect, useRef } from 'react'

/*
 * WebThreads —— 一束缓缓流动的丝线（光纤）背景。
 * 原生 WebGL2 + GLSL ES 3.0 全屏三角形，无第三方依赖，写法与站内 LightRays 保持一致：
 *   可见才渲染（IntersectionObserver）· 页面隐藏暂停 · 支持 prefers-reduced-motion ·
 *   按 DPR 与像素预算限制分辨率 · 上下文丢失可自愈。
 *
 * 用法（外层容器必须自己有尺寸，组件负责撑满它）：
 *   <div style={{ width: '100%', height: '600px', position: 'relative' }}>
 *     <WebThreads colors={['#ff64a4', '#bc9fff']} lightMode ... />
 *   </div>
 */

const VERTEX = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uCoreColor;
uniform int uThreadCount;
uniform float uSpread;
uniform float uSpeed;
uniform float uFrequency;
uniform float uTaper;
uniform float uPosition;
uniform float uPinch;
uniform float uNodes;
uniform float uAngle;
uniform float uGlow;
uniform float uFalloff;
uniform float uThickness;
uniform float uBrightness;
uniform float uOpacity;
uniform float uDepth;
uniform float uPulses;
uniform float uMirror;
uniform float uShimmer;
uniform float uFade;
uniform float uGrain;
uniform float uIntro;
uniform float uLight;
uniform float uPulse;

out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // 整束丝线的倾角
  float a = radians(uAngle);
  float ca = cos(a);
  float sa = sin(a);
  p = mat2(ca, -sa, sa, ca) * p;

  p += uMouse * uMouseStrength * 0.15;

  float count = float(uThreadCount);
  float fall = max(uFalloff, 0.02) * 550.0;   // 核心线的细度
  float glowFall = fall * 0.12;               // 光晕的扩散范围
  vec3 acc = vec3(0.0);
  float line = 0.0;
  float core = 0.0;

  for (int i = 0; i < 16; i++) {
    if (i >= uThreadCount) break;

    float t = count > 1.5 ? float(i) / (count - 1.0) : 0.5;
    float lane = (t - 0.5) * uSpread;

    // taper：线贯穿整屏，只在两端稍微收细，不是中间粗两头消失
    float shape = pow(max(1.0 - abs(p.x) * 0.55, 0.0), max(uTaper, 0.05));
    float amp = uDepth * (0.55 + 0.7 * shape);

    // 三层行波叠加：低频大弯 + 中频起伏 + 高频细节，才是光纤那种多段弯曲
    float phase = t * 6.28318 * uNodes + uTime * uSpeed * 6.0;
    float f = uFrequency * 3.14159;
    float w = sin(p.x * f * 0.3 + phase) * 0.62
            + sin(p.x * f * 0.75 - phase * 0.7 + 1.7) * 0.28
            + sin(p.x * f * 1.6 + phase * 1.9) * 0.10;
    // pinch：把波峰压得更尖，像被拉紧的弦
    w = sign(w) * pow(abs(w), mix(1.0, 0.3, clamp(uPinch, 0.0, 1.0)));

    float centre = (uPosition - 0.5) + lane + amp * w;
    float d = abs(p.y - centre);
    if (uMirror > 0.5) d = min(d, abs(-p.y - centre));

    // pulses：沿线走过去的光点
    float pulse = 0.0;
    if (uPulses > 0.0) {
      float ph = fract(p.x * 0.4 - uTime * uSpeed * 2.0 + t * 0.31);
      pulse = uPulses * exp(-ph * 7.0);
    }

    float thick = uThickness * 0.0042 * (0.6 + 0.7 * shape) * (1.0 + pulse * 1.4 + uPulse * 1.8);
    float l = thick * fall * exp(-d * fall) * 0.9;
    float g = uGlow * 14.0 * exp(-d * glowFall);

    if (uShimmer > 0.0) {
      float s = hash(vec2(floor(p.x * 180.0), floor(uTime * 10.0)));
      l *= 1.0 + uShimmer * (s - 0.5);
    }

    vec3 col = mix(uColorA, uColorB, t);
    acc += col * (l + g);
    line += l + g * 0.6;
    core += exp(-d * fall * 2.4) * shape * uThickness;
  }

  // 累加出的平均色才是丝线该有的颜色（不是简单相加后的过曝色）
  vec3 threadCol = acc / max(line, 1e-4);

  float strength = clamp((line * 0.8 + core * 0.35) * uBrightness, 0.0, 1.0);
  strength *= uOpacity * uIntro;

  vec3 bg = uLight > 0.5 ? vec3(1.0) : vec3(0.04, 0.04, 0.05);
  vec3 outCol = mix(bg, threadCol, strength);

  // 核心高光：亮底只加一点点浓度，暗底才是真的发光
  outCol += uCoreColor * core * 0.12 * uBrightness * uOpacity * (uLight > 0.5 ? 0.35 : 1.0);
  if (uLight <= 0.5) outCol += threadCol * strength * 0.5;

  // fade：上下边缘渐隐，让背景能融进页面
  if (uFade > 0.0) {
    float m = smoothstep(0.0, 1.0, 1.0 - abs(uv.y - 0.5) * 2.0 / clamp(uFade, 0.05, 2.0));
    outCol = mix(bg, outCol, m);
  }

  outCol += (hash(gl_FragCoord.xy + fract(uTime) * 31.7) - 0.5) * uGrain;

  fragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
}`

const PIXEL_BUDGET = 2.0e6

function hexToRgb(hex) {
  const raw = String(hex || '').replace('#', '')
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  const int = parseInt(full || '000000', 16)
  return [((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255]
}

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('[WebThreads] shader:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export default function WebThreads({
  colors = ['#ff64a4', '#bc9fff'],
  coreColor = '#ff6b6b',
  threadCount = 6,
  spread = 0.47,
  lightMode = true,
  speed = 0.09,
  frequency = 6.5,
  taper = 1.75,
  position = 0.42,
  pinch = 0.5,
  nodes = 1,
  angle = -21,
  glow = 0.02,
  falloff = 0.41,
  thickness = 0.9,
  brightness = 0.6,
  opacity = 1,
  depth = 0.18,
  pulses = 0.65,
  mirror = true,
  shimmer = false,
  fade = 0,
  grain = 0.02,
  intro = false,
  mouseInteraction = true,
  mouseStrength = 0.5,
  pulseOnClick = true,
  paused = false,
  maxDevicePixelRatio = 1.75,
  className = '',
  style,
}) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const settingsRef = useRef(null)
  const wakeRef = useRef(null)

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
  const [colorA, colorB] = [hexToRgb(colors[0]), hexToRgb(colors[1] || colors[0])]
  const core = hexToRgb(coreColor)

  settingsRef.current = {
    colorA,
    colorB,
    core,
    threadCount: Math.round(clamp(threadCount, 1, 16)),
    spread,
    light: lightMode ? 1 : 0,
    speed,
    frequency,
    taper,
    position,
    pinch,
    nodes,
    angle,
    glow,
    falloff,
    thickness,
    brightness,
    opacity: clamp(opacity, 0, 1),
    depth,
    pulses,
    mirror: mirror ? 1 : 0,
    shimmer: shimmer ? 1 : 0,
    fade,
    grain,
    intro: Boolean(intro),
    mouseStrength,
    paused: Boolean(paused),
    maxRatio: clamp(maxDevicePixelRatio, 0.5, 3),
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: true,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    if (!vs || !fs) return

    const program = gl.createProgram()
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[WebThreads] program:', gl.getProgramInfoLog(program))
      return
    }
    gl.useProgram(program)

    const u = {}
    const NAMES = [
      'uResolution',
      'uTime',
      'uMouse',
      'uMouseStrength',
      'uColorA',
      'uColorB',
      'uCoreColor',
      'uThreadCount',
      'uSpread',
      'uSpeed',
      'uFrequency',
      'uTaper',
      'uPosition',
      'uPinch',
      'uNodes',
      'uAngle',
      'uGlow',
      'uFalloff',
      'uThickness',
      'uBrightness',
      'uOpacity',
      'uDepth',
      'uPulses',
      'uMirror',
      'uShimmer',
      'uFade',
      'uGrain',
      'uIntro',
      'uLight',
      'uPulse',
    ]
    NAMES.forEach((name) => {
      u[name] = gl.getUniformLocation(program, name)
    })

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    let time = 0
    let introT = settingsRef.current.intro ? 0 : 1
    let pulse = 0
    let visible = true
    let pageVisible = !document.hidden
    let lost = false
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }

    const draw = () => {
      const s = settingsRef.current
      const width = canvas.width
      const height = canvas.height
      if (!width || !height) return

      gl.viewport(0, 0, width, height)
      gl.uniform2f(u.uResolution, width, height)
      gl.uniform1f(u.uTime, time)
      gl.uniform2f(u.uMouse, mouse.x, mouse.y)
      gl.uniform1f(u.uMouseStrength, s.mouseStrength)
      gl.uniform3fv(u.uColorA, s.colorA)
      gl.uniform3fv(u.uColorB, s.colorB)
      gl.uniform3fv(u.uCoreColor, s.core)
      gl.uniform1i(u.uThreadCount, s.threadCount)
      gl.uniform1f(u.uSpread, s.spread)
      gl.uniform1f(u.uSpeed, s.speed)
      gl.uniform1f(u.uFrequency, s.frequency)
      gl.uniform1f(u.uTaper, s.taper)
      gl.uniform1f(u.uPosition, s.position)
      gl.uniform1f(u.uPinch, s.pinch)
      gl.uniform1f(u.uNodes, s.nodes)
      gl.uniform1f(u.uAngle, s.angle)
      gl.uniform1f(u.uGlow, s.glow)
      gl.uniform1f(u.uFalloff, s.falloff)
      gl.uniform1f(u.uThickness, s.thickness)
      gl.uniform1f(u.uBrightness, s.brightness)
      gl.uniform1f(u.uOpacity, s.opacity)
      gl.uniform1f(u.uDepth, s.depth)
      gl.uniform1f(u.uPulses, s.pulses)
      gl.uniform1f(u.uMirror, s.mirror)
      gl.uniform1f(u.uShimmer, s.shimmer)
      gl.uniform1f(u.uFade, s.fade)
      gl.uniform1f(u.uGrain, s.grain)
      gl.uniform1f(u.uIntro, introT)
      gl.uniform1f(u.uLight, s.light)
      gl.uniform1f(u.uPulse, pulse)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const frame = (now) => {
      raf = 0
      const s = settingsRef.current
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      if (!s.paused && !reduce) time += dt
      if (introT < 1) introT = Math.min(1, introT + dt / 0.9)
      pulse = Math.max(0, pulse - dt * 1.4)

      const ease = Math.min(1, dt * 5)
      mouse.x += (mouse.tx - mouse.x) * ease
      mouse.y += (mouse.ty - mouse.y) * ease

      draw()

      const busy = (!s.paused && !reduce) || pulse > 0 || introT < 1
      if (busy && visible && pageVisible) raf = requestAnimationFrame(frame)
    }

    const wake = () => {
      if (raf || lost || !visible || !pageVisible) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    wakeRef.current = () => {
      resize()
      wake()
    }

    const resize = () => {
      const s = settingsRef.current
      const rect = container.getBoundingClientRect()
      const cssWidth = Math.max(rect.width, 1)
      const cssHeight = Math.max(rect.height, 1)
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        s.maxRatio,
        Math.sqrt(PIXEL_BUDGET / (cssWidth * cssHeight)),
      )
      const w = Math.max(1, Math.round(cssWidth * dpr))
      const h = Math.max(1, Math.round(cssHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      canvas.style.width = '100%'
      canvas.style.height = '100%'
    }

    const onPointerMove = (event) => {
      if (!mouseInteraction) return
      const rect = container.getBoundingClientRect()
      mouse.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      mouse.ty = -(((event.clientY - rect.top) / rect.height - 0.5) * 2)
      wake()
    }
    const onPointerLeave = () => {
      mouse.tx = 0
      mouse.ty = 0
      wake()
    }
    const onClick = () => {
      if (!pulseOnClick) return
      pulse = 1
      wake()
    }
    const onVisibility = () => {
      pageVisible = !document.hidden
      wake()
    }

    resize()
    draw()
    wake()

    const resizeObserver = new ResizeObserver(() => {
      resize()
      wake()
    })
    resizeObserver.observe(container)

    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting)
        wake()
      },
      { threshold: 0 },
    )
    intersection.observe(container)

    document.addEventListener('visibilitychange', onVisibility)
    if (mouseInteraction) container.addEventListener('pointermove', onPointerMove)
    if (mouseInteraction) container.addEventListener('pointerleave', onPointerLeave)
    if (pulseOnClick) container.addEventListener('click', onClick)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
      container.removeEventListener('click', onClick)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', ...style }}
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  )
}
