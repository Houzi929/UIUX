// ============================================================================
// 版权水印核心模块（纯 Node + sharp，无需 Python / OpenCV）
//
// 三层水印，不影响正常浏览观感：
//  1) 亮度自适应平铺文字：按背景低频亮度决定明暗方向（亮区压暗、暗区提亮），
//     恒定约 26/255 的对比差，白底与黑底页面都能隐约看到名字 + 邮箱；
//     不引入彩色、不遮挡内容，裁剪、压缩、截图后仍在，可放大对比度举证。
//  2) Patchwork 盲水印：按固定种子在 8x8 块内选两组像素，
//     用「组均值差的正负」编码 1 bit，重复嵌入 + 多数投票。
//     块均值属于低频信息，对 WebP 有损压缩比 LSB 稳健得多。
//  3) EXIF 版权元数据：写入 Copyright / Artist 字段，声明权属。
//
// 用法：
//   npm run watermark            给 public/assets 下所有图片加水印
//   npm run watermark:check      提取并验证水印（举证工具）
// ============================================================================
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

// 水印内容：姓名 + 邮箱（用户指定）
export const OWNER = '吴元畅 WU YUANCHANG'
export const EMAIL = '326099685@qq.com'
export const SITE = 'https://uiuxzp.netlify.app/'
export const VISIBLE_TEXT = `${OWNER}  ·  ${EMAIL}`
export const WATERMARK_TEXT = `${OWNER} · ${EMAIL} · © 2026 All rights reserved`
export const WATERMARK_KEY = 'wyc-portfolio-wm-v1'

// 可见水印的对比强度（0-255）。26 ≈ 10%，正常观看距离下很淡但白底/黑底都可辨。
export const WATERMARK_CONTRAST = 26

// 盲水印载荷：长度头(16bit) + UTF-8 字节，末尾补 16bit 校验和
export function payload() {
  const body = Buffer.from(WATERMARK_TEXT, 'utf8')
  const buf = Buffer.alloc(2 + body.length + 2)
  buf.writeUInt16BE(body.length, 0)
  body.copy(buf, 2)
  let sum = 0
  for (const b of body) sum = (sum + b) & 0xffff
  buf.writeUInt16BE(sum, buf.length - 2)
  return buf
}

export function payloadBits() {
  const bytes = payload()
  const bits = []
  for (const b of bytes) for (let i = 7; i >= 0; i -= 1) bits.push((b >> i) & 1)
  return bits
}

// 固定种子的伪随机（xorshift32），保证嵌入与提取选点一致
function rng(seed) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13; s >>>= 0
    s ^= s >> 17
    s ^= s << 5; s >>>= 0
    return s / 0x100000000
  }
}

