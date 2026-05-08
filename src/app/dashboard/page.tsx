"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

type StatCard = {
  title: string
  value: string | number
  icon: string
  color: string
  description: string
}

type LearningTopic = {
  name: string
  icon: string
  progress: number
  description: string
}

const LEARNING_TOPICS: LearningTopic[] = [
  { name: "Motivation Theories", icon: "⚡", progress: 0, description: "Maslow, Herzberg, Self-Determination" },
  { name: "Leadership Styles", icon: "👤", progress: 0, description: "Transformational, Transactional, Servant" },
  { name: "Team Dynamics", icon: "👥", progress: 0, description: "Tuckman's Model, Group Cohesion" },
  { name: "Org Culture", icon: "🏛️", progress: 0, description: "Schein's Model, Competing Values" },
  { name: "Change Management", icon: "🔄", progress: 0, description: "Kotter's 8-Step, Lewin's Model" },
  { name: "Conflict Resolution", icon: "🤝", progress: 0, description: "Thomas-Kilmann, Negotiation" },
  { name: "Emotional Intelligence", icon: "💡", progress: 0, description: "Goleman's Framework, Self-Awareness" },
  { name: "Decision Making", icon: "🧠", progress: 0, description: "Rational Model, Biases, Heuristics" },
]

const RECENT_REFLECTIONS = [
  "What kind of leader do I want to become?",
  "How do I handle conflict in teams?",
  "What motivates me at work?",
  "How can I build better team culture?",
]

export default function Dashboard() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const today = new Date()
  const streakDays = 0 // Will be connected to Supabase later
  const conversationsCount = 0 // Will be connected to Supabase later
  const conceptsLearned = 0 // Will be connected to Supabase later

  const stats: StatCard[] = [
    {
      title: "Learning Streak",
      value: `${streakDays} days`,
      icon: "🔥",
      color: "from-orange-400 to-red-500",
      description: streakDays === 0 ? "Start a conversation to begin your streak!" : "Keep learning daily"
    },
    {
      title: "Conversations",
      value: conversationsCount,
      icon: "💬",
      color: "from-blue-400 to-indigo-500",
      description: "With Professor Astra"
    },
    {
      title: "Concepts Learned",
      value: conceptsLearned,
      icon: "🧠",
      color: "from-emerald-400 to-teal-500",
      description: "OB topics explored"
    },
    {
      title: "Reflections",
      value: "4",
      icon: "📝",
      color: "from-violet-400 to-purple-500",
      description: "Personal insights recorded"
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors">
            <span className="text-2xl">🎓</span>
            <span className="font-bold text-lg">Prof. Astra</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              ← Back to Chat
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Welcome */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Learning Dashboard</h1>
          <p className="text-gray-500">
            Track your progress in Organizational Behaviour with Professor Astra
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center text-xl shadow-sm`}>
                  {stat.icon}
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-sm font-medium text-gray-700 mb-1">{stat.title}</p>
              <p className="text-xs text-gray-400">{stat.description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Learning Topics */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">📚 Organizational Behaviour Topics</h2>
                <span className="text-xs text-gray-400">Click to learn</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {LEARNING_TOPICS.map((topic, index) => (
                  <Link
                    key={index}
                    href={`/?topic=${encodeURIComponent(topic.name)}`}
                    className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all group"
                  >
                    <span className="text-2xl">{topic.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 group-hover:text-blue-700 transition-colors">
                        {topic.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">{topic.description}</p>
                      {/* Progress bar */}
                      <div className="mt-3 w-full bg-gray-100 rounded-full h-1.5">
                        <div
                          className="bg-gradient-to-r from-blue-400 to-indigo-500 h-1.5 rounded-full transition-all"
                          style={{ width: `${Math.min(topic.progress, 100)}%` }}
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Recent Reflections */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">🤔 Recent Reflections</h2>
              <div className="space-y-3">
                {RECENT_REFLECTIONS.map((reflection, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-100"
                  >
                    <p className="text-sm text-gray-700">{reflection}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/"
                className="mt-4 block text-center text-sm text-violet-600 hover:text-violet-700 font-medium py-2 rounded-lg hover:bg-violet-50 transition-colors"
              >
                Start a reflection →
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">🚀 Quick Actions</h2>
              <div className="space-y-2">
                <Link
                  href="/"
                  className="block w-full text-left px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-medium hover:opacity-90 transition-opacity text-center"
                >
                  💬 Chat with Professor Astra
                </Link>
                <Link
                  href="/"
                  className="block w-full text-left px-4 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors text-center"
                >
                  📚 Start a Case Study
                </Link>
                <Link
                  href="/"
                  className="block w-full text-left px-4 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors text-center"
                >
                  👨‍🏫 Coach Mode
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* How to Get Started */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg">
          <h2 className="text-2xl font-bold mb-4">🎯 Start Your Learning Journey</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl shrink-0">
                1
              </div>
              <div>
                <h3 className="font-semibold mb-1">Ask Questions</h3>
                <p className="text-sm text-blue-100">Chat with Professor Astra about any OB topic</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl shrink-0">
                2
              </div>
              <div>
                <h3 className="font-semibold mb-1">Use Different Modes</h3>
                <p className="text-sm text-blue-100">Try Case Study, Reflection, Coach, or Discussion modes</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl shrink-0">
                3
              </div>
              <div>
                <h3 className="font-semibold mb-1">Track Progress</h3>
                <p className="text-sm text-blue-100">Return here to see your learning journey</p>
              </div>
            </div>
          </div>
          <Link
            href="/"
            className="mt-6 inline-block bg-white text-blue-700 px-8 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors"
          >
            Start Learning Now →
          </Link>
        </div>
      </main>
    </div>
  )
}
