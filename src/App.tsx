import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Nav from './components/Nav'
import ScrollManager from './components/ScrollManager'
import Footer from './components/Footer'
import Home from './pages/Home'
import OurWhy from './pages/OurWhy'
import OurProcess from './pages/OurProcess'
import Intake from './pages/Intake'
import Portal from './pages/Portal'
import Admin from './pages/Admin'
import PictureThis, { PICTURE_THIS_SLUG } from './pages/PictureThis'

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Nav />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          {/* Standalone, no site chrome. */}
          <Route path={`/${PICTURE_THIS_SLUG}`} element={<PictureThis />} />

          <Route element={<SiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/purpose" element={<OurWhy />} />
            <Route path="/our-process" element={<OurProcess />} />
            {/* Direct link only: absent from nav and footer, marks itself
                noindex. */}
            <Route path="/intake" element={<Intake />} />
            <Route path="/portal" element={<Portal />} />
            <Route path="/admin" element={<Admin />} />
          </Route>

          {/* Retired pages. These URLs are in the old site's history and in
              emails already sent, so they redirect rather than 404. */}
          {/* The splash that used to sit at the root is gone, so the home
              page is the root. /home is in the old site's links. */}
          <Route path="/home" element={<Navigate to="/" replace />} />
          {/* Giving Back is retired. The URL is in the wild, so it lands on
              the home page rather than nowhere. */}
          <Route path="/giving-back" element={<Navigate to="/" replace />} />
          <Route path="/documentaries" element={<Navigate to="/purpose" replace />} />
          {/* Our Why became Purpose. The old address is in the wild. */}
          <Route path="/our-why" element={<Navigate to="/purpose" replace />} />
          <Route path="/digitizing-services" element={<Navigate to="/our-process" replace />} />
          <Route path="/audio" element={<Navigate to="/our-process" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
