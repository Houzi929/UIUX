import { useEffect, useRef, useState } from 'react'

// 进入视口即浮现：替代原来的「整屏吸附」动画触发方式，
// 现在页面是连续的，靠元素自身位置触发，不需要父级传 active。
//
// 默认「每次滑回来都重播一次」：once=false 时，元素离开视口会把状态退回未出演，
// 下次再进入重新浮现。作品集是上下翻看的，同一屏会被反复经过，
// 只播一次的话第二次上来就是静止的，没有出场感。
export default function Reveal({ children, delay = 0, y = 24, className = '', once = false }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // 首屏内容直接显示，避免打开页面时先白后现
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          if (once) io.disconnect()
        } else if (!once) {
          setShown(false)
        } else if (entry.boundingClientRect.top < 0) {
          // 锚点/End 跳转把整块跳过了：直接显示，不补动画，避免留白
          setShown(true)
          io.disconnect()
        }
      },
      // 「滑到眼前」即触发。threshold 不能太高：元素自带 24px 的下移入场偏移，
      // 阈值苛刻时会出现「偏移导致可见比例永远达不到阈值」的死锁（快滚/锚点跳转时元素卡在透明态）
      { threshold: 0.1, rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once])

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-700 ease-smooth ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
        opacity: shown ? 1 : 0,
        transform: shown ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
      }}
    >
      {children}
    </div>
  )
}
