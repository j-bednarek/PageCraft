import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './assets/components/ProtectedRoute'
import Landing from './pages/landing/Landing'
import PageLoader from './assets/components/PageLoader'
import './App.css'

// The shared layout of the other pages (their nav and footer) is not needed on
// the landing, so it loads with them instead of in the first bundle.
const loadLayout = () => import('./assets/components/AppLayout')
const loadAccount = () => import('./pages/account/Account')
const loadEditor = () => import('./pages/editor/EditorPage')
const loadTemplates = () => import('./pages/templateGallery/TemplateGallery')

const AppLayout = lazy(loadLayout)
const Account = lazy(loadAccount)
const EditorPage = lazy(loadEditor)
const TemplateGallery = lazy(loadTemplates)

function prefetchPages() {
  loadLayout()
  loadTemplates()
  loadAccount()
  loadEditor()
}

const PaletteSwitcher = import.meta.env.DEV ? lazy(() => import('./dev/PaletteSwitcher')) : null

function App() {
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetchPages, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = setTimeout(prefetchPages, 2000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/landing" element={<Navigate to="/" replace />} />

            <Route element={<AppLayout />}>
              <Route path="/templates" element={<TemplateGallery />} />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <Account />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route
              path="/editor/:id"
              element={
                <ProtectedRoute>
                  <EditorPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/editor/new/:templateKey"
              element={
                <ProtectedRoute>
                  <EditorPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
        {PaletteSwitcher && (
          <Suspense fallback={null}>
            <PaletteSwitcher />
          </Suspense>
        )}
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
