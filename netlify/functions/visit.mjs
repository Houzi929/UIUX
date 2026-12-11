import { getStore } from '@netlify/blobs'

// 极简访客计数：只统计「多少个独立浏览器访问过」，不采集 IP、设备、姓名等信息。
// 数据存在 Netlify Blobs，免费计划即可用；读取地址为 /api/visit?read=1（不会增加计数）。
const STORE_NAME = 'portfolio-visits'
const VISITOR_COOKIE = 'uv_id'
const TOTAL_KEY = 'total'

function parseCookies(header = '') {
  return header.split(';').reduce((acc, part) => {
    const index = part.indexOf('=')
    if (index < 0) return acc
    const key = part.slice(0, index).trim()
    const value = part.slice(index + 1).trim()
    if (key) acc[key] = decodeURIComponent(value)
    return acc
  }, {})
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

export default async (request) => {
  const url = new URL(request.url)
  const readOnly = url.searchParams.get('read') === '1'
  const store = getStore(STORE_NAME)
  const today = dayKey()
  const dailyKey = `day:${today}`

  // 临时维护入口：部署后调用一次清空测试数据，随后立即移除。
  if (url.searchParams.get('reset') === 'r7Kp9Qw2Lm5Xv8Nc') {
    await store.deleteAll()
    await store.setJSON(TOTAL_KEY, 0)
    await store.setJSON(dailyKey, 0)
    return respond({ reset: true })
  }

  const [totalRaw, todayRaw] = await Promise.all([
    store.get(TOTAL_KEY, { type: 'json' }),
    store.get(dailyKey, { type: 'json' }),
  ])
  let total = Number(totalRaw) || 0
  let todayCount = Number(todayRaw) || 0

  // 只读查询：自己随时看数字，不会产生新的访问记录
  if (readOnly || request.method === 'HEAD') {
    return respond({ total, today: todayCount })
  }

  // 搜索引擎/爬虫不计入
  const ua = request.headers.get('user-agent') || ''
  if (/bot|crawler|spider|slurp|bingpreview|facebookexternalhit|headlesschrome|curl|wget/i.test(ua)) {
    return respond({ total, today: todayCount })
  }

  const cookies = parseCookies(request.headers.get('cookie') || '')
  const existing = cookies[VISITOR_COOKIE]
  const isReturning = Boolean(existing && /^[0-9a-f]{32}$/i.test(existing))
  const visitorId = isReturning ? existing : crypto.randomUUID().replace(/-/g, '')
  const headers = {}

  if (!isReturning) {
    headers['Set-Cookie'] = `${VISITOR_COOKIE}=${visitorId}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax; Secure`
    total += 1
    await store.setJSON(TOTAL_KEY, total)
  }

  // 同一浏览器一天内只算一个今日访客
  const seenKey = `seen:${today}:${visitorId}`
  const seen = await store.get(seenKey, { type: 'json' })
  if (!seen) {
    todayCount += 1
    await Promise.all([
      store.setJSON(seenKey, Date.now()),
      store.setJSON(dailyKey, todayCount),
    ])
  }

  return respond({ total, today: todayCount }, headers)
}
