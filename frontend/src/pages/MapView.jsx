import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { listComplaints } from '../api/client'

// Fix Leaflet default icon missing in Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Component to handle map center changes programmatically
function ChangeView({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, zoom, { animate: true })
  }, [center, zoom, map])
  return null
}

const PRIORITY_COLORS = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#22c55e' }
const CATEGORY_ICONS  = {
  Sanitation: '🗑️', Electricity: '⚡', Water: '💧',
  Roads: '🛣️', Noise: '🔊', Healthcare: '🏥', Other: '📋',
}

function createColoredIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:3px solid rgba(255,255,255,0.8);box-shadow:0 2px 8px ${color}66;"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })
}

export default function MapView() {
  const [allComplaints, setAllComplaints] = useState([])
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [searchId, setSearchId] = useState('')
  const [mapCenter, setMapCenter] = useState(null)
  const [searchError, setSearchError] = useState('')

  useEffect(() => {
    listComplaints({ limit: 500 })
      .then(r => {
        setAllComplaints(r.data)
        const withLoc = r.data.filter(c => c.latitude && c.longitude)
        setComplaints(withLoc)
        if (withLoc.length > 0) {
          setMapCenter([withLoc[0].latitude, withLoc[0].longitude])
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleVisit = () => {
    setSearchError('')
    const searchStr = searchId.trim().toUpperCase()
    if (!searchStr) return

    // Search in ALL complaints first
    const exists = allComplaints.find(c => (c.complaint_id || '').toUpperCase() === searchStr || c.id === searchStr)
    
    if (!exists) {
      setSearchError('Complaint ID not found in system')
      return
    }

    if (!exists.latitude || !exists.longitude) {
      setSearchError('Found! But this complaint has no GPS data to locate on map')
      setSelected(exists) // Still show details on the side if possible
      return
    }

    setMapCenter([exists.latitude, exists.longitude])
    setSelected(exists)
  }

  const filtered = filter === 'all' ? complaints : complaints.filter(c => c.priority === filter)

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '36px 24px', maxWidth: 1200, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
            🗺️ <span className="grad-text">Complaint Map</span>
          </h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>Visualize civic issues across the city — click any pin for details</p>
        </div>

        {/* Go to Complaint Search */}
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              placeholder="Enter Complaint ID (e.g. CMP-1001)" 
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="glass"
              style={{ padding: '10px 16px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', color: 'white', width: 240, fontSize: 13 }}
            />
            {searchError && <div style={{ position: 'absolute', top: '110%', left: 0, color: '#ef4444', fontSize: 11 }}>{searchError}</div>}
          </div>
          <button onClick={handleVisit} className="btn-primary" style={{ padding: '10px 20px', fontSize: 13 }}>
            Visit Spot 📍
          </button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { key: 'all', label: `All (${complaints.length})`, color: '#3b82f6' },
          { key: 'HIGH',   label: `🚨 High (${complaints.filter(c => c.priority === 'HIGH').length})`,   color: '#ef4444' },
          { key: 'MEDIUM', label: `⚠️ Medium (${complaints.filter(c => c.priority === 'MEDIUM').length})`, color: '#f59e0b' },
          { key: 'LOW',    label: `✅ Low (${complaints.filter(c => c.priority === 'LOW').length})`,    color: '#22c55e' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            style={{
              padding: '8px 18px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer',
              border: `1px solid ${filter === f.key ? f.color : 'rgba(255,255,255,0.1)'}`,
              background: filter === f.key ? `${f.color}22` : 'rgba(255,255,255,0.04)',
              color: filter === f.key ? f.color : '#9ca3af',
              transition: 'all 0.2s',
            }}>
            {f.label}
          </button>
        ))}
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 320px' : '1fr', gap: 20 }}>
        {/* Map */}
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
          style={{ borderRadius: 20, overflow: 'hidden', height: 560, border: '1px solid rgba(255,255,255,0.08)' }}>
          {!loading && mapCenter && (
            <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              <ChangeView center={mapCenter} zoom={15} />
              {/* Heatmap-style circles */}
              {filtered.map(c => (
                <CircleMarker key={`hm-${c.id}`}
                  center={[c.latitude, c.longitude]}
                  radius={22} pathOptions={{ color: 'transparent', fillColor: PRIORITY_COLORS[c.priority] || '#3b82f6', fillOpacity: 0.08 }}
                />
              ))}
              {/* Actual markers */}
              {filtered.map(c => (
                <Marker key={c.id}
                  position={[c.latitude, c.longitude]}
                  icon={createColoredIcon(PRIORITY_COLORS[c.priority] || '#3b82f6')}
                  eventHandlers={{ click: () => setSelected(c) }}>
                  <Popup>
                    <div style={{ fontFamily: 'Inter, sans-serif', minWidth: 200 }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>{c.title}</div>
                      <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>{c.location}</div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span style={{ background: `${PRIORITY_COLORS[c.priority]}22`, color: PRIORITY_COLORS[c.priority], borderRadius: 4, padding: '2px 8px', fontSize: 12, fontWeight: 700 }}>
                          {c.priority}
                        </span>
                        <span style={{ background: '#e0e7ff', color: '#3730a3', borderRadius: 4, padding: '2px 8px', fontSize: 12 }}>
                          {c.category}
                        </span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
          {loading && (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' }}>
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid transparent', borderTopColor: '#3b82f6' }} />
            </div>
          )}
        </motion.div>

        {/* Selected complaint detail */}
        {selected && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="glass" style={{ borderRadius: 20, padding: '24px', overflowY: 'auto', maxHeight: 560 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, color: '#f1f5f9' }}>Complaint Details</h3>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 18 }}>✕</button>
            </div>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{CATEGORY_ICONS[selected.category] || '📋'}</div>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>{selected.complaint_id}</div>
            <h4 style={{ fontWeight: 700, fontSize: 17, marginBottom: 12, color: '#f1f5f9' }}>{selected.title}</h4>
            <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>{selected.description}</p>
            {[
              ['Category',    selected.category],
              ['Department',  selected.department],
              ['Priority',    selected.priority],
              ['Status',      selected.status],
              ['Location',    selected.location || 'N/A'],
              ['Reported by', selected.citizen_name || 'Anonymous'],
              ['Date',        selected.created_at ? new Date(selected.created_at).toLocaleDateString('en-IN') : 'N/A'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 13 }}>
                <span style={{ color: '#6b7280' }}>{k}</span>
                <span style={{ color: '#e2e8f0', fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <a href={`/track`} style={{ flex: 1 }}>
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: 13 }}>
                  🔍 Track Issue
                </button>
              </a>
              {selected.latitude && selected.longitude && (
                <a 
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selected.latitude},${selected.longitude}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ flex: 1 }}
                >
                  <button className="btn-ghost" style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: 13, border: '1px solid #3b82f6', color: '#60a5fa' }}>
                    🚗 Get Directions
                  </button>
                </a>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Legend */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        style={{ marginTop: 20, display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: '#6b7280' }}>Map Legend:</span>
        {Object.entries(PRIORITY_COLORS).map(([p, c]) => (
          <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: c, border: '2px solid rgba(255,255,255,0.5)' }} />
            <span style={{ fontSize: 13, color: '#9ca3af' }}>{p} Priority</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 14, borderRadius: 7, background: 'rgba(59,130,246,0.2)', border: '1px dashed #3b82f6' }} />
          <span style={{ fontSize: 13, color: '#9ca3af' }}>Density Heatmap</span>
        </div>
      </motion.div>
    </div>
  )
}
