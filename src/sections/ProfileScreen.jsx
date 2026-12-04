import { introImages } from '../data/site.js'
import ScreenShell from '../components/ScreenShell.jsx'

// 第 2 屏：个人介绍。原先是可交互的技能气泡 / 卡片 / 光环，
// 现在按 0.1.png 整页展示，文字、个人信息与二维码都在图里。
export default function ProfileScreen({ index, active }) {
  return (
    <ScreenShell id="profile" index={index} active={active} hint="继续下滑 · 查看项目" hintOnDesktop>
      <div className="relative z-10 flex flex-1 items-center justify-center">
        <img
          src={introImages.profile}
          alt="个人介绍 · 你好，我是吴元畅"
          className="block h-auto w-full"
          decoding="async"
        />
      </div>
    </ScreenShell>
  )
}
