import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { submitComplaint, classifyText } from '../api/client'

const CATEGORY_ICONS = {
  Sanitation:  '🗑️', Electricity: '⚡', Water: '💧',
  Roads: '🛣️', Noise: '🔊', Healthcare: '🏥', Other: '📋',
}
const PRIORITY_COLORS = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#22c55e' }

function StepIndicator({ current, total }) {
  const labels = ['Details', 'Location', 'Contact', 'Review']
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 36, justifyContent: 'center' }}>
      {labels.map((label, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div className={`step-dot ${i < current ? 'step-complete' : i === current ? 'step-active' : 'step-pending'}`}>
              {i < current ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: 11, color: i === current ? '#60a5fa' : '#6b7280', fontWeight: i === current ? 600 : 400 }}>
              {label}
            </span>
          </div>
          {i < total - 1 && (
            <div style={{ width: 60, height: 2, margin: '0 8px', marginBottom: 18, background: i < current ? '#2563eb' : 'rgba(255,255,255,0.1)', transition: 'background 0.4s' }} />
          )}
        </div>
      ))}
    </div>
  )
}

function AIBadge({ classification, priority }) {
  if (!classification) return null
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12, padding: '12px 16px', marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
      <span style={{ color: '#a5b4fc', fontSize: 13 }}>🧠 AI Suggestion:</span>
      <span style={{ background: 'rgba(96,165,250,0.15)', color: '#93c5fd', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>
        {CATEGORY_ICONS[classification.category]} {classification.category}
      </span>
      <span style={{ background: 'rgba(167,139,250,0.15)', color: '#c4b5fd', padding: '4px 12px', borderRadius: 20, fontSize: 13 }}>
        {classification.department}
      </span>
      <span style={{ background: `${PRIORITY_COLORS[priority] || '#6b7280'}22`, color: PRIORITY_COLORS[priority] || '#9ca3af', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
        {priority} Priority
      </span>
      <span style={{ color: '#6b7280', fontSize: 12 }}>
        {Math.round((classification.confidence || 0) * 100)}% confident
      </span>
    </motion.div>
  )
}

export default function Submit() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    title: '', description: '', location: '', latitude: '', longitude: '',
    citizen_name: '', citizen_email: '', citizen_phone: '',
  })
  const [classification, setClassification] = useState(null)
  const [priority, setPriority] = useState(null)
  const [classifyTimer, setClassifyTimer] = useState(null)
  const [classifying, setClassifying] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))

    if (name === 'description' && value.length > 15) {
      clearTimeout(classifyTimer)
      setClassifying(true)
      const t = setTimeout(async () => {
        try {
          const res = await classifyText(value)
          setClassification(res.data)
          setPriority(res.data.priority)
        } catch (_) {}
        setClassifying(false)
      }, 700)
      setClassifyTimer(t)
    }
  }, [classifyTimer])

  const handleSubmit = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const payload = {
        ...form,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
      }
      const res = await submitComplaint(payload)
      setResult(res.data)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Submission failed. Is the backend running?')
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    return (
      <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200 }}
          className="glass" style={{ borderRadius: 24, padding: '48px 40px', maxWidth: 520, width: '100%', textAlign: 'center' }}>
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: 2, duration: 0.4 }} style={{ fontSize: 72, marginBottom: 24 }}>✅</motion.div>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12, color: '#22c55e' }}>Complaint Submitted!</h2>
          <p style={{ color: '#94a3b8', marginBottom: 28 }}>Your complaint has been received and routed via AI to the correct department.</p>
          <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 12, padding: '16px 24px', marginBottom: 24 }}>
            <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>Complaint ID</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#4ade80', letterSpacing: 2 }}>{result.complaint_id}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
            <div className="glass" style={{ borderRadius: 12, padding: '12px 16px' }}>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>CATEGORY</div>
              <div style={{ color: '#93c5fd', fontWeight: 600 }}>{CATEGORY_ICONS[result.category]} {result.category}</div>
            </div>
            <div className="glass" style={{ borderRadius: 12, padding: '12px 16px' }}>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>PRIORITY</div>
              <div style={{ color: PRIORITY_COLORS[result.priority], fontWeight: 700 }}>{result.priority}</div>
            </div>
            <div className="glass" style={{ borderRadius: 12, padding: '12px 16px', gridColumn: '1 / -1' }}>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>ROUTED TO</div>
              <div style={{ color: '#e2e8f0', fontWeight: 600 }}>{result.department}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn-primary" onClick={() => { setResult(null); setStep(0); setForm({ title:'',description:'',location:'',latitude:'',longitude:'',citizen_name:'',citizen_email:'',citizen_phone:'' }); setClassification(null); setPriority(null) }}>
              + New Complaint
            </button>
            <a href={`/track`}><button className="btn-ghost">🔍 Track Complaint</button></a>
          </div>
        </motion.div>
      </div>
    )
  }

  const step0 = (
    <div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#9ca3af', fontWeight: 500 }}>Complaint Title *</label>
        <input className="input-field" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Garbage not collected for 5 days" />
      </div>
      <div style={{ marginBottom: 8 }}>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#9ca3af', fontWeight: 500 }}>
          Describe the Issue * {classifying && <span style={{ color: '#6366f1', fontSize: 12 }}>🧠 Analyzing…</span>}
        </label>
        <textarea className="input-field" name="description" value={form.description} onChange={handleChange}
          placeholder="Describe the problem in detail. AI will automatically classify your complaint…"
          rows={5} style={{ resize: 'none' }} />
      </div>
      <AIBadge classification={classification} priority={priority} />
    </div>
  )

  const step1 = (
    <div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#9ca3af', fontWeight: 500 }}>Location / Address</label>
        <input className="input-field" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Sector 12, Main Road, Near Water Tank" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#9ca3af', fontWeight: 500 }}>Latitude (optional)</label>
          <input className="input-field" name="latitude" value={form.latitude} onChange={handleChange} placeholder="28.6139" type="number" step="any" />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#9ca3af', fontWeight: 500 }}>Longitude (optional)</label>
          <input className="input-field" name="longitude" value={form.longitude} onChange={handleChange} placeholder="77.2090" type="number" step="any" />
        </div>
      </div>
      <div style={{ marginTop: 16, padding: '16px', background: 'rgba(59,130,246,0.07)', borderRadius: 12, border: '1px solid rgba(59,130,246,0.15)' }}>
        <p style={{ fontSize: 13, color: '#60a5fa' }}>💡 Tip: Right-click on Google Maps and select "What's here?" to get the exact coordinates.</p>
      </div>
    </div>
  )

  const step2 = (
    <div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#9ca3af', fontWeight: 500 }}>Full Name</label>
        <input className="input-field" name="citizen_name" value={form.citizen_name} onChange={handleChange} placeholder="Your name" />
      </div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#9ca3af', fontWeight: 500 }}>Email Address</label>
        <input className="input-field" name="citizen_email" value={form.citizen_email} onChange={handleChange} placeholder="you@example.com" type="email" />
      </div>
      <div>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#9ca3af', fontWeight: 500 }}>Phone Number</label>
        <input className="input-field" name="citizen_phone" value={form.citizen_phone} onChange={handleChange} placeholder="+91 98000 00000" />
      </div>
      <p style={{ marginTop: 16, fontSize: 13, color: '#6b7280' }}>🔒 Contact info is used only for resolution notifications and is kept strictly confidential.</p>
    </div>
  )

  const step3 = (
    <div>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0', marginBottom: 16 }}>Review your complaint</h3>
      {[
        ['Title', form.title || '—'],
        ['Description', form.description || '—'],
        ['Location', form.location || '—'],
        ['Name', form.citizen_name || '—'],
        ['Email', form.citizen_email || '—'],
        ['Phone', form.citizen_phone || '—'],
      ].map(([k, v]) => (
        <div key={k} style={{ display: 'flex', gap: 16, padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ fontSize: 13, color: '#6b7280', width: 90, flexShrink: 0 }}>{k}</span>
          <span style={{ fontSize: 14, color: '#e2e8f0', wordBreak: 'break-word' }}>{v}</span>
        </div>
      ))}
      {classification && (
        <div style={{ marginTop: 16 }}>
          <AIBadge classification={classification} priority={priority} />
        </div>
      )}
      {error && (
        <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', borderRadius: 10, color: '#fca5a5', fontSize: 14 }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  )

  const steps = [step0, step1, step2, step3]
  const stepTitles = ['Describe the Issue', 'Pin the Location', 'Your Contact', 'Confirm & Submit']

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }}>
      <div className="bg-animate city-grid" style={{ position: 'fixed', inset: 0, zIndex: 0 }} />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="glass" style={{ borderRadius: 24, padding: '40px 40px', maxWidth: 600, width: '100%', position: 'relative', zIndex: 1 }}>

        <div style={{ marginBottom: 28, textAlign: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>🚨 Report an Issue</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>Step {step + 1} of 4 — {stepTitles[step]}</p>
        </div>

        <StepIndicator current={step} total={4} />

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}>
            {steps[step]}
          </motion.div>
        </AnimatePresence>

        <div style={{ marginTop: 32, display: 'flex', gap: 12, justifyContent: 'space-between' }}>
          {step > 0
            ? <button className="btn-ghost" onClick={() => setStep(s => s - 1)}>← Back</button>
            : <div />}
          {step < 3
            ? <button className="btn-primary" onClick={() => setStep(s => s + 1)} disabled={step === 0 && (!form.title || !form.description)}>
                Continue →
              </button>
            : <button className="btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? '⏳ Submitting…' : '🚀 Submit Complaint'}
              </button>}
        </div>
      </motion.div>
    </div>
  )
}
