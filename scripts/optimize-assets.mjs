// 素材优化脚本：把桌面高清 PNG 压缩为 WebP
// 运行：npm run assets
// 说明：源文件不会被修改；只在 public/assets 下生成体积更小的副本。
// 素材源为「作品集/12.04」，三个项目按展示顺序连续编号：
//   独立站 1～13 → 01～13.webp
//   易校园 14～25 → 14～25.webp
//   京东   26～36 → 26～36.webp
// 整页图：0.0.0 → cover.webp、0.0 → profile.webp、0 → projects.webp、37 → back-cover.webp
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

// ==== 源路径（如需更换素材位置，只改这里）====
const SOURCE_DIR = path.resolve('C:\\Users\\32609\\Desktop\\作品集\\12.04')
// ==========================================

const OUT_DIR = path.join(ROOT, 'public', 'assets')
const WORKS_DIR = path.join(OUT_DIR, 'works')

// 原图 1920 宽，保持原宽压缩即可；质量 80 在作品集里清晰度足够
const QUALITY = 80

// 整页替换图：源文件 → 输出文件名
const INTRO_IMAGES = [
  ['0.0.0', 'cover.webp'],
  ['0.0', 'profile.webp'],
  ['0', 'projects.webp'],
  ['37', 'back-cover.webp'],
]

function pad(n) {
  return String(n).padStart(2, '0')
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(0)}KB`
}

async function compress(src, out, maxWidth = null) {
  if (!fs.existsSync(src)) {
    console.warn(`[skip] 缺少源文件 ${src}`)
    return false
  }
  const meta = await sharp(src).metadata()
  let pipeline = sharp(src).rotate()
  if (maxWidth && meta.width > maxWidth) {
    pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true })
  }
  await pipeline.webp({ quality: QUALITY, effort: 5 }).toFile(out)
  const before = fs.statSync(src).size
  const after = fs.statSync(out).size
  console.log(
    `[img] ${path.basename(src)} -> ${path.basename(out)}  ${meta.width}x${meta.height}  ${formatKB(before)} -> ${formatKB(after)}`,
  )
  return { before, after }
}

async function run() {
  fs.mkdirSync(WORKS_DIR, { recursive: true })

  let totalBefore = 0
  let totalAfter = 0

  // 作品图：1～36 连续编号，直接对应 01.webp ～ 36.webp
  for (let i = 1; i <= 36; i += 1) {
    const src = path.join(SOURCE_DIR, `${i}.png`)
    const out = path.join(WORKS_DIR, `${pad(i)}.webp`)
    const result = await compress(src, out)
    if (result) {
      totalBefore += result.before
      totalAfter += result.after
    }
  }

  for (const [source, outputName] of INTRO_IMAGES) {
    const src = path.join(SOURCE_DIR, `${source}.png`)
    const out = path.join(OUT_DIR, outputName)
    const result = await compress(src, out)
    if (result) {
      totalBefore += result.before
      totalAfter += result.after
    }
  }

  console.log(
    `\n合计：${formatKB(totalBefore)} -> ${formatKB(totalAfter)}（压缩至 ${((totalAfter / totalBefore) * 100).toFixed(1)}%）`,
  )
}

run().catch((error) => {
  console.error('素材优化失败：', error)
  process.exit(1)
})
