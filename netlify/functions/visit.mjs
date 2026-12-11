import { getStore } from '@netlify/blobs'
import { createHash } from 'node:crypto'

// 极简访客计数：按 IP 去重（同一 IP 只算一个访客），只存 IP 的哈希值，不存明文 IP。
// 数据存在 Netlify Blobs，免费计划即可用；只读地址为 /api/visit?read=1。
const STORE_NAME = 'portfolio-visits'
const TOTAL_KEY = 'total'

// 固定盐：hash 后不可逆，避免明文 IP 落库；换盐会让历史去重失效，不要随意改。
const IP_SALT = 'wuyuanchang-portfolio-visitor-v1'
// 临时维护入口：验证完成后会从代码中删除。
const RESET_SECRET = 'c4M9xR2pL7wQ8nV5'

function hashIp(ip) {
  return createHash('sha256').update(`${IP_SALT}:${ip}`).digest('hex')
}

function dayKey() {
  return new Date().toISOString().slice(0, 10)
}

function respond(data, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Netlify-CDN-Cache-Control': 'no-store',
      ...extraHeaders,
    },
  })
}

export default async (request, context) => {
  const url = new URL(request.url)
  const readOnly = url.searchParams.get('read') === '1'
  const store = getStore(STORE_NAME)
  const today = dayKey()
  const dailyKey = `day:${today}`

  const [totalRaw, todayRaw] = await Promise.all([
    store.get(TOTAL_KEY, { type: 'json' }),
    store.get(dailyKey, { type: 'json' }),
  ])
  let total = Number(totalRaw) || 0
  let todayCount = Number(todayRaw) || 0

  // 临时：清空旧口径（Cookie 去重）数据，验证完成后从代码中删除
  if (url.searchParams.get('reset') === RESET_SECRET) {
    await store.deleteAll()
    return respond({ reset: true })
  }

  // 只读查询：自己随时看数字，不会产生新的访问记录
  if (readOnly || request.method === 'HEAD') {
    return respond({ total, today: todayCount })
  }

  // 搜索引擎/爬虫不计入
  const ua = request.headers.get('user-agent') || ''
  if (/bot|crawler|spider|slurp|bingpreview|facebookexternalhit|headlesschrome|curl|wget/i.test(ua)) {
    return respond({ total, today: todayCount })
  }

  // 真实客户端 IP：优先用 Netlify 函数上下文，其次用 Netlify 注入的可靠请求头。
  // 不读 x-forwarded-for（可被伪造）。
  const rawIp = context?.ip || request.headers.get('x-nf-client-connection-ip') || ''
  if (!rawIp) return respond({ total, today: todayCount })

  const ipKey = hashIp(rawIp)

  // 累计访客：同一 IP 终身只算一次
  const seenIpKey = `ip:${ipKey}`
  const seenIp = await store.get(seenIpKey, { type: 'json' })
  if (!seenIp) {
    total += 1
    await store.setJSON(seenIpKey, Date.now())
    await store.setJSON(TOTAL_KEY, total)
  }

  // 今日访客：同一 IP 当天只算一次
  const seenTodayKey = `seen:${today}:${ipKey}`
  const seenToday = await store.get(seenTodayKey, { type: 'json' })
  if (!seenToday) {
    todayCount += 1
    await Promise.all([
      store.setJSON(seenTodayKey, Date.now()),
      store.setJSON(dailyKey, todayCount),
    ])
  }

  return respond({ total, today: todayCount })
}
