import { useEffect, useState } from 'react'

// 全站唯一的移动端判定来源：手机竖屏 320~480px。
// 平板与桌面一律返回 false —— 它们沿用现有的桌面布局，不做任何改动。
const PHONE_QUERY = '(max-width: 480px)'

export default function useIsPhone() {
  const [isPhone, setIsPhone] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(PHONE_QUERY).matches
  )

  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY)
    const onChange = (event) => setIsPhone(event.matches)

    setIsPhone(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return isPhone
}
