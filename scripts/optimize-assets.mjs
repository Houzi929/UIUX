// 素材优化脚本：把桌面高清 PNG 压缩为 WebP，并把首屏视频复制到 public/assets
// 运行：npm run assets
// 说明：源文件不会被修改；只在 public/assets 下生成体积更小的副本。
// 作品图来自「作品集/111111」的 4K 高清稿：1.png → 03.webp … 23.png → 25.webp
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

// ==== 源路径（如需更换素材位置，只改这里）====
const HIRES_DIR = path.resolve('C:\\Users\\32609\\Desktop\\作品集\\111111')
const LEGACY_DIR = path.resolve('C:\\Users\\32609\\Desktop\\作品集\\指导版')
const UNICUS_DIR = path.resolve('C:\\Users\\32609\\Desktop\\作品集\\12.03完整版本')
const SOURCE_VIDEO = path.resolve('D:\\浏览器下载站\\1792551868678.mp4')

// 整页替换图：封面 / 个人介绍 / 项目入口 / 封底
const INTRO_IMAGES = [
  ['0.0', 'cover.webp'],
  ['0.1', 'profile.webp'],
  ['0.2', 'projects.webp'],
  ['37', 'back-cover.webp'],
]
// ==========================================

const OUT_DIR = path.join(ROOT, 'public', 'assets')
const WORKS_DIR = path.join(OUT_DIR, 'works')

// 3840 宽原稿压到 2560：2K / 高 DPI 屏上比旧的 1600 宽明显更清晰
const MAX_WIDTH = 2560
const QUALITY = 80
// 23.png 是 3840x5184 的 H5 长图，单独限宽，避免竖屏长图体积失控
const TALL_IMAGE_INDEX = 23
const TALL_MAX_WIDTH = 1600
// 源图 1 对应 03.webp（01 / 02 是旧素材，页面未引用）
const OUTPUT_OFFSET = 2
const IMAGE_COUNT = 23

// 第三个项目（UNICUS）：1、2、3、4.0、4.1、6～13，共 13 张。
// 4 拆成了两页，目录里没有单独的 5.png；输出接着排到 26.webp 之后。
const UNICUS_SOURCES = ['1', '2', '3', '4.0', '4.1', '6', '7', '8', '9', '10', '11', '12', '13']
const UNICUS_OUTPUT_OFFSET = 25

// 单张作品有独立修订稿时在这里指定；文件不存在会回退到 HIRES_DIR 的同名图
const OVERRIDES = {
  7: 'C:\\Users\\32609\\Desktop\\Frame 1940699620.png',
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(0)}KB`
}

async function run() {
  fs.mkdirSync(WORKS_DIR, { recursive: true })

  let totalBefore = 0
  let totalAfter = 0

  for (let i = 1; i <= IMAGE_COUNT; i += 1) {
    const override = OVERRIDES[i]
    const src = override && fs.existsSync(override) ? override : path.join(HIRES_DIR, `${i}.png`)
    if (!fs.existsSync(src)) {
      console.warn(`[skip] 缺少源文件 ${src}`)
      continue
    }

    const width = i === TALL_IMAGE_INDEX ? TALL_MAX_WIDTH : MAX_WIDTH
    const meta = await sharp(src).metadata()
    const name = `${pad(i + OUTPUT_OFFSET)}.webp`
    const out = path.join(WORKS_DIR, name)

    await sharp(src)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5 })
      .toFile(out)

    const before = fs.statSync(src).size
    const after = fs.statSync(out).size
    totalBefore += before
    totalAfter += after

    console.log(
      `[img] ${path.basename(src)} -> ${name}  ${meta.width}x${meta.height} -> ${width}px  ${formatKB(before)} -> ${formatKB(after)}`,
    )
  }

  for (const source of UNICUS_SOURCES) {
    const src = path.join(UNICUS_DIR, `${source}.png`)
    if (!fs.existsSync(src)) {
      console.warn(`[skip] 缺少源文件 ${src}`)
      continue
    }

    // 统一用 26.webp、27.webp … 连续编号，避免 4.0 / 4.1 生成出带点的文件名
    const index = UNICUS_SOURCES.indexOf(source) + 1
    const outputName = `${pad(index + UNICUS_OUTPUT_OFFSET)}.webp`
    const out = path.join(WORKS_DIR, outputName)
    const meta = await sharp(src).metadata()

    await sharp(src)
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5 })
      .toFile(out)

    const before = fs.statSync(src).size
    const after = fs.statSync(out).size
    totalBefore += before
    totalAfter += after

    console.log(
      `[img] ${path.basename(src)} -> ${outputName}  ${meta.width}x${meta.height} -> ${MAX_WIDTH}px  ${formatKB(before)} -> ${formatKB(after)}`,
    )
  }

  for (const [source, outputName] of INTRO_IMAGES) {
    const src = path.join(UNICUS_DIR, `${source}.png`)
    if (!fs.existsSync(src)) {
      console.warn(`[skip] 缺少源文件 ${src}`)
      continue
    }

    const out = path.join(OUT_DIR, outputName)
    const meta = await sharp(src).metadata()
    await sharp(src)
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5 })
      .toFile(out)

    const before = fs.statSync(src).size
    const after = fs.statSync(out).size
    totalBefore += before
    totalAfter += after
    console.log(
      `[page] ${path.basename(src)} -> ${outputName}  ${meta.width}x${meta.height}  ${formatKB(before)} -> ${formatKB(after)}`,
    )
  }

  // 视频首帧占位图（沿用旧封面图生成，避免视频加载前出现黑屏）
  const posterSrc = path.join(LEGACY_DIR, '1.png')
  if (fs.existsSync(posterSrc)) {
    const posterOut = path.join(OUT_DIR, 'hero-poster.webp')
    await sharp(posterSrc)
      .resize({ width: 1280, withoutEnlargement: true })
      .blur(1.2)
      .webp({ quality: 52 })
      .toFile(posterOut)
    console.log(`[poster] hero-poster.webp ${formatKB(fs.statSync(posterOut).size)}`)
  } else {
    console.warn('[skip] 缺少 poster 源图，保留现有 hero-poster.webp')
  }

  // 视频源文件不在项目里，缺失时直接保留已有副本
  if (fs.existsSync(SOURCE_VIDEO)) {
    const videoOut = path.join(OUT_DIR, 'hero.mp4')
    fs.copyFileSync(SOURCE_VIDEO, videoOut)
    totalBefore += fs.statSync(SOURCE_VIDEO).size
    totalAfter += fs.statSync(videoOut).size
    console.log(`[video] hero.mp4 ${formatKB(fs.statSync(videoOut).size)}`)
  } else {
    console.warn('[skip] 缺少视频源文件，保留现有 hero.mp4')
  }

  console.log(`\n合计：${formatKB(totalBefore)} -> ${formatKB(totalAfter)}（压缩至 ${((totalAfter / totalBefore) * 100).toFixed(1)}%）`)
}

run().catch((error) => {
  console.error('素材优化失败：', error)
  process.exit(1)
})
