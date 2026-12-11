// ============================================================================
// 防盗链 / 限流守卫（第 ③ 层：访问控制）
//
// 在所有 /assets/* 请求到达 CDN 缓存之前运行，做四件事：
//   1. Referer 白名单：只放行本站、Netlify 部署预览、本地开发
//   2. 地址栏直接打开图片（Sec-Fetch-Dest: document）→ 拒绝，不误伤页面内嵌图
//   3. 明显非浏览器且空 Referer 的直链抓取 → 拒绝
//   4. IP 级频率限制：短窗口内批量拉图 → 429，挡住整站搬运
//
// 设计原则：fail-open。整个 handler 用 try/catch 兜底，
// 存储异常、IP 缺失等任何意外都直接放行，
// 绝不能因为防护逻辑出错而让正常访客看不到图片。
// 拒绝响应一律 no-store，避免被 CDN 缓存成「永久 403」。
// ============================================================================
import { getStore } from '@netlify/blobs'

const STORE = 'portfolio-guard'
const ALLOWED_HOSTS = ['uiuxzp.netlify.app']
const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 300

const MEDIA = /\.(webp|png|jpe?g|gif|svg|mp4|webm|ico)$/i
const BOT_UA = /(curl|wget|python-requests|python-urllib|scrapy|httpie|go-http-client|java\/|libwww|phpcrawl|httrack|sitegur|ahrefsbot|semrushbot|bytespider|petalbot)/i

function deny(status, reason) {
  return new Response(JSON.stringify({ error: 'Forbidden', reason }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Netlify-CDN-Cache-Control': 'no-store',
    },
  })
}

// 返回 undefined 即继续请求链（等价于 context.next()）
const pass = () => undefined

function refererAllowed(referer) {
  if (!referer) return null
  try {
    const host = new URL(referer).hostname.toLowerCase()
    if (ALLOWED_HOSTS.includes(host)) return true
    // Netlify 部署预览 / 分支部署：xxx--uiuxzp.netlify.app
    if (/^.*--uiuxzp\.netlify\.app$/.test(host)) return true
    if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(host)) return true
    return false
  } catch {
    return false
  }
}

async function hashIp(ip) {
  const data = new TextEncoder().encode(`guard-v1:${ip}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
}

export default async (request, context) => {
  try {
    const url = new URL(request.url)
    if (!MEDIA.test(url.pathname)) return pass()
    if (request.method !== 'GET' && request.method !== 'HEAD') return pass()

    const referer = request.headers.get('referer') || ''
    const ua = request.headers.get('user-agent') || ''
    const allowed = refererAllowed(referer)

    // 外站盗链：直接拒绝
    if (allowed === false) return deny(403, 'hotlink')

    // 地址栏直接打开图片 / 视频（浏览器标记为 document），不误伤页面内嵌资源
    if (request.headers.get('sec-fetch-dest') === 'document') return deny(403, 'direct-open')

    // 空 Referer 且明显是命令行 / 爬虫：拒绝
    if (!referer && BOT_UA.test(ua)) return deny(403, 'direct')

    // 频率限制：只对「无合法 Referer」或可疑 UA 的请求计数，正常浏览零开销
    const suspicious = allowed !== true || BOT_UA.test(ua)
    if (!suspicious) return pass()

    const rawIp = context?.ip || request.headers.get('x-nf-client-connection-ip') || ''
    if (!rawIp) return pass()

    try {
      const key = await hashIp(rawIp)
      const bucket = Math.floor(Date.now() / WINDOW_MS)
      const store = getStore(STORE)
      const k = `rate:${key}:${bucket}`
      const raw = await store.get(k, { type: 'json' })
      const count = Number(raw) || 0
      if (count >= MAX_PER_WINDOW) return deny(429, 'rate-limit')
      await store.setJSON(k, count + 1)
    } catch {
      // 存储异常时只让限流失效，不影响图片返回
      return pass()
    }
    return pass()
  } catch {
    // 任何未预期异常一律放行
    return pass()
  }
}

export const config = { path: '/assets/*' }
