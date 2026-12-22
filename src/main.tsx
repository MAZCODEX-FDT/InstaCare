import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import './index.css'
import { I18nProvider } from './i18n'
import { StoreProvider } from './data/store'
import { SmoothScroll } from './lib/motion'
import Navbar from './components/site/Navbar'
import Footer from './components/site/Footer'
import FloatingActions from './components/site/FloatingActions'
import Preloader from './components/site/Preloader'
import { BottomDock, ScrollProgress } from './components/site/Mobile'
import Home from './pages/site/Home'
import { CenterPage } from './pages/site/More'
import DoctorPage from './pages/site/DoctorPage'
import BookPage from './pages/site/Book'
import { PackagesPage } from './pages/site/Packages'
import { ContactPage, DoctorsPage, NotFound, SpecialtiesIndex, SpecialtyPage } from './pages/site/Pages'
// Dashboard is code-split so patients never download it
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const Overview = lazy(() => import('./pages/admin/Operations').then((m) => ({ default: m.Overview })))
const Bookings = lazy(() => import('./pages/admin/Operations').then((m) => ({ default: m.Bookings })))
const Enquiries = lazy(() => import('./pages/admin/Operations').then((m) => ({ default: m.Enquiries })))
const Schedule = lazy(() => import('./pages/admin/Operations').then((m) => ({ default: m.Schedule })))
const Doctors = lazy(() => import('./pages/admin/Content').then((m) => ({ default: m.Doctors })))
const Specialties = lazy(() => import('./pages/admin/Content').then((m) => ({ default: m.Specialties })))
const AdminPackages = lazy(() => import('./pages/admin/Content').then((m) => ({ default: m.Packages })))
const SiteSettings = lazy(() => import('./pages/admin/Content').then((m) => ({ default: m.SiteSettings })))

function SiteLayout() {
  return (
    <SmoothScroll>
      <Preloader />
      <ScrollProgress />
      <Navbar />
      <main className="relative z-10 bg-ivory">
        <Outlet />
      </main>
      <Footer />
      <FloatingActions />
      <BottomDock />
    </SmoothScroll>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <StoreProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Suspense fallback={<div className="min-h-screen bg-ink" />}>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route index element={<Home />} />
              <Route path="specialties" element={<SpecialtiesIndex />} />
              <Route path="specialties/:slug" element={<SpecialtyPage />} />
              <Route path="center" element={<CenterPage />} />
              <Route path="doctors" element={<DoctorsPage />} />
              <Route path="doctors/:id" element={<DoctorPage />} />
              <Route path="packages" element={<PackagesPage />} />
              <Route path="book" element={<BookPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<Overview />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="enquiries" element={<Enquiries />} />
              <Route path="schedule" element={<Schedule />} />
              <Route path="doctors" element={<Doctors />} />
              <Route path="specialties" element={<Specialties />} />
              <Route path="packages" element={<AdminPackages />} />
              <Route path="settings" element={<SiteSettings />} />
            </Route>
          </Routes>
          </Suspense>
        </BrowserRouter>
      </StoreProvider>
    </I18nProvider>
  </StrictMode>,
)
