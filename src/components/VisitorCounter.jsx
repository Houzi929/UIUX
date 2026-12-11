import { useEffect, useState } from 'react'
import { fetchVisitorCount } from '../lib/visitCounter.js'

// 封底显示累计访客数；接口不可用时整块隐藏，不留下空白。
export default function VisitorCounter() {
  const [count, setCount] = useState(null)

  useEffect(() => {
    let mounted = true
    fetchVisitorCount().then((data) => {
      if (mounted && data) setCount(data.total)
    })
    return () => {
      mounted = false
    }
  }, [])

  if (count === null) return null

  return (
    <p className="pb-1 text-center font-mono text-[11px] tracking-[0.16em] text-muted">
      已有 <span className="text-ink">{count.toLocaleString('zh-CN')}</span> 位访客
    </p>
  )
}
