import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { trackComplaint } from '../api/client'

const STATUS_STEPS = ['Submitted', 'Classified', 'In Progress', 'Resolved']
const PRIORITY_COLORS = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#22c55e' }
const PRIORITY_BG = { HIGH: 'rgba(239,68,68,0.15)', MEDIUM: 'rgba(245,158,11,0.15)', LOW: 'rgba(34,197,94,0.15)' }

function StatusTimeline({ history }) {
  return (
    <div style={{ position: 'relative', paddingLeft: 32 }}>
      <div style={{ position: 'absolute', left: 11, top: 8, bottom: 8, width: 2, background: 'rgba(255,255,255,0.08)' }} />
      {history.map((h, i) => {
        const isLatest = i === history.length - 1
        const colorMap = { Submitted: '#6366f1', Classified: '#eab308', 'In Progress': '#0ea5e9', Resolved: '#22c55e' }
        const color = colorMap[h.status] || '#6b7280'
        return (
          <motion.div key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            style={{ position: 'relative', marginBottom: i < history.length - 1 ? 24 : 0 }}>
            {/* Dot */}
            <div style={{ position: 'absolute', left: -28, top: 4, width: 16, height: 16, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1,
              boxShadow: isLatest ? `0 0 12px ${color}88` : 'none' }}>
              {isLatest && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} />}
            </div>
            <div className="glass" style={{ borderRadius: 12, padding: '14px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <span style={{ background: `${color}22`, color, border: `1px solid ${color}44`, borderRadius: 20, padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>
                    {h.status}
                  </span>
                  <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 8, lineHeight: 1.5 }}>{h.note}</p>
                  <p style={{ color: '#4b5563', fontSize: 12, marginTop: 4 }}>by {h.updated_by}</p>
                </div>
                <span style={{ color: '#4b5563', fontSize: 12, flexShrink: 0 }}>
                  {new Date(h.timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

function ProgressBar({ status }) {
  const idx = STATUS_STEPS.indexOf(status)
  const pct = idx < 0 ? 0 : Math.round(((idx + 1) / STATUS_STEPS.length) * 100)
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b7280', marginBottom: 8 }}>
        {STATUS_STEPS.map((s, i) => (
          <span key={s} style={{ color: i <= idx ? '#60a5fa' : '#4b5563', fontWeight: i === idx ? 700 : 400 }}>{s}</span>
        ))}
      </div>
      <div style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 100, overflow: 'hidden' }}>
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', background: status === 'Resolved' ? 'linear-gradient(90deg,#22c55e,#4ade80)' : 'linear-gradient(90deg,#2563eb,#7c3aed)', borderRadius: 100 }} />
      </div>
    </div>
  )
}

export default function Track() {
  const [input, setInput] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleTrack = async () => {
    if (!input.trim()) return
    setLoading(true)
    setData(null)
    setError(null)
    try {
      const res = await trackComplaint(input.trim().toUpperCase())
      setData(res.data)
    } catch (err) {
      setError(err?.response?.status === 404
        ? `Complaint "${input.trim().toUpperCase()}" not found. Please check the ID.`
        : 'Backend offline. Start the API server first.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '36px 24px', maxWidth: 800, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32, textAlign: 'center' }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>🔍 Track Complaint</h1>
        <p style={{ color: '#6b7280', fontSize: 14 }}>Enter your complaint ID to see real-time status and history</p>
      </motion.div>

      {/* Search box */}
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
        className="glass" style={{ borderRadius: 20, padding: '28px 28px', marginBottom: 28 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <input className="input-field" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleTrack()}
            placeholder="e.g. CMP-1000 or CMP-AB12CD34"
            style={{ flex: 1, fontSize: 16, letterSpacing: 1 }} />
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className="btn-primary" onClick={handleTrack} disabled={loading}
            style={{ flexShrink: 0 }}>
            {loading ? '⏳' : '🔍 Track'}
          </motion.button>
        </div>

        {/* Sample IDs */}
        <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#4b5563' }}>Try:</span>
          {['CMP-1000', 'CMP-1001', 'CMP-1002', 'CMP-1003'].map(id => (
            <button key={id} className="btn-ghost" onClick={() => { setInput(id); }} style={{ padding: '4px 12px', fontSize: 12 }}>{id}</button>
          ))}
        </div>
      </motion.div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ padding: '16px 20px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 14, color: '#fca5a5', marginBottom: 24 }}>
            ⚠️ {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      <AnimatePresence>
        {data && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {/* Header card */}
            <div className="glass" style={{ borderRadius: 20, padding: '28px', marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>Complaint ID</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#60a5fa', letterSpacing: 1 }}>{data.complaint_id}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className={`badge-${data.priority?.toLowerCase()}`} style={{ padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
                    {data.priority === 'HIGH' ? '🚨' : data.priority === 'MEDIUM' ? '⚠️' : '✅'} {data.priority}
                  </span>
                  <span style={{ padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, background: 'rgba(139,92,246,0.15)', color: '#c4b5fd', border: '1px solid rgba(139,92,246,0.3)' }}>
                    {data.category}
                  </span>
                </div>
              </div>

              <h2 style={{ fontWeight: 700, fontSize: 20, marginBottom: 10, color: '#f1f5f9' }}>{data.title}</h2>
              <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>{data.description}</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'Department', value: data.department },
                  { label: 'Location',   value: data.location || 'N/A' },
                  { label: 'Submitted',  value: data.created_at ? new Date(data.created_at).toLocaleDateString('en-IN') : 'N/A' },
                  { label: 'AI Confidence', value: data.ai_confidence ? `${Math.round(data.ai_confidence * 100)}%` : 'N/A' },
                ].map(({ label, value }) => (
                  <div key={label} className="glass" style={{ borderRadius: 12, padding: '12px 14px' }}>
                    <div style={{ fontSize: 11, color: '#4b5563', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{value}</div>
                  </div>
                ))}
              </div>

              <ProgressBar status={data.status} />
            </div>

            {/* Timeline */}
            <div className="glass" style={{ borderRadius: 20, padding: '28px' }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 24 }}>📜 Status Timeline</h3>
              {data.history?.length > 0
                ? <StatusTimeline history={data.history} />
                : <p style={{ color: '#6b7280', fontSize: 14 }}>No history available yet.</p>
              }
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
