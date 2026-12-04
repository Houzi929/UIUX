import { useEffect } from 'react'

// ⚠️ 已停用：PC 实测这套吸屏与 CSS scroll-snap 叠加会把滚动位置反复拽回。
// 现在全站走自由滚动，ScrollPage.jsx 不再挂载本 hook；文件保留仅作回退参考。
// 若将来要恢复「一屏一屏翻」，务必只保留这一套机制并去掉 CSS 吸附。
//
// 手机竖屏与触屏设备走自由滚动：惯性滚动 + 地址栏收缩会让吸附点漂移，
// 强制吸屏会变成「滑一下卡住、再弹一下」，所以这两类设备完全不挂载吸附监听。
const FREE_SCROLL_QUERY = '(max-width: 480px), (hover: none)'

// 苹果式分页：滚动停下后把页面吸到最近的整屏顶，做到「滑一下就是一页」。
// 作品展示区（[data-gallery]）是长图连续浏览，必须能停在任何位置看图，因此整体绕开。
export default function usePageSnap() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const freeScroll = window.matchMedia(FREE_SCROLL_QUERY)

    let timer = 0
    let attached = false

    const settle = () => {
      timer = 0
      const y = window.scrollY
      const vh = window.innerHeight
      const mid = y + vh / 2

      // 视口中点落在作品展示区里就不干预：那里要连续看图
      const inGallery = Array.from(document.querySelectorAll('[data-gallery]')).some((sec) => {
        const top = sec.offsetTop
        return mid >= top && mid < top + sec.offsetHeight
      })
      if (inGallery) return

      const tops = Array.from(document.querySelectorAll('.screen-block')).map((el) => el.offsetTop)
      if (!tops.length) return

      let nearest = tops[0]
      for (const t of tops) {
        if (Math.abs(t - y) < Math.abs(nearest - y)) nearest = t
      }

      // 已经停在屏顶（或只差几像素）就别动，免得和锚点跳转、首屏自动推进打架
      if (Math.abs(nearest - y) < 4) return
      window.scrollTo({ top: nearest, behavior: 'smooth' })
    }

    const onScroll = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(settle, 140)
    }

    const attach = () => {
      if (attached || freeScroll.matches) return
      window.addEventListener('scroll', onScroll, { passive: true })
      attached = true
    }

    const detach = () => {
      if (!attached) return
      window.removeEventListener('scroll', onScroll)
      attached = false
      if (timer) clearTimeout(timer)
      timer = 0
    }

    // 断点跨越（旋屏 / 窗口缩放 / 外接设备）时实时切换，不能只在挂载时读一次
    const onBreakpointChange = () => (freeScroll.matches ? detach() : attach())

    attach()
    freeScroll.addEventListener('change', onBreakpointChange)

    return () => {
      freeScroll.removeEventListener('change', onBreakpointChange)
      detach()
    }
  }, [])
}
