import { lazy, Suspense, useEffect, useRef } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import ArchiveHeader from './components/ArchiveHeader'
import SiteFooter from './components/SiteFooter'
import LoadingFallback from './components/LoadingFallback'

const HomePage = lazy(() => import('./pages/HomePage'))
const InvitePage = lazy(() => import('./pages/InvitePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const RsvpDashboardPage = lazy(() => import('./pages/RsvpDashboardPage'))

function RouteEffects() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    // Focusing the main landmark also announces route changes to keyboard users.
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <a className="skip-link" href="#main-content">
        Đến nội dung chính
      </a>
      <div className="preview-banner">
        <span className="preview-dot" aria-hidden="true" />
        Bản xem trước · Nội dung mẫu, chưa phải lời mời chính thức
      </div>
      <div className="site-shell">
        {/* <ArchiveHeader /> */}
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/invite/:slug" element={<InvitePage />} />
              <Route path="/invite" element={<NotFoundPage invitation />} />
              <Route path="/admin/rsvp" element={<RsvpDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        {/* <SiteFooter /> */}
      </div>
      <RouteEffects />
    </BrowserRouter>
  )
}
