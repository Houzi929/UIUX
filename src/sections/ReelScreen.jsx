import { ArrowDown } from 'lucide-react'
import { introImages } from '../data/site.js'
import ScreenShell from '../components/ScreenShell.jsx'
import useIsPhone from '../hooks/useIsPhone.js'

// 第 1 屏：封面视频。使用 16:9 MP4 静音自动循环播放；
// 原 cover.webp 保留为 poster，视频加载前 / 不支持时仍能看到封面。
export default function ReelScreen({ index, active }) {
  const isPhone = useIsPhone()

  return (
    <ScreenShell
      id="reel"
      index={index}
      active={active}
      bg="bg-surface"
      hint="向下滑动 · 开始浏览"
      hintTight
    >
      <div className="relative z-10 overflow-hidden bg-[#171126]">
        {/* 视频底部 10% 是 AI 生成的错误标签区域，直接裁掉；上面再盖一层渐变让裁切过渡自然。 */}
        <div className="relative" style={{ clipPath: 'inset(0 0 10% 0)' }}>
          <video
            src={introImages.coverVideo}
            poster={introImages.cover}
            aria-label="2026 作品集封面 · Design in Motion"
            className="block h-auto w-full bg-surface object-contain"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[8%] bg-gradient-to-t from-[#171126] to-transparent" />
        </div>

        {/* 用同色底栏承载修正后的正确标签，视频循环时不会再透出错字。 */}
        <div className="absolute inset-x-0 bottom-0 h-[10%] bg-[#171126]" />
        <img
          src={introImages.coverLabels}
          alt="AI 提效、AI 辅助工作流设计、电商垂直经验、0-1 产品设计"
          className="pointer-events-none absolute bottom-[1%] left-[0.8%] z-20 block h-auto w-[68.2%] select-none"
          decoding="async"
          draggable="false"
        />
        {/* PC 端指引压在封面下缘，白字 + 投影保证亮色画面上可读；手机端用 ScreenShell 的底部指引 */}
        {!isPhone && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex animate-hint-blink items-center justify-end gap-2 pr-5 font-mono text-[12px] uppercase tracking-[0.18em] text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
            <span>向下滑动 · 开始浏览</span>
            <ArrowDown size={14} strokeWidth={2.5} className="animate-bob" />
          </div>
        )}
      </div>
      {/* 封面四周留白处的浅色网格，跟项目屏同一套 */}
      <div className="grid-lines pointer-events-none absolute inset-0 z-0 opacity-60" aria-hidden="true" />
    </ScreenShell>
  )
}
