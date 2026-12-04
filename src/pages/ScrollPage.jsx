import { useCallback, useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { projects } from '../data/site.js'
import ReelScreen from '../sections/ReelScreen.jsx'
import ProfileScreen from '../sections/ProfileScreen.jsx'
import ProjectsScreen from '../sections/ProjectsScreen.jsx'
import ProjectGallery from '../sections/ProjectGallery.jsx'
import ContactSection from '../sections/ContactSection.jsx'
import useIsPhone from '../hooks/useIsPhone.js'

// 键盘翻屏落点：整屏区块对齐到相邻区块顶，长图展示区内按一屏步长连续滚。
// 之前固定用 innerHeight，遇到不等高的首屏会停在两屏中间
function screenStep(direction) {
  const y = window.scrollY
  const vh = window.innerHeight
  const mid = y + vh / 2
  const inGallery = Array.from(document.querySelectorAll('[data-gallery]')).some(
    (sec) => mid >= sec.offsetTop && mid < sec.offsetTop + sec.offsetHeight,
  )
  if (inGallery) return { top: y + direction * vh, behavior: 'smooth' }

  const tops = Array.from(document.querySelectorAll('.screen-block, [data-gallery]'))
    .map((el) => el.offsetTop)
    .sort((a, b) => a - b)
  const maxTop = Math.max(0, document.documentElement.scrollHeight - vh)

  if (direction > 0) {
    const next = tops.find((top) => top > y + 4)
    return { top: next ?? Math.min(y + vh, Math.max(y, maxTop)), behavior: 'smooth' }
  }
  const prev = [...tops].reverse().find((top) => top < y - 4)
  return { top: prev ?? 0, behavior: 'smooth' }
}

// 悬浮跳转按钮用视口 40% 参考线判断当前所在的项目展示区。
// 与项目区左侧导航的高亮取同一条线，避免按钮状态和高亮项互相矛盾。
function galleryAtLine() {
  const line = window.innerHeight * 0.4
  return (
    Array.from(document.querySelectorAll('[data-gallery]')).find((el) => {
      const rect = el.getBoundingClientRect()
      return rect.top <= line && rect.bottom > line
    }) ?? null
  )
}

// 元素在文档里的绝对位置（不考虑入场 transform 的影响）
function documentTop(element) {
  let top = 0
  let node = element
  while (node) {
    top += node.offsetTop
    node = node.offsetParent
  }
  return top
}

// 整页线性滚动：封面视频 → 个人介绍图 → 蓝色文件夹项目目录 → 三个项目展示区 → 封底图
export default function ScrollPage() {
  const [currentGallery, setCurrentGallery] = useState(null)
  const isPhone = useIsPhone()
  const activeProject = projects.find((project) => project.id === currentGallery)

  // 键盘：上一屏 / 下一屏（对齐区块顶）；长图区内按步长连续滚。
  // 手机上没有键盘，且自由滚动下「一屏一屏跳」会把长图区整段跳过，所以不注册
  useEffect(() => {
    if (isPhone) return
    const onKey = (e) => {
      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
        case 'Spacebar':
          e.preventDefault()
          window.scrollTo(screenStep(1))
          break
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault()
          window.scrollTo(screenStep(-1))
          break
        case 'Home':
          e.preventDefault()
          window.scrollTo({ top: 0, behavior: 'smooth' })
          break
        case 'End':
          e.preventDefault()
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
          break
        default:
          break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isPhone])

  // 带 hash 打开（刷新 / 分享链接）时定位到对应位置
  useEffect(() => {
    const hash = window.location.hash?.slice(1)
    if (!hash) return
    const timer = setTimeout(() => {
      const target = document.getElementById(hash)
      if (target) window.scrollTo({ top: target.offsetTop, behavior: 'auto' })
    }, 150)
    return () => clearTimeout(timer)
  }, [])

  // 悬浮按钮实时识别当前所在的项目：在项目区（含封面和长图）内指向该项目开头，
  // 在封面 / 个人介绍 / 项目目录 / 封底都指向页面顶部。
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setCurrentGallery(galleryAtLine()?.id ?? null)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // 图片 load 不冒泡，但捕获阶段能收到；图片高度落定后重算一次落点
    window.addEventListener('load', schedule, true)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('load', schedule, true)
    }
  }, [])

  const handleQuickJump = useCallback(() => {
    const target = currentGallery ? document.getElementById(currentGallery) : null
    window.scrollTo({ top: target ? documentTop(target) : 0, behavior: 'smooth' })
    window.history.replaceState(
      null,
      '',
      target ? `#${currentGallery}` : `${window.location.pathname}${window.location.search}`,
    )
  }, [currentGallery])

  return (
    <div className="relative overflow-x-clip">
      <ReelScreen index={0} active />

      <ProfileScreen index={1} active />

      <ProjectsScreen index={2} active />

      {projects.map((project, i) => (
        <ProjectGallery key={project.id} project={project} bg={i % 2 === 0 ? 'bg-mist' : 'bg-surface'} />
      ))}

      <ContactSection index={3} active last />

      {/* 悬浮一键跳转：项目区内回到当前项目开头，其他位置回到页面最上面 */}
      <button
        type="button"
        onClick={handleQuickJump}
        data-quick-jump={currentGallery ?? 'top'}
        aria-label={activeProject ? `回到${activeProject.title}开头` : '回到页面顶部'}
        title={activeProject ? `回到${activeProject.title}开头` : '回到页面顶部'}
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-50 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/10 bg-surface/85 px-4 py-2.5 text-[13px] font-medium leading-none text-ink shadow-lift backdrop-blur-xl backdrop-saturate-150 transition-all duration-500 ease-smooth hover:border-accent/40 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.96]"
      >
        <ArrowUp size={15} strokeWidth={2} aria-hidden="true" />
        <span>{activeProject ? '回到项目' : '回到顶部'}</span>
      </button>
    </div>
  )
}
