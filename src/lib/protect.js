// ============================================================================
// 静默内容防护（第 ① 层：劝阻层）
//
// 设计原则：访客完全无感——不弹窗、不提示、不加可见遮罩、不影响滚动与点击。
// 只在有人试图「保存图片 / 查看源码 / 打开开发者工具」时静默拦下。
// 这是提高门槛的劝阻层，不是安全边界：F12 与截图仍可绕过，
// 真正的溯源靠 scripts/watermark.mjs 的盲水印与平铺淡文字。
//
// 调试开关：地址加 ?noprotect=1 即临时停用（不写入 UI，方便自己排查问题）。
// ============================================================================
import { useEffect } from 'react'

const DEV_BYPASS_KEY = 'noprotect'

function bypassed() {
  try {
    return new URLSearchParams(window.location.search).get(DEV_BYPASS_KEY) === '1'
  } catch {
    return false
  }
}

// 只拦图片/视频上的右键，别的地方保留系统菜单（翻译、复制链接等正常功能不受影响）
function isMediaTarget(target) {
  if (!(target instanceof Element)) return false
  return Boolean(target.closest('img, video, [data-protected]'))
}

export function useContentProtection() {
  useEffect(() => {
    if (bypassed()) return undefined

    const onContextMenu = (e) => {
      if (isMediaTarget(e.target)) e.preventDefault()
    }
    const onDragStart = (e) => {
      if (isMediaTarget(e.target)) e.preventDefault()
    }
    const onSelectStart = (e) => {
      if (isMediaTarget(e.target)) e.preventDefault()
    }
    const onKeyDown = (e) => {
      const mod = e.ctrlKey || e.metaKey
      const key = e.key?.toLowerCase()
      // 保存网页 / 查看源码 / 开发者工具 / 截图键
      const blocked =
        (mod && (key === 's' || key === 'u')) ||
        (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        e.key === 'F12' ||
        e.key === 'PrintScreen'
      if (blocked) e.preventDefault()
    }

    document.addEventListener('contextmenu', onContextMenu)
    document.addEventListener('dragstart', onDragStart)
    document.addEventListener('selectstart', onSelectStart)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('contextmenu', onContextMenu)
      document.removeEventListener('dragstart', onDragStart)
      document.removeEventListener('selectstart', onSelectStart)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])
}

export default useContentProtection
