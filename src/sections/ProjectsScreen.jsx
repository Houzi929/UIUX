import { introImages, projects } from '../data/site.js'
import ScreenShell from '../components/ScreenShell.jsx'

// 0.2.png 里三张卡从左到右依次是：独立站 / 易校园 / 运营设计。
// 图片本身不再用 Folder 组件翻页，只在卡片位置盖透明热区保留跳转。
const HOTSPOTS = [
  { id: 'unicus', left: '2.5%', top: '25%', width: '31%', height: '69%' },
  { id: 'yixiaoyuan', left: '34.5%', top: '25%', width: '31%', height: '69%' },
  { id: 'jd-back-to-school', left: '66.5%', top: '25%', width: '31%', height: '69%' },
]

// 第 3 屏：项目目录图。点击图上三张卡进入对应项目展示区。
export default function ProjectsScreen({ index, active }) {
  return (
    <ScreenShell id="projects" index={index} active={active} hint="继续下滑 · 浏览项目">
      <div className="relative z-10 flex flex-1 items-center justify-center">
        <div className="relative w-full">
          <img
            src={introImages.projects}
            alt="视觉作品目录 · 独立站 / 易校园 / 运营设计"
            className="block h-auto w-full"
            decoding="async"
          />
          {HOTSPOTS.map(({ id, ...style }) => {
            const project = projects.find((item) => item.id === id)
            if (!project) return null
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-label={`进入${project.title}`}
                title={`进入${project.title}`}
                style={style}
                className="absolute rounded-[2rem] ring-0 ring-accent/60 transition-all duration-300 hover:ring-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/80"
              />
            )
          })}
        </div>
      </div>
    </ScreenShell>
  )
}
