import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'motion/react'
import Reveal from '../components/Reveal.jsx'
import useIsPhone from '../hooks/useIsPhone.js'

// 导航条目取说明文字的第一段，控制在 8 字左右
function shortLabel(caption) {
  const head = caption.split(' · ')[0].trim()
  return head.length > 9 ? `${head.slice(0, 9)}…` : head
}

// 元素在文档里的布局位置。
// 不能用 getBoundingClientRect：图片带入场 transform（translateY），会把落点算偏
function documentTop(element) {
  let top = 0
  let node = element
  while (node) {
    top += node.offsetTop
    node = node.offsetParent
  }
  return top
}

// 单张作品图：加载完成前按 4:3 预留高度。
// 否则图片没加载完时 <img> 高度为 0，整个画廊塌掉，
// 手机端吸顶导航下面没有内容撑着就「吸不住」，高亮定位也会乱跳。
// onLoad 后去掉占位，恢复按原始比例自然铺开
function ShotFigure({ item, projectId }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <figure
      id={`${projectId}-shot-${item.index}`}
      data-shot={item.index}
      // --shot-dir 供手机端的交错滑入取方向：奇数从左、偶数从右
      style={{ '--shot-delay': `${item.delay}ms`, '--shot-dir': item.index % 2 ? 1 : -1 }}
      className={`shot-in bg-fog${loaded ? '' : ' aspect-[4/3]'}`}
    >
      {/* 直接预载：图片高度未知，懒加载会让锚点定位和滚动位置跳动 */}
      <img
        src={item.src}
        alt={item.caption}
        className={`block w-full${loaded ? '' : ' aspect-[4/3] object-cover'}`}
        decoding="async"
        onLoad={() => setLoaded(true)}
      />
    </figure>
  )
}

