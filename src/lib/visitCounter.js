// 访客计数：页面加载时上报一次，不采集 IP、设备或任何个人信息。
// 本地开发没有 Netlify Functions，失败时静默跳过，不影响页面。
export async function fetchVisitorCount() {
  try {
    const response = await fetch('/api/visit', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!response.ok) return null
    const data = await response.json()
    return Number.isFinite(data?.total) ? data : null
  } catch {
    return null
  }
}
