import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/site.js'
import ScreenShell from '../components/ScreenShell.jsx'
import Reveal from '../components/Reveal.jsx'
import Folder from '../components/Folder.jsx'
import useIsPhone from '../hooks/useIsPhone.js'

// 一张项目卡：封面 + 编号 + 标题 + 一句话，点击锚点进入项目展示区
function ProjectCard({ project }) {
  return (
    <a href={`#${project.id}`} className="group flex h-full w-full flex-col bg-white text-left">
      <div className="relative overflow-hidden bg-mist">
        <img
          src={project.cover}
          alt={`${project.title} 项目首页`}
          className="aspect-[16/10] w-full object-cover"
          draggable={false}
          loading="eager"
          decoding="async"
        />
        <span className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink backdrop-blur max-[480px]:left-2 max-[480px]:top-2 max-[480px]:px-2 max-[480px]:py-1 max-[480px]:text-[10px] md:left-2 md:top-2 md:text-[9px]">
          {project.index}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-2 max-[480px]:p-3 md:p-3.5">
        <p className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-muted max-[480px]:block md:block">
          {project.en}
        </p>
        <h3 className="text-[12px] font-semibold leading-snug tracking-tight text-ink max-[480px]:mt-1 max-[480px]:text-[15px] md:mt-1 md:text-[15px]">
          {project.title}
        </h3>
        <p className="mt-1 hidden text-[10.5px] leading-[1.6] text-subtle max-[480px]:block max-[480px]:text-[12px] max-[480px]:line-clamp-2 md:line-clamp-3 md:block">
          {project.oneLiner}
        </p>
        <span className="mt-auto flex items-center gap-1 pt-1 text-[10px] font-medium text-accent max-[480px]:pt-2 max-[480px]:text-[12px] md:pt-2 md:text-[11px]">
          查看项目
          <ArrowUpRight
            size={11}
            className="transition-transform duration-500 ease-smooth group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </a>
  )
}

// 单个蓝色文件夹：滚进视口后自动展开，也可以手动点击开合。
function ProjectFolder({ items, label, introProjects, size, isPhone }) {
  const [open, setOpen] = useState(false)
  const folderRef = useRef(null)

  useEffect(() => {
    const node = folderRef.current
    if (!node) return
    let timer = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (!entry.isIntersecting) {
          setOpen(false)
          return
        }
        timer = setTimeout(() => setOpen(true), isPhone ? 900 : 2200)
      },
      { threshold: 0.45 },
    )
    io.observe(node)
    return () => {
      io.disconnect()
      if (timer) clearTimeout(timer)
    }
  }, [isPhone])

  return (
    <div className="relative" ref={folderRef}>
      <Folder
        items={items.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
        label={label}
        open={open}
        onOpenChange={setOpen}
        mode="flap"
        variant="solid"
        color="#2563eb"
        paperColor="#ffffff"
        tabPosition="right"
        layout="spread"
        size={size}
        theme="light"
        zoomOnClick={false}
        draggable={false}
        closeOnOutsideClick={false}
        peek={!isPhone}
        tilt={isPhone ? 0.2 : 0.4}
        bounce={isPhone ? 0.3 : 0.5}
      />

      {/* 没翻开时，蓝色封面上直接写项目说明；翻开后随封盖一起淡出 */}
      <div
        data-cover-intro=""
        className={`pointer-events-none absolute inset-x-0 top-[58%] flex justify-center px-5 transition-opacity duration-500 ${
          open ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="space-y-1.5 text-center max-[480px]:space-y-2">
          {introProjects.map((project) => (
            <p
              key={project.id}
              className="text-[10px] leading-[1.7] text-white/90 max-[480px]:text-[11.5px]"
            >
              <span className="font-semibold text-white">{project.title}</span> · {project.oneLiner}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}

// 第 3 屏：项目目录。恢复之前的蓝色文件夹交互。
// 桌面/平板一个文件夹装 3 张项目卡；手机端拆成 3 个文件夹纵向排列，保证卡片可读、可点。
export default function ProjectsScreen({ index, active }) {
  const [contentWidth, setContentWidth] = useState(0)
  const measureRef = useRef(null)
  const isPhone = useIsPhone()

  useEffect(() => {
    const el = measureRef.current
    if (!el) return
    const measure = () => {
      const cs = getComputedStyle(el)
      const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)
      setContentWidth(Math.max(0, el.clientWidth - pad))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // 文件夹展开后的总跨度约为 224 × 2.3 × size，用可用宽度反推，避免平板/窄屏裁切。
  // 手机端每个文件夹只放 1 张卡，可以单独按宽度放到更舒服的尺寸。
  const folderSize = isPhone
    ? Math.min(1.35, Math.max(1, (contentWidth || 350) / 280))
    : Math.min(2.05, Math.max(0.78, (contentWidth || 1200) / 515))
  const groups = isPhone ? projects.map((project) => [project]) : [projects]

  return (
    <ScreenShell id="projects" index={index} active={active} hint="继续下滑 · 浏览项目">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div
        ref={measureRef}
        className="container-page relative flex flex-1 flex-col justify-center py-10"
      >
        <Reveal className={`flex flex-1 items-center justify-center ${isPhone ? 'pt-4' : 'pt-14'}`}>
          <div className={`flex w-full flex-col items-center ${isPhone ? 'gap-10' : ''}`}>
            {groups.map((group) => (
              <ProjectFolder
                key={isPhone ? group[0].id : 'all-projects'}
                items={group}
                label={isPhone ? `PROJECT ${group[0].index}` : 'PROJECTS'}
                introProjects={group}
                size={folderSize}
                isPhone={isPhone}
              />
            ))}

            <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted max-[480px]:mt-2 max-[480px]:text-[12px] md:mt-10">
              点击蓝色文件夹展开 · 再点卡片进入项目
            </p>
          </div>
        </Reveal>
      </div>
    </ScreenShell>
  )
}