// 项目展示区
// 左：像飞书文档大纲一样的吸顶侧边栏，滚动时停在视口里，只更新高亮
// 右：作品图按原始比例铺满整个内容区（宽度拉满、高度不限），
//     像长图一样连续往下滚；每张图滚进视口时播放苹果式的浮起动效
export default function ProjectGallery({ project, bg = 'bg-surface' }) {
  // 封面已经在区块顶部整屏展示过，小节里不再重复它
  const shots = useMemo(
    () => project.gallery.filter((shot) => shot.src !== project.cover),
    [project.gallery, project.cover],
  )
  const [active, setActive] = useState(0)
  const [entered, setEntered] = useState(false)
  const bodyRef = useRef(null)
  const navRef = useRef(null)
  const isPhone = useIsPhone()

  const items = useMemo(
    () =>
      shots.map((shot, i) => ({
        ...shot,
        index: i,
        label: shortLabel(shot.caption),
        // 相邻几张之间错峰 70ms，滚动时节奏更像苹果产品页
        delay: (i % 3) * 70,
      })),
    [shots],
  )

  // 当前小节 = 已经越过视口上方参考线的最下面那一页（点击跳转后也能准确对上）
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll(`#${project.id} figure[data-shot]`))
    if (!nodes.length) return

    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.3
      let current = 0
      nodes.forEach((node, i) => {
        if (node.getBoundingClientRect().top <= line) current = i
      })
      setActive(current)
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [project.id])

  // 每张图刚进入视口时播放入场动效。
  // 用滚动位置自己算，而不是 IntersectionObserver：点小节跳转/按 Home End 时
  // 会跳过中间位置，IO 不会回调，那几张图会一直停在隐藏状态。
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll(`#${project.id} figure[data-shot]`))
    if (!nodes.length) return

    let frame = 0
    const reveal = () => {
      frame = 0
      const vh = window.innerHeight
      nodes.forEach((node) => {
        if (node.dataset.in === 'true') return
        const rect = node.getBoundingClientRect()
        if (rect.top > vh * 0.82) return // 还在视口下缘，等真正滚上来
        if (rect.bottom < 0) node.dataset.instant = 'true' // 已经被跳过，直接显示
        node.dataset.in = 'true'
      })
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(reveal)
    }

    reveal()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [project.id])

  // 手机端滑动高亮胶囊（动效参考 RubberSegment 的 thumb）：
  // 高亮项切换时，胶囊用弹簧动效滑过去；只在手机端渲染，桌面端不受影响
  const linkRefs = useRef([])
  const listRef = useRef(null)
  const thumbJumped = useRef(false)
  const thumbX = useMotionValue(0)
  const thumbW = useMotionValue(0)

  useLayoutEffect(() => {
    if (!isPhone) return
    const measure = (animated) => {
      const link = linkRefs.current[active]
      const list = listRef.current
      if (!link || !list) return
      const x = link.offsetLeft
      const w = link.offsetWidth
      if (!animated || !thumbJumped.current) {
        thumbJumped.current = true
        thumbX.jump(x)
        thumbW.jump(w)
      } else {
        // 弹簧参数与 RubberSegment 一致：快、带回弹、X 轴略慢一点点制造“挤压感”
        animate(thumbX, x, { type: 'spring', duration: 0.4, bounce: 0.2 })
        animate(thumbW, w, { type: 'spring', duration: 0.32, bounce: 0 })
      }
      // 高亮项滚出屏幕时，让导航横滑列表跟随它
      const target = x + w / 2 - list.clientWidth / 2
      if (Math.abs(target - list.scrollLeft) > 8) {
        list.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
      }
    }
    const onResize = () => measure(false)
    measure(true)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, isPhone, items.length])

  // 小节导航等滚过封面大图、真正进入内容才出现：先看大图，再看导航
  useEffect(() => {
    const node = bodyRef.current
    if (!node) return
    if (!('IntersectionObserver' in window)) {
      setEntered(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        io.disconnect()
        setEntered(true)
      },
      { threshold: 0, rootMargin: '0px 0px -30% 0px' },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [project.id])

  return (
    // data-gallery：标注这是长图连滚的展示区，整页分页吸附要绕开它
    <section id={project.id} data-gallery="" className={`${bg} relative`}>
      {/* ① 项目封面
          桌面端：整屏 cover 大图（与改动前一致）
          手机端：屏幕多宽就多宽，高度按素材原始比例走 ——
                  竖屏上 cover 只露出中间 26%，设计稿两侧全被裁掉 */}
      <Reveal>
        <div className="relative h-[100dvh] w-full overflow-hidden bg-fog max-[480px]:h-auto">
          <img
            src={project.cover}
            alt={`${project.title} 项目封面`}
            className="h-full w-full object-cover max-[480px]:h-auto max-[480px]:object-contain"
            decoding="async"
          />
        </div>
      </Reveal>

      {/* ② 内容区：右侧不留边距，图片一直铺到屏幕右边缘
          手机端用 flex 纵向流而不是 grid —— grid item 的 sticky 只在自己的
          grid area 内生效，单列时那块区域只有导航条本身高，吸不住 */}
      <div
        ref={bodyRef}
        className="mx-auto flex w-full max-w-[1760px] flex-col gap-3 pt-8 lg:grid lg:grid-cols-[176px_1fr] lg:gap-8 lg:pl-gutter lg:pt-0 xl:grid-cols-[204px_1fr]"
      >
        {/* 左：吸顶侧边栏（飞书大纲式），只在项目区间内吸住
            手机端吸在屏幕顶部：毛玻璃 + 发丝描边 + 刘海避让 */}
        <nav
          ref={navRef}
          aria-label={`${project.title} 小节导航`}
          className={`min-w-0 px-gutter transition-all duration-500 ease-smooth max-[480px]:sticky max-[480px]:top-0 max-[480px]:z-30 max-[480px]:border-b max-[480px]:border-ink/[0.07] max-[480px]:bg-surface/80 max-[480px]:pb-2 max-[480px]:pt-[max(0.5rem,env(safe-area-inset-top))] max-[480px]:backdrop-blur-xl max-[480px]:backdrop-saturate-150 lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:flex-col lg:justify-center lg:self-start lg:overflow-y-auto lg:px-0 lg:py-16 ${
            entered ? 'opacity-100' : 'pointer-events-none opacity-0 lg:-translate-x-2'
          }`}
        >
          {/* 头部：只留进度数量，标题单独一行（中文不加字距，避免被拉散） */}
          <div className="hidden px-2 lg:block">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-mono text-[10px] leading-none tabular-nums tracking-[0.04em] text-muted">
                {String(active + 1).padStart(2, '0')}/{String(items.length).padStart(2, '0')}
              </span>
            </div>
            <p className="mt-3.5 text-[17px] font-semibold leading-snug tracking-tight text-ink">{project.title}</p>
            <span className="mt-4 block h-px w-full bg-ink/[0.08]" aria-hidden="true" />
          </div>

          {/* 移动端：标题 + 进度 */}
          <div className="flex items-baseline gap-3 lg:hidden">
            <span className="text-[12px] font-medium text-ink">{project.title}</span>
            <span className="font-mono text-[10px] leading-none tabular-nums tracking-[0.04em] text-muted">
              {String(active + 1).padStart(2, '0')}/{String(items.length).padStart(2, '0')}
            </span>
          </div>

          <ul
            ref={listRef}
            className="no-scrollbar relative mt-3 flex gap-5 overflow-x-auto lg:mt-3 lg:block lg:space-y-0.5 lg:overflow-visible"
          >
            {/* 手机端滑动高亮胶囊：跟随高亮项弹滑，桌面端不渲染 */}
            {isPhone && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-0 rounded-full bg-ink/[0.06]"
                style={{ x: thumbX, width: thumbW }}
              />
            )}
            {items.map((item) => {
              const isActive = active === item.index
              return (
                <li
                  key={`${item.src}-${item.index}`}
                  ref={(el) => {
                    linkRefs.current[item.index] = el
                  }}
                  className="relative z-[1] shrink-0"
                >
                  <a
                    href={`#${project.id}-shot-${item.index}`}
                    onClick={(event) => {
                      // 自己控制滚动：锚点跳转在这种长图布局里会多滚几十像素
                      event.preventDefault()
                      const target = document.getElementById(`${project.id}-shot-${item.index}`)
                      if (!target) return
                      // 手机上导航条是吸顶的，不减去它的高度目标图会被盖住
                      const offset = isPhone && navRef.current ? navRef.current.offsetHeight : 0
                      window.scrollTo({ top: Math.max(0, documentTop(target) - offset), behavior: 'smooth' })
                      window.history.replaceState(null, '', `#${project.id}-shot-${item.index}`)
                    }}
                    aria-current={isActive ? 'true' : undefined}
                    className={`group flex items-center gap-3 rounded-[5px] px-2 py-[7px] text-[12px] transition-colors duration-300 max-[480px]:min-h-11 max-[480px]:px-3 max-[480px]:py-0 max-[480px]:text-[13px] lg:py-2 lg:text-[14px] ${
                      // 手机端高亮背景由滑动胶囊提供，桌面端沿用原来的静态底色
                      isActive ? 'text-ink lg:bg-ink/[0.06]' : 'text-ink/60 hover:bg-ink/[0.035] hover:text-ink'
                    }`}
                  >
                    <span
                      className={`w-[16px] shrink-0 font-mono text-[10px] tabular-nums leading-none tracking-[0.02em] lg:text-[11px] ${
                        isActive ? 'text-accent' : 'text-muted'
                      }`}
                    >
                      {String(item.index + 1).padStart(2, '0')}
                    </span>
                    <span className={`whitespace-nowrap leading-tight ${isActive ? 'font-semibold' : 'font-normal'}`}>
                      {item.label}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* 右：作品图，宽高按内容自然铺开，连续往下滚 */}
        <div className="min-w-0 space-y-2 pb-16 max-[480px]:pb-[max(4rem,env(safe-area-inset-bottom))]">
          {items.map((item) => (
            <ShotFigure key={`${item.src}-${item.index}`} item={item} projectId={project.id} />
          ))}
        </div>
      </div>
    </section>
  )
}
