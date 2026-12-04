import { ArrowDown } from 'lucide-react'

// 单屏外壳：严格一屏高 + 吸附对齐，屏内内容由 ScrollPage 传入的 active 驱动
export default function ScreenShell({
  id,
  index,
  active,
  dark = false,
  last = false,
  hint = '继续下滑',
  // 桌面端是否也显示下滑指引：默认关（其他屏桌面端保持纯净）；
  // 打开后手机（≤480）与 PC（≥1024）都显示，中间档平板维持隐藏
  hintOnDesktop = false,
  // 紧凑指引：上下留白从 24/20px 压到 12/8px，给首屏视频这类「底色深、内容贴边」的屏省出黑色留白
  hintTight = false,
  bg = 'bg-surface',
  dataProject,
  dataNavBlock,
  children,
}) {
  // 指引的响应式显隐：默认仅手机；hintOnDesktop 时补上 PC 端
  const hintVisibility = hintOnDesktop
    ? 'hidden max-[480px]:flex lg:flex'
    : 'hidden max-[480px]:flex'
  // 指引的上下留白：默认宽松；hintTight 时收紧（深底首屏少留黑边）
  const hintSpacing = hintTight
    ? 'pt-3 pb-2'
    : 'pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]'
  return (
    <section
      id={id}
      data-screen-index={index}
      data-project={dataProject}
      data-nav-block={dataNavBlock}
      className={`screen-block relative flex flex-col overflow-hidden max-[480px]:overflow-y-visible max-[480px]:overflow-x-clip ${bg} ${
        dark ? 'text-white' : 'text-ink'
      }`}
    >
      {children}

      {/* 「继续下滑」提示：手机上没有 hover、也没有导航，这个提示是唯一的引导。
          桌面端默认隐藏（视觉与改动前一致）；传 hintOnDesktop 的屏（如个人信息屏）
          会在 PC 端一并显示，文案用各屏自己的 hint */}
      {!last && (
        <div
          className={`pointer-events-none ${hintVisibility} items-center justify-center gap-2 ${hintSpacing} font-mono text-[11px] uppercase tracking-[0.18em] lg:pt-8 lg:text-[12px] ${
            dark ? 'text-white/55' : 'text-muted'
          }`}
        >
          <span>{hint}</span>
          <ScrollArrow dark={dark} />
        </div>
      )}
    </section>
  )
}

export function ScrollArrow({ dark = false }) {
  return <ArrowDown size={12} className={`animate-bob ${dark ? 'text-white' : 'text-accent'}`} />
}
