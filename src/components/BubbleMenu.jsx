import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

import './BubbleMenu.css'

/*
 * BubbleMenu —— 源码来自 React Bits（https://reactbits.dev/c/components/bubble-menu）
 *
 * 保留的原生行为：
 *   1. 打开时：胶囊 scale 0 → 1，ease 默认 back.out(1.5)，每个再叠加 ±0.05s 随机抖动；
 *   2. 标签：y 24 → 0 + 淡入（power3.out），比胶囊晚 0.9×duration 启动，形成错峰；
 *   3. 关闭时：标签先落下，胶囊收拢，结束后才卸载浮层；
 *   4. resize 时按视口宽度重新决定是否应用胶囊倾角。
 *
 * 站内新增（不动原动画逻辑）：
 *   - openOnVisible：滚进视口时自动展开一次，把「逐个弹入」当出现动效用；
 *   - overlayClassName：给浮层加站内定制的尺寸类；
 *   - onItemClick：胶囊可以是按钮语义（技能选择），有 href 时仍按链接跳转。
 */

const DEFAULT_ITEMS = [
  { label: 'home', href: '#', ariaLabel: 'Home', rotation: -8, hoverStyles: { bgColor: '#3b82f6', textColor: '#ffffff' } },
  { label: 'about', href: '#', ariaLabel: 'About', rotation: 8, hoverStyles: { bgColor: '#10b981', textColor: '#ffffff' } },
  { label: 'projects', href: '#', ariaLabel: 'Documentation', rotation: 8, hoverStyles: { bgColor: '#f59e0b', textColor: '#ffffff' } },
  { label: 'blog', href: '#', ariaLabel: 'Blog', rotation: 8, hoverStyles: { bgColor: '#ef4444', textColor: '#ffffff' } },
  { label: 'contact', href: '#', ariaLabel: 'Contact', rotation: -8, hoverStyles: { bgColor: '#8b5cf6', textColor: '#ffffff' } },
]

