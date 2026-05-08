"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"

type Message = {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

type TeachingMode = "general" | "case-study" | "reflection" | "coach" | "discussion"

const MODE_INFO: Record<TeachingMode, { label: string; icon: string; description: string; color: string }> = {
  general: { label: "General", icon: "🧠", description: "Ask anything about OB", color: "from-blue-600 to-indigo-700" },
  "case-study": { label: "Case Study", icon: "📚", description: "Learn through real cases", color: "from-amber-600 to-orange-700" },
  "reflection": { label: "Reflection", icon: "🤔", description: "Guided self-reflection", color: "from-emerald-600 to-teal-700" },
  "coach": { label: "Coach", icon: "👨‍🏫", description: "Actionable skill-building", color: "from-violet-600 to-purple-700" },
  "discussion": { label: "Discussion", icon: "💬", description: "Debate & critical thinking", color: "from-rose-600 to-pink-700" },
}

const SIDEBAR_TOPICS = [
  { name: "Maslow's Hierarchy", icon: "📊" },
  { name: "Leadership Styles", icon: "👤" },
  { name: "Team Dynamics", icon: "👥" },
  { name: "Org Culture", icon: "🏛️" },
  { name: "Change Management", icon: "🔄" },
  { name: "Motivation Theory", icon: "⚡" },
  { name: "Conflict Resolution", icon: "🤝" },
  { name: "Emotional Intelligence", icon: "💡" },
]

export default function Home() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm **Professor Astra**, your AI Organizational Behaviour professor. I'm here to help you understand workplace psychology, leadership, team dynamics, and more.\n\nTo get started, try asking me a question, or select a **teaching mode** from the sidebar to focus our conversation. You can also pick a topic below!",
      timestamp: new Date()
    }
  ])
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<TeachingMode>("general")
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [studentName, setStudentName] = useState("Student")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function sendMessage() {
    if (!input.trim()) return

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const currentInput = input
    setInput("")
    setLoading(true)

    try {
      const conversationHistory = messages.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content
      }))

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentInput,
          studentName,
          mode,
          conversationHistory
        })
      })

      const data = await res.json()

      const assistantMessage: Message = {
        role: "assistant",
        content: data.message || data.error || "No response received",
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch {
      const errorMessage: Message = {
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
  }

  const suggestedQuestions: Record<TeachingMode, string[]> = {
    general: [
      "Explain Maslow's hierarchy with workplace examples",
      "What are the main leadership styles?",
      "How do I improve team motivation?",
      "What is organizational culture?",
    ],
    "case-study": [
      "Give me a case study on leadership failure",
      "Present a team dynamics dilemma",
      "Share a Google organizational culture case",
      "What would you do in a merger conflict?",
    ],
    "reflection": [
      "Help me reflect on my leadership style",
      "What kind of team player am I?",
      "How do I handle workplace conflict?",
      "Guide me through a self-assessment",
    ],
    "coach": [
      "How can I become a better leader?",
      "Give me a communication exercise",
      "Help me prepare for a difficult conversation",
      "Create a personal development plan for me",
    ],
    "discussion": [
      "Is remote work better for productivity?",
      "Should performance reviews be abolished?",
      "Are diverse teams always better?",
      "Debate: flat vs hierarchical structures",
    ],
  }

  const currentModeInfo = MODE_INFO[mode]
  const currentSuggestions = suggestedQuestions[mode]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-72' : 'w-0'} bg-white border-r border-gray-200 transition-all duration-300 overflow-hidden flex flex-col`}>
        <div className="p-5 border-b border-gray-200">
          <Link href="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors">
            <span className="text-2xl">🎓</span>
            <span className="font-bold text-lg">Prof. Astra</span>
          </Link>
        </div>

        {/* Teaching Modes */}
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Teaching Modes</h3>
          <div className="space-y-1.5">
            {(Object.entries(MODE_INFO) as [TeachingMode, typeof MODE_INFO[TeachingMode]][]).map(([key, info]) => (
              <button
                key={key}
                onClick={() => setMode(key)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  mode === key
                    ? "bg-gradient-to-r " + info.color + " text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <span className="mr-2">{info.icon}</span>
                {info.label}
                <span className="block text-xs opacity-70 mt-0.5">{info.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Topics */}
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Topics</h3>
          <div className="space-y-1">
            {SIDEBAR_TOPICS.map((topic, i) => (
              <button
                key={i}
                onClick={() => {
                  setInput(`Teach me about ${topic.name}`)
                  setMode("general")
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <span className="mr-2">{topic.icon}</span>
                {topic.name}
              </button>
            ))}
          </div>
        </div>

        {/* Dashboard Link */}
        <div className="p-4 mt-auto">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <span>📊</span>
            Learning Dashboard
          </Link>
        </div>
      </aside>

      {/* Sidebar Toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-4 left-4 z-20 w-8 h-8 bg-white border border-gray-200 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
      >
        {sidebarOpen ? "✕" : "☰"}
      </button>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${currentModeInfo.color} flex items-center justify-center text-white shadow-sm`}>
              <span className="text-lg">{currentModeInfo.icon}</span>
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Professor Astra</h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-500">
                  {currentModeInfo.label} Mode • DeepSeek V3.2
                </span>
              </div>
            </div>
          </div>

          {/* Student Name */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-700"
              placeholder="Your name"
            />
            <Link
              href="/dashboard"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
            >
              📊 Dashboard
            </Link>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className={`max-w-[85%] md:max-w-[75%] ${msg.role === "user" ? "order-1" : "order-1"}`}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      msg.role === "user"
                        ? "bg-gray-200 text-gray-700 order-1"
                        : "bg-blue-600 text-white"
                    }`}>
                      {msg.role === "user" ? studentName.charAt(0).toUpperCase() : "A"}
                    </div>
                    <span className={`text-xs font-medium ${msg.role === "user" ? "text-gray-600" : "text-blue-700"}`}>
                      {msg.role === "user" ? studentName : "Professor Astra"}
                    </span>
                    <span className="text-xs text-gray-400">{formatTime(msg.timestamp)}</span>
                  </div>
                  <div className={`rounded-2xl p-4 ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white rounded-tr-none"
                      : "bg-white text-gray-800 rounded-tl-none border border-gray-200 shadow-sm"
                  }`}>
                    <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-headings:text-inherit">
                      {msg.content.split('\n').map((line, i) => (
                        <p key={i} className={line.startsWith('##') ? 'font-bold text-lg mt-3 mb-1' : line.startsWith('**') ? 'font-semibold' : 'mb-1'}>{line}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start animate-fade-in">
                <div className="max-w-[85%] md:max-w-[75%]">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
                      A
                    </div>
                    <span className="text-xs font-medium text-blue-700">Professor Astra</span>
                  </div>
                  <div className="bg-white rounded-2xl rounded-tl-none border border-gray-200 shadow-sm p-5">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                      <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                      <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-200 bg-white">
          {/* Suggested Questions */}
          {messages.length <= 2 && (
            <div className="px-6 py-3 border-b border-gray-100">
              <p className="text-xs text-gray-500 mb-2 font-medium">
                Try asking in {currentModeInfo.label} Mode:
              </p>
              <div className="flex flex-wrap gap-2">
                {currentSuggestions.slice(0, 3).map((question, index) => (
                  <button
                    key={index}
                    onClick={() => setInput(question)}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-full transition-colors"
                  >
                    {currentModeInfo.icon} {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
              <div className="flex gap-3 items-end">
                <textarea
                  ref={inputRef}
                  className="flex-1 border border-gray-300 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder={`Ask about ${mode === "general" ? "organizational behaviour..." : mode === "case-study" ? "a business case study..." : mode === "reflection" ? "your leadership experiences..." : mode === "coach" ? "skills you want to develop..." : "a debatable OB topic..."}`}
                  disabled={loading}
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className={`bg-gradient-to-r ${currentModeInfo.color} text-white px-6 py-4 rounded-xl font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md`}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="hidden md:inline">Thinking...</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <span>Send</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </span>
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Press Enter to send • Shift+Enter for new line
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
