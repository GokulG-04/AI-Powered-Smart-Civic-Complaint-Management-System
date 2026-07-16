import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import Landing from './pages/Landing'
import Submit from './pages/Submit'
import Dashboard from './pages/Dashboard'
import Track from './pages/Track'
import MapView from './pages/MapView'
import Inbox from './pages/Inbox'

function Navbar() {
  const [open, setOpen] = useState(false)
  const links = [
    { to: '/',          label: 'Home',      icon: '🏠' },
    { to: '/submit',    label: 'Report',    icon: '📝' },
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/track',     label: 'Track',     icon: '🔍' },
    { to: '/map',       label: 'Map',       icon: '🗺️' },
    { to: '/inbox',     label: 'Inbox',     icon: '📬' },
  ]

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: 'rgba(3,7,18,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.07)',
      padding: '0 24px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      {/* Logo */}
      <NavLink to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
        }}>🏛️</div>
        <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 20, color: '#f9fafb' }}>
          Civic<span style={{ color: '#60a5fa' }}>AI</span>
        </span>
      </NavLink>

      {/* Desktop Links */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            style={({ isActive }) => ({
              textDecoration: 'none',
              padding: '7px 16px',
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 500,
              color: isActive ? '#60a5fa' : '#9ca3af',
              background: isActive ? 'rgba(96,165,250,0.1)' : 'transparent',
              border: isActive ? '1px solid rgba(96,165,250,0.2)' : '1px solid transparent',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            })}
          >
            <span>{l.icon}</span> {l.label}
          </NavLink>
        ))}
      </div>

      {/* CTA */}
      <NavLink to="/submit" style={{ textDecoration: 'none' }}>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          className="btn-primary"
          style={{ padding: '8px 20px', fontSize: 14 }}
        >
          + Report Issue
        </motion.button>
      </NavLink>
    </nav>
  )
}

export default function App() {
  return (
    <Router>
      <Navbar />
      <div style={{ paddingTop: 64 }}>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/"          element={<Landing />} />
            <Route path="/submit"    element={<Submit />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/track"     element={<Track />} />
            <Route path="/map"       element={<MapView />} />
            <Route path="/inbox"     element={<Inbox />} />
          </Routes>
        </AnimatePresence>
      </div>
    </Router>
  )
}
