// 水印命令入口：npm run watermark / npm run watermark:check
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { applyWatermark, inspectWatermark, payloadBits, decodeWatermark, extractBits } from './watermark.mjs'

const ROOT = path.resolve(process.cwd())
const ASSETS = path.join(ROOT, 'public', 'assets')
const mode = process.argv[2] || 'embed'

// 无引用的遗留文件，线上保持无水印，避免每次重建产生无意义差异
const SKIP = new Set(['hero-poster.webp'])

function listImages() {
  const out = []
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name)
      if (e.isDirectory()) walk(p)
      else if (/\.webp$/i.test(e.name) && !SKIP.has(e.name)) out.push(p)
    }
  }
  walk(ASSETS)
  return out.sort()
}

if (mode === 'check') {
  const target = process.argv[3]
  const files = target ? [target] : listImages().slice(0, 6)
  for (const f of files) {
    const r = await inspectWatermark(f)
    console.log(`${path.relative(ROOT, r.file)}  ${r.size}  比特正确率 ${r.accuracy}  ${r.copyright}`)
    console.log(`   提取内容: ${r.text ?? '校验失败（水印不存在或已被破坏）'}`)
  }
} else if (mode === 'attack') {
  // 模拟盗用常见处理：缩放 + 二次压缩 + 裁剪，验证水印是否仍能提取
  const src = process.argv[3] || listImages()[0]
  const tmp = path.join(process.env.TEMP || '/tmp', 'wm-portfolio-attack.webp')
  const meta = await sharp(src).metadata()
  await sharp(src)
    .resize({ width: Math.round(meta.width * 0.7) })
    .webp({ quality: 68 })
    .toFile(tmp)
  const { data, info } = await sharp(tmp).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const bits = payloadBits()
  const got = extractBits(data, info.width, info.height, bits.length, { stride: 12 })
  let correct = 0
  for (let i = 0; i < bits.length; i += 1) if (got[i] === bits[i]) correct += 1
  console.log('攻击模拟：缩放 70% + WebP q68 二次压缩')
  console.log('比特正确率', `${((correct / bits.length) * 100).toFixed(1)}%`)
  console.log('提取内容', decodeWatermark(got) ?? '无法还原（缩放会打乱块网格，此时改用 reveal 举证淡文字）')
  try { fs.unlinkSync(tmp) } catch { /* 临时文件留待系统清理，不影响结果 */ }
} else if (mode === 'reveal') {
  // 举证：把近不可见的平铺淡文字放大显示，导出 PNG 供投诉/维权使用
  const src = process.argv[3] || listImages()[0]
  const out = process.argv[4] || path.join(process.env.TEMP || '/tmp', 'wm-evidence.png')
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const blur = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .blur(6).raw().toBuffer()
  const buf = Buffer.alloc(info.width * info.height * 3)
  for (let i = 0; i < info.width * info.height; i += 1) {
    for (let c = 0; c < 3; c += 1) {
      buf[i * 3 + c] = Math.max(0, Math.min(255, 128 + (data[i * 4 + c] - blur[i * 4 + c]) * 14))
    }
  }
  await sharp(buf, { raw: { width: info.width, height: info.height, channels: 3 } }).png().toFile(out)
  console.log('举证图已导出:', out, `${info.width}x${info.height}`)
} else if (mode === 'one') {
  const f = process.argv[3]
  const before = fs.statSync(f).size
  const r = await applyWatermark(f)
  const after = fs.statSync(f).size
  console.log('已加水印', path.relative(ROOT, f), `${r.width}x${r.height}`, `${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`)
  console.log(await inspectWatermark(f))
} else {
  const files = listImages()
  let totalBefore = 0, totalAfter = 0
  for (const f of files) {
    const before = fs.statSync(f).size
    await applyWatermark(f)
    const after = fs.statSync(f).size
    totalBefore += before; totalAfter += after
    console.log(`[wm] ${path.relative(ASSETS, f)}  ${(before / 1024).toFixed(0)} -> ${(after / 1024).toFixed(0)}KB`)
  }
  console.log(`\n共 ${files.length} 张，${(totalBefore / 1024 / 1024).toFixed(2)}MB -> ${(totalAfter / 1024 / 1024).toFixed(2)}MB`)
}
