import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { getDashStats } from '../api/client'

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#22c55e', '#f97316']

const PRIORITY_COLORS = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#22c55e' }
const STATUS_COLORS = {
  Submitted: '#6366f1', Classified: '#eab308',
  'In Progress': '#0ea5e9', Resolved: '#22c55e'
}

function StatCard({ icon, value, label, color, sub }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className="glass" style={{ borderRadius: 18, padding: '24px 20px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -20, right: -20, width: 90, height: 90, borderRadius: '50%', background: color, opacity: 0.12 }} />
      <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 36, fontWeight: 800, color, marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 13, color: '#9ca3af', fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>{sub}</div>}
    </motion.div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 14px' }}>
        <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || '#60a5fa', fontSize: 14, fontWeight: 600 }}>{p.name}: {p.value}</p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getDashStats()
      .then(r => setStats(r.data))
      .catch(() => setError('Could not connect to backend. Please start the API server.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid transparent', borderTopColor: '#3b82f6' }} />
    </div>
  )

  if (error) return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="glass" style={{ borderRadius: 20, padding: 40, textAlign: 'center', maxWidth: 480 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
        <h2 style={{ color: '#f87171', marginBottom: 12 }}>Backend Offline</h2>
        <p style={{ color: '#94a3b8', fontSize: 14 }}>{error}</p>
        <p style={{ color: '#6b7280', fontSize: 13, marginTop: 12 }}>Run: <code style={{ color: '#818cf8' }}>uvicorn main:app --reload</code> in the <code style={{ color: '#818cf8' }}>backend/</code> folder.</p>
      </div>
    </div>
  )

  const priorityData = stats ? [
    { name: 'High 🚨', value: stats.priority.HIGH,   fill: '#ef4444' },
    { name: 'Medium ⚠️', value: stats.priority.MEDIUM, fill: '#f59e0b' },
    { name: 'Low ✅',   value: stats.priority.LOW,    fill: '#22c55e' },
  ] : []

  const statusData = stats ? [
    { name: 'Submitted',   value: stats.submitted,   fill: '#6366f1' },
    { name: 'Classified',  value: stats.classified,  fill: '#eab308' },
    { name: 'In Progress', value: stats.in_progress, fill: '#0ea5e9' },
    { name: 'Resolved',    value: stats.resolved,    fill: '#22c55e' },
  ] : []

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '36px 24px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
          📊 <span className="grad-text">Analytics Dashboard</span>
        </h1>
        <p style={{ color: '#6b7280', fontSize: 14 }}>Live city complaint intelligence — powered by AI + RPA automation</p>
      </motion.div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon="📋" value={stats.total}            label="Total Complaints"    color="#3b82f6" />
        <StatCard icon="✅" value={stats.resolved}         label="Resolved"            color="#22c55e" sub={`${stats.resolution_rate}% rate`} />
        <StatCard icon="⚙️" value={stats.in_progress}      label="In Progress"         color="#0ea5e9" />
        <StatCard icon="🔴" value={stats.priority?.HIGH}   label="High Priority"       color="#ef4444" />
        <StatCard icon="⏱️" value={`${stats.avg_resolution_hours}h`} label="Avg Resolution" color="#8b5cf6" />
        <StatCard icon="🧠" value={stats.classified}       label="AI-Classified"       color="#f59e0b" />
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20, marginBottom: 20 }}>
        {/* 7-day trend */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
          className="glass" style={{ borderRadius: 20, padding: '24px 20px' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>📈 7-Day Complaint Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={stats.trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#4b5563" tick={{ fill: '#6b7280', fontSize: 12 }} />
              <YAxis stroke="#4b5563" tick={{ fill: '#6b7280', fontSize: 12 }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2.5} dot={{ fill: '#3b82f6', r: 4 }} name="Complaints" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Category bar chart */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
          className="glass" style={{ borderRadius: 20, padding: '24px 20px' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>🗂️ Category Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.categories} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" stroke="#4b5563" tick={{ fill: '#6b7280', fontSize: 12 }} allowDecimals={false} />
              <YAxis type="category" dataKey="category" stroke="#4b5563" tick={{ fill: '#94a3b8', fontSize: 12 }} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} name="Complaints">
                {stats.categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 20 }}>
        {/* Priority pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass" style={{ borderRadius: 20, padding: '24px 20px' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>🎯 Priority Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={priorityData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                {priorityData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 13, color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Status pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="glass" style={{ borderRadius: 20, padding: '24px 20px' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>📌 Status Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                {statusData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 13, color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Department bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass" style={{ borderRadius: 20, padding: '24px 20px' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>🏛️ Dept. Workload</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={(stats.departments || []).map(d => ({ ...d, department: d.department.replace(' Department', '').replace(' & Infrastructure', '') }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="department" stroke="#4b5563" tick={{ fill: '#6b7280', fontSize: 10 }} />
              <YAxis stroke="#4b5563" tick={{ fill: '#6b7280', fontSize: 12 }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Complaints">
                {(stats.departments || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Resolution Rate Banner */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(16,185,129,0.06))', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 16, padding: '20px 28px', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 36 }}>🏆</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#4ade80', marginBottom: 4 }}>
            {stats.resolution_rate}% Resolution Rate
          </div>
          <div style={{ color: '#6b7280', fontSize: 13 }}>
            {stats.resolved} out of {stats.total} complaints fully resolved. Average resolution time: {stats.avg_resolution_hours} hours.
          </div>
        </div>
        <div style={{ background: 'rgba(34,197,94,0.15)', borderRadius: 100, padding: '8px 20px', color: '#4ade80', fontWeight: 700, fontSize: 22 }}>
          {stats.resolution_rate}%
        </div>
      </motion.div>
    </div>
  )
}
