import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import ToastHost from './components/ToastHost'
import Intro from './pages/Intro'
import Welcome from './pages/Welcome'
import Kingdom from './pages/Kingdom'
import LevelSelect from './pages/LevelSelect'
import Mission from './pages/Mission'
import Summary from './pages/Summary'
import Achievements from './pages/Achievements'
import Profile from './pages/Profile'
import { useGameStore } from './store/gameStore'

function MissionRoute() {
  const { levelId } = useParams()
  return <Mission key={levelId} />
}

function AppContent() {
  const location = useLocation()
  const navigate = useNavigate()
  const isIntro = location.pathname === '/intro'

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    const parentRoutes = {
      '/levels': '/kingdom',
      '/kingdom': '/welcome',
      '/achievements': '/kingdom',
      '/profile': '/kingdom',
    }

    const getParentRoute = (path) => {
      if (path.startsWith('/mission/')) return '/levels'
      if (path.startsWith('/summary/')) return '/kingdom'
      return parentRoutes[path]
    }

    let backListener
    CapacitorApp.addListener('backButton', () => {
      const path = window.location.hash.replace(/^#/, '') || '/welcome'
      const parent = getParentRoute(path)
      if (parent) {
        navigate(parent, { replace: true })
      } else if (path === '/welcome' || path === '/intro' || path === '/') {
        CapacitorApp.exitApp()
      } else {
        navigate(-1)
      }
    }).then((listener) => {
      backListener = listener
    })

    return () => {
      backListener?.remove()
    }
  }, [navigate])

  return (
    <div className="app-bg relative min-h-screen">
      {!isIntro && <ToastHost />}
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Navigate to="/welcome" replace />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/intro" element={<Intro />} />
          <Route path="/kingdom" element={<Kingdom />} />
          <Route path="/levels" element={<LevelSelect />} />
          <Route path="/mission/:levelId" element={<MissionRoute />} />
          <Route path="/summary/:levelId" element={<Summary />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default function App() {
  const checkDailyStreak = useGameStore((state) => state.checkDailyStreak)

  useEffect(() => {
    checkDailyStreak()
  }, [checkDailyStreak])

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {})
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {})
    if (Capacitor.getPlatform() === 'android') {
      StatusBar.setBackgroundColor({ color: '#15100a' }).catch(() => {})
    }
  }, [])

  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  )
}
