import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
// recharts removed — no chart data available from current API
import {
  LayoutDashboard, TrendingUp, HelpCircle, MessageSquare,
  Trophy, BookOpen, Calendar, Send,
  Flame, Target, Award, Clock, ChevronRight, Loader2
} from 'lucide-react'

const PAGES = ['Dashboard', 'Progress', 'QOTD', 'AI Chat']
const PAGE_ICONS = [LayoutDashboard, TrendingUp, HelpCircle, MessageSquare]

const SEMESTER_COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#c084fc']

export default function App() {
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [roast, setRoast] = useState('')
  const [plan, setPlan] = useState('')
  const [aiLoading, setAiLoading] = useState({ roast: false, plan: false })
  const chatEndRef = useRef(null)

  useEffect(() => {
    axios.get('/api/data')
      .then(r => { setData(r.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const sendChat = async () => {
    if (!chatInput.trim()) return
    const msg = chatInput.trim()
    setChatInput('')
    const history = chatMessages.map(m => ({ role: m.role, content: m.content }))
    setChatMessages(prev => [...prev, { role: 'user', content: msg }])
    setChatLoading(true)
    try {
      const r = await axios.post('/api/chat', { message: msg, history })
      setChatMessages(prev => [...prev, { role: 'assistant', content: r.data.reply }])
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong.' }])
    }
    setChatLoading(false)
  }

  const fetchRoast = async () => {
    setAiLoading(p => ({ ...p, roast: true }))
    try {
      const r = await axios.get('/api/roast')
      setRoast(r.data.roast)
    } catch { setRoast('Failed to fetch roast.') }
    setAiLoading(p => ({ ...p, roast: false }))
  }

  const fetchPlan = async () => {
    setAiLoading(p => ({ ...p, plan: true }))
    try {
      const r = await axios.get('/api/plan')
      setPlan(r.data.plan)
    } catch { setPlan('Failed to fetch plan.') }
    setAiLoading(p => ({ ...p, plan: false }))
  }

  // ── Helpers to safely extract display data ──

  const me = data?.me || {}
  const coursesData = data?.courses || {}
  const courses = coursesData.courses || []
  const assignments = data?.assignments?.assignments || []
  const leaderboard = data?.leaderboard?.entries || []
  const schedule = data?.schedule?.upcoming_lectures || []
  const qotd = data?.qotd || {}

  const totalCourses = courses.length
  const totalAssignments = assignments.length
  const pendingAssignments = assignments.filter(a => a.end_timestamp && new Date(a.end_timestamp) > new Date())

  // Group subjects by semester
  const semesters = {}
  courses.forEach(c => {
    const sem = c.semester_name || 'Unknown Semester'
    if (!semesters[sem]) semesters[sem] = { subjects: [], is_ongoing: c.is_ongoing_semester }
    ;(c.subjects || []).forEach(s => semesters[sem].subjects.push(s))
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0f0f23]">
        <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-[#0f0f23] text-gray-200">
      {/* ── Sidebar ── */}
      <aside className="w-64 bg-[#16162a] border-r border-[#2a2a4a] flex flex-col">
        <div className="p-6 border-b border-[#2a2a4a]">
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            NStudy AI
          </h1>
          <p className="text-xs text-gray-500 mt-1">Newton School Dashboard</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {PAGES.map((name, i) => {
            const Icon = PAGE_ICONS[i]
            return (
              <button
                key={name}
                onClick={() => setPage(i)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all ${
                  page === i
                    ? 'bg-indigo-500/20 text-indigo-300 font-medium'
                    : 'text-gray-400 hover:bg-[#1e1e3a] hover:text-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {name}
              </button>
            )
          })}
        </nav>
        <div className="p-4 border-t border-[#2a2a4a]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500/30 flex items-center justify-center text-indigo-300 text-sm font-bold">
              {(me.first_name || 'U')[0]}
            </div>
            <div className="text-sm">
              <p className="font-medium text-gray-200">{me.first_name ? `${me.first_name} ${me.last_name || ''}`.trim() : 'Student'}</p>
              <p className="text-xs text-gray-500">{me.email || 'Newton School'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 overflow-y-auto p-8">
        {page === 0 && <DashboardPage
          me={me} courses={courses} assignments={assignments}
          leaderboard={leaderboard} schedule={schedule}
          totalCourses={totalCourses} totalAssignments={totalAssignments}
          pendingAssignments={pendingAssignments} qotd={qotd}
          roast={roast} plan={plan} aiLoading={aiLoading}
          fetchRoast={fetchRoast} fetchPlan={fetchPlan}
        />}
        {page === 1 && <ProgressPage courses={courses} semesters={semesters} />}
        {page === 2 && <QOTDPage qotd={qotd} />}
        {page === 3 && <ChatPage
          chatMessages={chatMessages} chatInput={chatInput}
          setChatInput={setChatInput} sendChat={sendChat}
          chatLoading={chatLoading} chatEndRef={chatEndRef}
        />}
      </main>
    </div>
  )
}

// ── Dashboard Page ────────────────────────────────────────────────────

function DashboardPage({
  me, courses, assignments, leaderboard, schedule,
  totalCourses, totalAssignments, pendingAssignments, qotd,
  roast, plan, aiLoading, fetchRoast, fetchPlan
}) {
  const stats = [
    { icon: BookOpen, label: 'Courses', value: totalCourses, color: 'text-indigo-400' },
    { icon: Target, label: 'Assignments', value: totalAssignments, color: 'text-green-400' },
    { icon: Trophy, label: 'Leaderboard', value: leaderboard.find(e => e.is_current_user)?.rank || '—', color: 'text-yellow-400' },
    { icon: Flame, label: 'QOTD Streak', value: qotd.current_streak ?? '—', color: 'text-orange-400' },
  ]

  const formatDate = (ts) => {
    if (!ts) return 'TBD'
    const d = new Date(ts)
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) + ' ' +
           d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Welcome back, {me.first_name || 'Student'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">Here's your Newton School overview</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-[#16162a] rounded-xl p-5 border border-[#2a2a4a]">
            <div className="flex items-center justify-between mb-3">
              <s.icon className={`w-5 h-5 ${s.color}`} />
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Pending Assignments + Leaderboard */}
      <div className="grid grid-cols-3 gap-6">
        {/* Pending Assignments */}
        <div className="col-span-2 bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a]">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-green-400" /> Pending Assignments
          </h3>
          <div className="space-y-3">
            {pendingAssignments.slice(0, 6).map((a, i) => (
              <div key={i} className="flex items-center gap-4 bg-[#1e1e3a] rounded-lg p-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{a.title}</p>
                  <p className="text-xs text-gray-500">{a.subject_name} &middot; {a.total_questions} questions</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-orange-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(a.end_timestamp)}
                  </p>
                </div>
                {a.url && (
                  <a href={a.url} target="_blank" rel="noopener noreferrer"
                     className="text-indigo-400 hover:text-indigo-300">
                    <ChevronRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            ))}
            {pendingAssignments.length === 0 && (
              <p className="text-gray-500 text-sm">No pending assignments</p>
            )}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a]">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-400" /> Leaderboard
          </h3>
          <div className="space-y-3">
            {leaderboard.slice(0, 8).map((entry, i) => (
              <div key={i} className={`flex items-center gap-3 ${entry.is_current_user ? 'bg-indigo-500/10 rounded-lg px-2 py-1 -mx-2' : ''}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  entry.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                  entry.rank === 2 ? 'bg-gray-400/20 text-gray-300' :
                  entry.rank === 3 ? 'bg-orange-500/20 text-orange-400' :
                  'bg-[#1e1e3a] text-gray-500'
                }`}>
                  {entry.rank}
                </span>
                <span className={`flex-1 text-sm truncate ${entry.is_current_user ? 'text-indigo-300 font-medium' : 'text-gray-300'}`}>
                  {entry.name}
                </span>
                <span className="text-xs font-mono text-indigo-400">
                  {entry.xp} XP
                </span>
              </div>
            ))}
            {leaderboard.length === 0 && <p className="text-gray-500 text-sm">No leaderboard data</p>}
          </div>
        </div>
      </div>

      {/* AI Section */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" /> AI Roast
            </h3>
            <button
              onClick={fetchRoast}
              disabled={aiLoading.roast}
              className="text-xs bg-orange-500/20 text-orange-400 px-3 py-1 rounded-lg hover:bg-orange-500/30 transition disabled:opacity-50"
            >
              {aiLoading.roast ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Roast Me'}
            </button>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            {roast || 'Click "Roast Me" to get a brutally honest take on your progress.'}
          </p>
        </div>
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <Target className="w-4 h-4 text-green-400" /> Battle Plan
            </h3>
            <button
              onClick={fetchPlan}
              disabled={aiLoading.plan}
              className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-lg hover:bg-green-500/30 transition disabled:opacity-50"
            >
              {aiLoading.plan ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Generate Plan'}
            </button>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-line">
            {plan || 'Click "Generate Plan" to get a personalized 7-day study plan.'}
          </p>
        </div>
      </div>

      {/* Schedule */}
      {schedule.length > 0 && (
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a]">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-400" /> Upcoming Lectures
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {schedule.slice(0, 6).map((item, i) => (
              <a key={i} href={item.url || '#'} target="_blank" rel="noopener noreferrer"
                 className="bg-[#1e1e3a] rounded-lg p-4 hover:bg-[#252545] transition">
                <p className="text-sm font-medium text-white">{item.subject_name}</p>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(item.start_timestamp)}
                </p>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Progress Page ─────────────────────────────────────────────────────

function ProgressPage({ courses, semesters }) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Course Progress</h2>
      <p className="text-gray-500 text-sm">Track your journey across all semesters</p>

      {Object.entries(semesters).map(([sem, semData], si) => (
        <div key={sem} className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a]">
          <div className="flex items-center gap-3 mb-5">
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: SEMESTER_COLORS[si % SEMESTER_COLORS.length] }}
            />
            <h3 className="text-lg font-semibold text-white">{sem}</h3>
            {semData.is_ongoing && (
              <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">Ongoing</span>
            )}
            <span className="text-xs text-gray-500 ml-auto">{semData.subjects.length} subjects</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {semData.subjects.map((s, si2) => (
              <div key={si2} className="flex items-center gap-3 bg-[#1e1e3a] rounded-lg px-4 py-3">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: SEMESTER_COLORS[si % SEMESTER_COLORS.length] }}
                />
                <span className="text-sm text-gray-300">{s.subject_name}</span>
              </div>
            ))}
            {semData.subjects.length === 0 && (
              <p className="text-gray-500 text-sm">No subjects in this semester</p>
            )}
          </div>
        </div>
      ))}
      {Object.keys(semesters).length === 0 && (
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a] text-center">
          <p className="text-gray-500">No course data available</p>
        </div>
      )}
    </div>
  )
}

// ── QOTD Page ─────────────────────────────────────────────────────────

function QOTDPage({ qotd }) {
  const currentStreak = qotd.current_streak ?? 0
  const longestStreak = qotd.longest_streak ?? 0
  const title = qotd.title || null

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-white">Question of the Day</h2>

      {/* Streak Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a] text-center">
          <Flame className="w-10 h-10 text-orange-400 mx-auto mb-3" />
          <p className="text-4xl font-bold text-white">{currentStreak}</p>
          <p className="text-sm text-gray-500 mt-1">Current Streak</p>
          <div className="flex justify-center gap-1 mt-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                  i < currentStreak % 7
                    ? 'bg-orange-500/30 text-orange-400'
                    : 'bg-[#1e1e3a] text-gray-600'
                }`}
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a] text-center">
          <Award className="w-10 h-10 text-yellow-400 mx-auto mb-3" />
          <p className="text-4xl font-bold text-white">{longestStreak}</p>
          <p className="text-sm text-gray-500 mt-1">Longest Streak</p>
        </div>
      </div>

      {/* Question */}
      {title ? (
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a]">
          <h3 className="text-lg font-semibold text-white mb-3">{title}</h3>
          {qotd.url && (
            <a
              href={qotd.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-sm text-indigo-400 hover:text-indigo-300 transition"
            >
              Solve on Newton <ChevronRight className="w-3 h-3" />
            </a>
          )}
        </div>
      ) : (
        <div className="bg-[#16162a] rounded-xl p-6 border border-[#2a2a4a] text-center">
          <HelpCircle className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500">No question available today</p>
        </div>
      )}
    </div>
  )
}

// ── Chat Page ─────────────────────────────────────────────────────────

function ChatPage({ chatMessages, chatInput, setChatInput, sendChat, chatLoading, chatEndRef }) {
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <h2 className="text-2xl font-bold text-white mb-4">AI Chat</h2>
      <p className="text-gray-500 text-sm mb-4">Ask anything about your Newton School progress</p>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-[#16162a] rounded-xl border border-[#2a2a4a] p-4 space-y-4 mb-4">
        {chatMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageSquare className="w-10 h-10 mb-3 text-gray-600" />
            <p className="text-sm">Start a conversation with NStudy AI</p>
            <div className="flex gap-2 mt-4">
              {['How am I doing?', 'What should I study?', 'Roast my progress'].map(q => (
                <button
                  key={q}
                  onClick={() => { setChatInput(q) }}
                  className="text-xs bg-[#1e1e3a] text-gray-400 px-3 py-1.5 rounded-lg hover:bg-[#2a2a4a] transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {chatMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-indigo-500 text-white rounded-br-md'
                : 'bg-[#1e1e3a] text-gray-300 rounded-bl-md'
            }`}>
              <p className="whitespace-pre-line">{msg.content}</p>
            </div>
          </div>
        ))}
        {chatLoading && (
          <div className="flex justify-start">
            <div className="bg-[#1e1e3a] px-4 py-3 rounded-2xl rounded-bl-md">
              <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <input
          type="text"
          value={chatInput}
          onChange={e => setChatInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendChat()}
          placeholder="Ask NStudy AI anything..."
          className="flex-1 bg-[#16162a] border border-[#2a2a4a] rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition"
        />
        <button
          onClick={sendChat}
          disabled={chatLoading || !chatInput.trim()}
          className="bg-indigo-500 hover:bg-indigo-600 text-white px-5 py-3 rounded-xl transition disabled:opacity-50 disabled:hover:bg-indigo-500"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
