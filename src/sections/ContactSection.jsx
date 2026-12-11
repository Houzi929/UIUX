import { introImages } from '../data/site.js'
import ScreenShell from '../components/ScreenShell.jsx'
import VisitorCounter from '../components/VisitorCounter.jsx'

// 封底：37.png 整页图，联系方式已经写在图里。
export default function ContactSection({ index, active, last }) {
  return (
    <ScreenShell id="contact" index={index} active={active} last={last} bg="bg-surface" hint="">
      <div className="relative z-10 flex flex-1 items-end justify-center">
        <div className="flex w-full flex-col items-center gap-3">
          <img
            src={introImages.backCover}
            alt="感谢观看 · 联系方式"
            className="block h-auto w-full"
            decoding="async"
          />
          <VisitorCounter />
        </div>
      </div>
    </ScreenShell>
  )
}