export default function BubbleMenu({
  logo,
  onMenuClick,
  onItemClick,
  className,
  overlayClassName,
  style,
  menuAriaLabel = 'Toggle menu',
  menuBg = '#fff',
  menuContentColor = '#111',
  useFixedPosition = false,
  items,
  animationEase = 'back.out(1.5)',
  animationDuration = 0.5,
  staggerDelay = 0.12,
  openOnVisible = false,
  // 观察目标：本站技能区的 <nav> 是零高度的（胶囊常驻、开关隐藏），
  // 零面积元素进不了 IO 阈值，所以改看外层有尺寸的容器
  observeRef,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showOverlay, setShowOverlay] = useState(false)

  const navRef = useRef(null)
  const overlayRef = useRef(null)
  const bubblesRef = useRef([])
  const labelRefs = useRef([])
  const userToggledRef = useRef(false)

  const menuItems = items?.length ? items : DEFAULT_ITEMS
  // 动画里要读倾角，但不能用 menuItems 当依赖（父组件每次渲染都是新数组，会重复播动画）
  const itemsRef = useRef(menuItems)
  itemsRef.current = menuItems
  const containerClassName = ['bubble-menu', useFixedPosition ? 'fixed' : 'absolute', className].filter(Boolean).join(' ')
  const itemsClassName = ['bubble-menu-items', useFixedPosition ? 'fixed' : 'absolute', overlayClassName]
    .filter(Boolean)
    .join(' ')

  const handleToggle = () => {
    userToggledRef.current = true
    const nextState = !isMenuOpen
    if (nextState) setShowOverlay(true)
    setIsMenuOpen(nextState)
    onMenuClick?.(nextState)
  }

  // 滚进视口时自动展开一次，弹入动画就是这一块的出现动效
  useEffect(() => {
    const target = observeRef?.current ?? navRef.current
    if (!target || !openOnVisible) return

    const open = () => {
      if (userToggledRef.current) return
      setShowOverlay(true)
      setIsMenuOpen(true)
    }

    if (!('IntersectionObserver' in window)) {
      open()
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (userToggledRef.current) return
        if (entries.some((entry) => entry.isIntersecting)) {
          open()
          return
        }
        // 整块滑出视口：先收起来，下次滑回来才会重新「逐个弹入」
        setShowOverlay(false)
        setIsMenuOpen(false)
      },
      // 底部收紧：元素真正进入视口（而不是刚露边）才开始弹入
      { threshold: 0, rootMargin: '0px 0px -15% 0px' },
    )
    io.observe(target)
    return () => io.disconnect()
  }, [openOnVisible, observeRef])

  useEffect(() => {
    const overlay = overlayRef.current
    const bubbles = bubblesRef.current.filter(Boolean)
    const labels = labelRefs.current.filter(Boolean)

    if (!overlay || !bubbles.length) return

    if (isMenuOpen) {
      gsap.set(overlay, { display: 'flex' })
      gsap.killTweensOf([...bubbles, ...labels])
      gsap.set(labels, { y: 24, autoAlpha: 0 })

      // 先量真实位置（此时还没缩放），再按「离团心的距离」排序：
      // 越靠中心越先冒出，同时从中心方向飞回自己的位置——整体像从中间炸开
      const rects = bubbles.map((bubble) => bubble.getBoundingClientRect())
      const centerX = rects.reduce((sum, r) => sum + r.left + r.width / 2, 0) / rects.length
      const centerY = rects.reduce((sum, r) => sum + r.top + r.height / 2, 0) / rects.length
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 900

      const order = rects
        .map((rect, i) => ({
          i,
          distance: Math.hypot(rect.left + rect.width / 2 - centerX, rect.top + rect.height / 2 - centerY),
          dx: centerX - (rect.left + rect.width / 2),
          dy: centerY - (rect.top + rect.height / 2),
        }))
        .sort((a, b) => a.distance - b.distance)

      order.forEach(({ i, dx, dy }, rank) => {
        const bubble = bubbles[i]
        const rot = isDesktop ? itemsRef.current[i]?.rotation ?? 0 : 0
        const delay = rank * staggerDelay + gsap.utils.random(-0.04, 0.04)

        // 起点：向团心收拢 60%，缩到 0.2，稍微反向倾一点
        gsap.set(bubble, {
          x: dx * 0.6,
          y: dy * 0.6,
          scale: 0.2,
          rotation: rot * 0.4,
          autoAlpha: 0,
          transformOrigin: '50% 50%',
        })

        const tl = gsap.timeline({ delay })
        tl.to(bubble, {
          x: 0,
          y: 0,
          scale: 1,
          rotation: rot,
          autoAlpha: 1,
          duration: animationDuration * 1.2,
          ease: animationEase,
          // 弹完把内联 transform 清掉：否则它会一直覆盖 CSS 的 hover 放大与倾角
          onComplete: () => gsap.set(bubble, { clearProps: 'transform,opacity,visibility' }),
        })
        if (labels[i]) {
          tl.to(
            labels[i],
            {
              y: 0,
              autoAlpha: 1,
              duration: animationDuration,
              ease: 'power3.out',
            },
            `-=${animationDuration * 0.9}`,
          )
        }
      })
    } else if (showOverlay) {
      gsap.killTweensOf([...bubbles, ...labels])
      gsap.to(labels, {
        y: 24,
        autoAlpha: 0,
        duration: 0.2,
        ease: 'power3.in',
      })
      gsap.to(bubbles, {
        scale: 0,
        duration: 0.2,
        ease: 'power3.in',
        onComplete: () => {
          gsap.set(overlay, { display: 'none' })
          setShowOverlay(false)
        },
      })
    }
  }, [isMenuOpen, showOverlay, animationEase, animationDuration, staggerDelay])

  useEffect(() => {
    const handleResize = () => {
      if (isMenuOpen) {
        const bubbles = bubblesRef.current.filter(Boolean)
        const isDesktop = window.innerWidth >= 900

        bubbles.forEach((bubble, i) => {
          const item = menuItems[i]
          if (bubble && item) {
            const rotation = isDesktop ? item.rotation ?? 0 : 0
            gsap.set(bubble, { rotation })
          }
        })
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [isMenuOpen, menuItems])

  return (
    <>
      <nav ref={navRef} className={containerClassName} style={style} aria-label="Main navigation">
        <div className="bubble logo-bubble" aria-label="Logo" style={{ background: menuBg }}>
          <span className="logo-content">
            {typeof logo === 'string' ? <img src={logo} alt="Logo" className="bubble-logo" /> : logo}
          </span>
        </div>

        <button
          type="button"
          className={`bubble toggle-bubble menu-btn ${isMenuOpen ? 'open' : ''}`}
          onClick={handleToggle}
          aria-label={menuAriaLabel}
          aria-pressed={isMenuOpen}
          style={{ background: menuBg }}
        >
          <span className="menu-line" style={{ background: menuContentColor }} />
          <span className="menu-line short" style={{ background: menuContentColor }} />
        </button>
      </nav>

      {showOverlay && (
        <div ref={overlayRef} className={itemsClassName} aria-hidden={!isMenuOpen}>
          <ul className="pill-list" role="menu" aria-label="Menu links">
            {menuItems.map((item, idx) => (
              <li key={item.id ?? idx} role="none" className="pill-col">
                <a
                  role="menuitem"
                  href={item.href || '#'}
                  aria-label={item.ariaLabel || item.label}
                  aria-current={item.active ? 'true' : undefined}
                  className="pill-link"
                  onClick={(event) => {
                    if (!item.href) {
                      event.preventDefault()
                      onItemClick?.(item, idx)
                    }
                  }}
                  style={{
                    '--item-rot': `${item.rotation ?? 0}deg`,
                    // baseStyles：每颗自己的底色（不传就还用整组统一的 menuBg）
                    // activeStyles：选中态专用配色（不传就退回 hoverStyles）
                    '--pill-bg': item.active
                      ? item.activeStyles?.bgColor || item.hoverStyles?.bgColor || menuBg
                      : item.baseStyles?.bgColor || menuBg,
                    '--pill-color': item.active
                      ? item.activeStyles?.textColor || item.hoverStyles?.textColor || menuContentColor
                      : item.baseStyles?.textColor || menuContentColor,
                    '--hover-bg': item.hoverStyles?.bgColor || '#f3f4f6',
                    '--hover-color': item.hoverStyles?.textColor || menuContentColor,
                  }}
                  ref={(el) => {
                    if (el) bubblesRef.current[idx] = el
                  }}
                >
                  <span
                    className="pill-label"
                    ref={(el) => {
                      if (el) labelRefs.current[idx] = el
                    }}
                  >
                    {item.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
