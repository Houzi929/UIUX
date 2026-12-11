import ScrollPage from './pages/ScrollPage.jsx'
import { useContentProtection } from './lib/protect.js'

export default function App() {
  // 静默防护，不影响任何正常浏览与点击
  useContentProtection()
  return <ScrollPage />
}
