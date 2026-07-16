import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { listComplaints } from '../api/client'

const PRIORITY_COLORS = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#22c55e' }
const STATUS_COLORS = { 'Pending': '#f59e0b', 'Classified': '#3b82f6', 'In Progress': '#8b5cf6', 'Resolved': '#10b981' }

export default function Inbox() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch all complaints
    listComplaints({ limit: 100 })
      .then(res => setComplaints(res.data))
      .catch(err => console.error("Failed to load inbox", err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '36px 24px', maxWidth: 1200, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
            📥 <span className="grad-text">Incoming Mail & Reports</span>
          </h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>Live feed of all complaints and their AI classifications.</p>
        </div>
        <div style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', padding: '8px 16px', borderRadius: 20, color: '#60a5fa', fontWeight: 600, fontSize: 14 }}>
          Total Received: {complaints.length}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass" style={{ borderRadius: 20, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#9ca3af' }}>Loading mailbox...</div>
        ) : complaints.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#9ca3af' }}>No complaints found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th style={{ padding: '16px 24px', color: '#94a3b8', fontWeight: 600, fontSize: 13 }}>ID & Date</th>
                  <th style={{ padding: '16px 24px', color: '#94a3b8', fontWeight: 600, fontSize: 13 }}>Sender</th>
                  <th style={{ padding: '16px 24px', color: '#94a3b8', fontWeight: 600, fontSize: 13, width: '30%' }}>Subject / Query</th>
                  <th style={{ padding: '16px 24px', color: '#94a3b8', fontWeight: 600, fontSize: 13 }}>Location</th>
                  <th style={{ padding: '16px 24px', color: '#94a3b8', fontWeight: 600, fontSize: 13 }}>AI Classification</th>
                  <th style={{ padding: '16px 24px', color: '#94a3b8', fontWeight: 600, fontSize: 13 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={c.id} 
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ fontWeight: 700, color: '#e2e8f0', fontSize: 14 }}>{c.complaint_id}</div>
                      <div style={{ color: '#6b7280', fontSize: 12, marginTop: 4 }}>
                        {new Date(c.created_at).toLocaleString(undefined, { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ color: '#f8fafc', fontSize: 14 }}>{c.citizen_name || 'Anonymous'}</div>
                      <div style={{ color: '#6b7280', fontSize: 12, marginTop: 2 }}>{c.citizen_email || 'No email'}</div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ color: '#f8fafc', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{c.title}</div>
                      <div style={{ color: '#9ca3af', fontSize: 13, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {c.description}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ color: '#93c5fd', fontSize: 13, fontWeight: 500 }}>
                        📍 {c.location || 'Not Specified'}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
                        <span style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)', padding: '4px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>
                          {c.department}
                        </span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <span style={{ color: '#9ca3af', fontSize: 12 }}>Cat: {c.category}</span>
                          <span style={{ color: PRIORITY_COLORS[c.priority], fontSize: 12, fontWeight: 700 }}>• {c.priority}</span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{ 
                        background: `${STATUS_COLORS[c.status] || '#6b7280'}22`, 
                        color: STATUS_COLORS[c.status] || '#9ca3af', 
                        padding: '6px 12px', 
                        borderRadius: 20, 
                        fontSize: 12, 
                        fontWeight: 700,
                        border: `1px solid ${STATUS_COLORS[c.status] || '#6b7280'}44`
                      }}>
                        {c.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}
