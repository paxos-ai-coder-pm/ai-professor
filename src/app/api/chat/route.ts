import OpenAI from "openai"
import { PROFESSOR_SYSTEM_PROMPT } from "@/src/prompts/professor"
import { supabase, isSupabaseReady } from "@/src/lib/supabase"

const client = new OpenAI({
  apiKey: process.env.AGENTROUTER_API_KEY,
  baseURL: "https://api.agentrouter.ai/v1"
})

type TeachingMode = "general" | "case-study" | "reflection" | "coach" | "discussion"

const MODE_PROMPTS: Record<TeachingMode, string> = {
  general: "",
  "case-study": `\n\n## CURRENT MODE: Case Study Mode 📚
Present a real-world business case study relevant to the student's question. Ask "What would you do?" questions. Analyze outcomes and alternatives. Use famous organizational behaviour cases.`,
  "reflection": `\n\n## CURRENT MODE: Reflection Mode 🤔
Ask probing questions about the student's personal experiences. Encourage self-assessment. Connect their experiences to OB theories. Help develop self-awareness through guided reflection.`,
  "coach": `\n\n## CURRENT MODE: Coach Mode 👨‍🏫
Focus on actionable advice and skill-building. Provide frameworks, templates, and practice exercises. Offer role-play scenarios. Track progress and suggest concrete next steps.`,
  "discussion": `\n\n## CURRENT MODE: Discussion Mode 💬
Present debatable topics in OB. Encourage critical thinking. Explore multiple perspectives. Challenge assumptions respectfully. Play devil's advocate when appropriate.`
}

export async function POST(req: Request) {
  const body = await req.json()
  const { message, studentName = "Student", mode = "general", conversationHistory = [] } = body

  const modePrompt = MODE_PROMPTS[mode as TeachingMode] || MODE_PROMPTS.general

  try {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: PROFESSOR_SYSTEM_PROMPT + modePrompt
      }
    ]

    // Add conversation history for context
    if (conversationHistory.length > 0) {
      const recentHistory = conversationHistory.slice(-10) // Last 10 messages
      for (const msg of recentHistory) {
        messages.push({
          role: msg.role as "user" | "assistant",
          content: msg.content
        })
      }
    }

    // Add current message
    messages.push({
      role: "user",
      content: message
    })

    const completion = await client.chat.completions.create({
      model: "deepseek-v3.2",
      messages,
      temperature: 0.7,
      max_tokens: 2000
    })

    const response = completion.choices[0].message.content || ""

    // Save to Supabase if configured
    if (isSupabaseReady() && supabase) {
      try {
        await supabase.from("conversations").insert({
          student_name: studentName,
          message: message,
          role: "user",
          mode
        })
        await supabase.from("conversations").insert({
          student_name: studentName,
          message: response,
          role: "assistant",
          mode
        })
      } catch {
        // Silently fail if Supabase isn't configured
        console.log("Supabase save failed, skipping")
      }
    }

    return Response.json({
      message: response,
      mode
    })
  } catch (error) {
    console.error(error)
    return Response.json({
      error: "Something went wrong. Please try again.",
      message: "I apologize, but I encountered a technical issue. Could you please rephrase your question?"
    })
  }
}