function hashKey(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// 每个 8x8 块内选两组各 8 个互不重叠的位置
function blockPositions(seed) {
  const rand = rng(seed)
  const all = Array.from({ length: 64 }, (_, i) => i)
  for (let i = all.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  return { a: all.slice(0, 8), b: all.slice(8, 16) }
}

/**
 * 把盲水印嵌入 raw RGBA 像素。
 * delta 越大越抗压缩，也越容易看出轻微噪点；12 在 WebP q80 下实测平衡。
 */
export function embedBits(raw, width, height, bits, { delta = 20, stride = 8, seed = hashKey(WATERMARK_KEY) } = {}) {
  const out = Buffer.from(raw)
  const channels = 4
  const blocksX = Math.floor(width / 8)
  const blocksY = Math.floor(height / 8)
  const pos = blockPositions(seed)
  const blockCount = blocksX * blocksY
  if (blockCount === 0) return out

  const bitAt = (idx) => bits[idx % bits.length]

  for (let by = 0; by < blocksY; by += 1) {
    for (let bx = 0; bx < blocksX; bx += 1) {
      const blockIdx = by * blocksX + bx
      // 跳块嵌入：只在部分块写入，显著降低噪点与文件体积；
      // 提取端用同样的步长，重复嵌入次数仍足够做多数投票。
      if (blockIdx % stride !== 0) continue
      const bit = bitAt(Math.floor(blockIdx / stride))
      const origin = (by * 8 * width + bx * 8) * channels
      const idx = (p) => origin + ((p >> 3) * width + (p & 7)) * channels

      let sumA = 0, sumB = 0
      for (const p of pos.a) sumA += out[idx(p)]
      for (const p of pos.b) sumB += out[idx(p)]
      const diff = sumA / 8 - sumB / 8
      const target = bit ? delta : -delta
      const adjust = (target - diff) / 2

      for (const p of pos.a) {
        const o = idx(p)
        const v = Math.max(0, Math.min(255, out[o] + adjust))
        out[o] = v; out[o + 1] = Math.max(0, Math.min(255, out[o + 1] + adjust))
        out[o + 2] = Math.max(0, Math.min(255, out[o + 2] + adjust))
      }
      for (const p of pos.b) {
        const o = idx(p)
        out[o] = Math.max(0, Math.min(255, out[o] - adjust))
        out[o + 1] = Math.max(0, Math.min(255, out[o + 1] - adjust))
        out[o + 2] = Math.max(0, Math.min(255, out[o + 2] - adjust))
      }
    }
  }
  return out
}

/** 盲提取：无需原图，多数投票还原比特 */
export function extractBits(raw, width, height, bitLength, { seed = hashKey(WATERMARK_KEY), stride = 8 } = {}) {
  const blocksX = Math.floor(width / 8)
  const blocksY = Math.floor(height / 8)
  const pos = blockPositions(seed)
  const total = blocksX * blocksY
  if (total === 0 || bitLength === 0) return []
  const votes = Array.from({ length: bitLength }, () => [0, 0])

  for (let by = 0; by < blocksY; by += 1) {
    for (let bx = 0; bx < blocksX; bx += 1) {
      const blockIdx = by * blocksX + bx
      if (blockIdx % stride !== 0) continue
      const bitIdx = Math.floor(blockIdx / stride) % bitLength
      const origin = (by * 8 * width + bx * 8) * 4
      const idx = (p) => origin + ((p >> 3) * width + (p & 7)) * 4
      let sumA = 0, sumB = 0
      for (const p of pos.a) sumA += raw[idx(p)]
      for (const p of pos.b) sumB += raw[idx(p)]
      const bit = sumA > sumB ? 1 : 0
      votes[bitIdx][bit] += 1
    }
  }
  return votes.map(([z, o]) => (o >= z ? 1 : 0))
}

export function bitsToBytes(bits) {
  const bytes = Buffer.alloc(Math.floor(bits.length / 8))
  for (let i = 0; i < bytes.length; i += 1) {
    let v = 0
    for (let j = 0; j < 8; j += 1) v = (v << 1) | (bits[i * 8 + j] || 0)
    bytes[i] = v
  }
  return bytes
}

export function decodeWatermark(bits) {
  const bytes = bitsToBytes(bits)
  if (bytes.length < 4) return null
  const len = bytes.readUInt16BE(0)
  if (len === 0 || len > bytes.length - 4) return null
  const body = bytes.subarray(2, 2 + len)
  let sum = 0
  for (const b of body) sum = (sum + b) & 0xffff
  if (sum !== bytes.readUInt16BE(2 + len)) return null
  return body.toString('utf8')
}

/**
 * 生成斜向平铺文字的「覆盖率图层」：返回整图尺寸的 raw RGBA。
 * RGB 恒为白色，A 为文字笔画覆盖率（含抗锯齿），后续由亮度自适应决定实际明暗。
 */
export async function watermarkTile(width, height) {
  const fontSize = Math.max(14, Math.round(Math.min(width, height) / 42))
  const text = VISIBLE_TEXT
  const angle = 24
  const rad = (angle * Math.PI) / 180
  // 中文按全宽、其余按 0.62 倍估算，再留 15% 余量，保证渲染宽度不小于实际
  let estimate = 0
  for (const ch of text) estimate += /[\u2e80-\uffef]/.test(ch) ? fontSize : fontSize * 0.62
  const textW = Math.ceil(estimate * 1.15)
  const textH = Math.ceil(fontSize * 1.3)
  // 瓦片尺寸取旋转后的完整包围盒，避免斜排文字被 SVG 边界裁成片段
  const boxW = Math.ceil(textW * Math.cos(rad) + textH * Math.sin(rad))
  const boxH = Math.ceil(textW * Math.sin(rad) + textH * Math.cos(rad))
  const pad = Math.round(fontSize * 0.9)
  const tw = Math.max(320, boxW) + pad * 2
  const th = Math.max(80, boxH) + pad * 2
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tw}" height="${th}">
  <text x="50%" y="50%" text-anchor="middle" dominant-baseline="central"
    font-family="Microsoft YaHei, Arial, Helvetica, sans-serif" font-size="${fontSize}"
    fill="#ffffff" transform="rotate(-${angle} ${tw / 2} ${th / 2})">${text}</text>
</svg>`
  const tile = await sharp(Buffer.from(svg)).png().toBuffer()
  const rows = Math.ceil(height / th) + 1
  const cols = Math.ceil(width / tw) + 1
  const composites = []
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      composites.push({ input: tile, left: c * tw - Math.round(tw / 3) * (r % 2), top: r * th })
    }
  }
  return sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(composites)
    .raw()
    .toBuffer()
}

/** 低频亮度图（模糊后的灰度），用于决定水印在每个位置该压暗还是提亮 */
export async function lowFrequencyLuma(rawBuf, width, height) {
  const { data, info } = await sharp(rawBuf, { raw: { width, height, channels: 4 } })
    .greyscale()
    .blur(18)
    .raw()
    .toBuffer({ resolveWithObject: true })
  return { data, channels: info.channels }
}

/**
 * 亮度自适应叠加：亮背景上让文字压暗，暗背景上让文字提亮。
 * 偏移方向由低频亮度平滑过渡，不改变色相，只做 ±contrast 的亮度微调。
 */
export function blendAdaptive(base, coverage, luma, lumaChannels, contrast = WATERMARK_CONTRAST) {
  const out = Buffer.from(base)
  const pixels = base.length / 4
  for (let i = 0; i < pixels; i += 1) {
    const a = coverage[i * 4 + 3] / 255
    if (a <= 0.002) continue
    const L = luma[i * lumaChannels]
    // 128 为分界，24 级灰度过渡带内平滑换向，避免出现明显分界线
    const s = Math.max(-1, Math.min(1, (128 - L) / 24))
    const offset = contrast * s * a
    if (offset === 0) continue
    const o = i * 4
    for (let c = 0; c < 3; c += 1) out[o + c] = Math.max(0, Math.min(255, out[o + c] + offset))
  }
  return out
}

/** 给单张图片加全部三层水印，覆盖写回原路径 */
export async function applyWatermark(file, { delta = 24, stride = 12, contrast = WATERMARK_CONTRAST } = {}) {
  const image = sharp(file)
  const meta = await image.metadata()
  const { width, height } = meta
  const base = await image.rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const w = base.info.width, h = base.info.height
  const bits = payloadBits()
  const marked = embedBits(base.data, w, h, bits, { delta, stride })
  const coverage = await watermarkTile(w, h)
  const luma = await lowFrequencyLuma(marked, w, h)
  const final = blendAdaptive(marked, coverage, luma.data, luma.channels, contrast)
  const tmp = `${file}.wm.tmp`
  await sharp(final, { raw: { width: w, height: h, channels: 4 } })
    .withMetadata({
      exif: {
        IFD0: { Copyright: `© 2026 ${OWNER}. ${EMAIL}. All rights reserved.`, Artist: OWNER },
      },
    })
    .webp({ quality: 82, effort: 5 })
    .toFile(tmp)
  fs.renameSync(tmp, file)
  return { width, height, bits: bits.length }
}

/** 提取并校验单张图片的水印（举证工具） */
export async function inspectWatermark(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const bits = payloadBits()
  const got = extractBits(data, info.width, info.height, bits.length, { stride: 12 })
  const text = decodeWatermark(got)
  let correct = 0
  for (let i = 0; i < bits.length; i += 1) if (got[i] === bits[i]) correct += 1
  const meta = await sharp(file).metadata()
  return {
    file,
    size: `${info.width}x${info.height}`,
    accuracy: `${((correct / bits.length) * 100).toFixed(1)}%`,
    text,
    copyright: meta.exif ? 'EXIF 已写入' : '无 EXIF',
  }
}
