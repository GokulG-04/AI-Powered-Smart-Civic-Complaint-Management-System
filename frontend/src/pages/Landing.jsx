import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const fadeUp = {
  hidden:  { opacity: 0, y: 40 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.12, duration: 0.6, ease: 'easeOut' } }),
}

const features = [
  { icon: '📝', title: 'Multi-Channel Submission', desc: 'Submit complaints via web form, email, or mobile. Rich text with image upload.' },
  { icon: '🧠', title: 'AI Classification', desc: 'NLP auto-classifies your complaint and routes it to the right department instantly.' },
  { icon: '🤖', title: 'UiPath RPA Automation', desc: 'Robots process, notify departments, update databases — all without human input.' },
  { icon: '📊', title: 'Live Dashboard', desc: 'Real-time analytics, department breakdown, resolution rates and 7-day trends.' },
  { icon: '📍', title: 'Location-Based Tracking', desc: 'See all complaints on an interactive map with heatmap density view.' },
  { icon: '🔔', title: 'Smart Notifications', desc: 'Auto-email alerts to citizens and departments with priority-based escalation.' },
]

const stats = [
  { value: '15,000+', label: 'Complaints Resolved' },
  { value: '94%',     label: 'AI Accuracy' },
  { value: '<2hrs',   label: 'Avg Response Time' },
  { value: '7',       label: 'Departments Connected' },
]

function FloatingOrb({ x, y, color, size = 300 }) {
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: size, height: size,
      background: color, borderRadius: '50%',
      filter: 'blur(80px)', opacity: 0.18, pointerEvents: 'none',
    }} />
  )
}

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Animated background */}
      <div className="bg-animate city-grid" style={{ position: 'absolute', inset: 0 }} />
      <FloatingOrb x="-100px" y="100px"  color="#2563eb" size={500} />
      <FloatingOrb x="60%"   y="-50px"  color="#7c3aed" size={400} />
      <FloatingOrb x="70%"   y="50%"    color="#0d9488" size={350} />

      {/* Hero */}
      <section style={{ position: 'relative', textAlign: 'center', maxWidth: 900, margin: '0 auto', padding: '0 24px', zIndex: 10 }}>
        {/* Badge */}
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 100, padding: '6px 16px', marginBottom: 28, fontSize: 13, color: '#a5b4fc' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1', display: 'inline-block' }} />
          Powered by AI + UiPath RPA Automation
        </motion.div>

        <motion.h1 custom={0} variants={fadeUp} initial="hidden" animate="visible"
          style={{ fontSize: 'clamp(42px, 6vw, 72px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 24 }}>
          Smart Civic Complaints,<br />
          <span className="grad-text">Resolved by AI 🤖</span>
        </motion.h1>

        <motion.p custom={1} variants={fadeUp} initial="hidden" animate="visible"
          style={{ fontSize: 18, color: '#9ca3af', maxWidth: 630, margin: '0 auto 40px', lineHeight: 1.7 }}>
          Report city issues instantly. AI classifies your complaint, UiPath bots route it to the right department, 
          and you track resolution in real time.
        </motion.p>

        <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible"
          style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/submit">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="btn-primary"
              style={{ fontSize: 16, padding: '14px 32px' }}>
              🚨 Report an Issue
            </motion.button>
          </Link>
          <Link to="/dashboard">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="btn-ghost"
              style={{ fontSize: 16, padding: '14px 32px' }}>
              📊 View Dashboard
            </motion.button>
          </Link>
        </motion.div>
      </section>
    </div>
  )
}
