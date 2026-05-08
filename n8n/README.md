# AI Professor Astra - n8n Agent

This directory contains the n8n workflow configuration to run **Professor Astra** (the AI Organizational Behaviour professor) as an n8n agent.

## Architecture

The n8n agent replicates the functionality of the Next.js app's `/api/chat` endpoint as a visual workflow:

```
Webhook (POST) → Switch Mode → Set System Prompt → Merge → Call LLM API → Extract → Save to Supabase → Return
```

## Files

| File | Purpose |
|------|---------|
| `workflows/ai-professor-workflow.json` | The n8n workflow definition (import this into n8n) |
| `.env` | Environment variables for n8n |
| `start-n8n.bat` | Windows batch script to start n8n |

## Setup Instructions

### Prerequisites
- Node.js installed (v18+)
- npm installed

### Step 1: Start n8n

**Option A: Double-click** `start-n8n.bat`

**Option B: From terminal**
```bash
cd n8n
n8n start
```

This starts n8n on `http://localhost:5678`

### Step 2: Create an account
1. Open `http://localhost:5678` in your browser
2. Create your n8n admin account (first-time setup)

### Step 3: Set up credentials

1. Go to **Settings → Credentials**
2. Click **Add Credential**
3. Search for **HTTP Header Auth**
4. Name it `AgentRouter API`
5. Set the Header Name to `Authorization` and value to `Bearer YOUR_API_KEY`
   - Your API key is in `../.env.local` or in `n8n/.env`
6. Click **Save**

### Step 4: Import the workflow

1. Go to **Workflows**
2. Click **Import from File**
3. Select `n8n/workflows/ai-professor-workflow.json`

### Step 5: Update the HTTP Request node

1. Open the imported workflow
2. Click on **Call AgentRouter LLM API** node
3. Under **Authentication**, select **Credential**
4. Choose the **AgentRouter API** credential you created
5. Click **Save**

Alternatively, the API key is hardcoded in the workflow JSON - you can also just update the `Authorization` header value directly in the node.

### Step 6: (Optional) Set up Supabase

If you want to log conversations:

1. Add a **Supabase** credential in n8n
2. Update the **Save to Supabase** and **Save Response to Supabase** nodes
3. If not using Supabase, you can delete those nodes and connect **Extract Response** directly to **Return Response**

### Step 7: Activate the webhook

1. Click **Save** on the workflow
2. Toggle the **Active** switch at the top to activate the webhook trigger
3. The webhook URL will be: `http://localhost:5678/webhook/ai-professor/chat`

## Testing the Agent

### Using curl
```bash
curl -X POST http://localhost:5678/webhook/ai-professor/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Explain Maslow'\''s hierarchy with workplace examples",
    "studentName": "John",
    "mode": "general",
    "conversationHistory": []
  }'
```

### Using Python
```python
import requests

response = requests.post(
    "http://localhost:5678/webhook/ai-professor/chat",
    json={
        "message": "What are the main leadership styles?",
        "studentName": "John",
        "mode": "general",
        "conversationHistory": []
    }
)

print(response.json())
```

## Teaching Modes

The agent supports 5 modes, controlled by the `mode` field:

| Mode | Value | Description |
|------|-------|-------------|
| General | `general` | Default Q&A about OB topics |
| Case Study | `case-study` | Real-world business case analysis |
| Reflection | `reflection` | Guided self-reflection on experiences |
| Coach | `coach` | Actionable skill-building advice |
| Discussion | `discussion` | Debate and critical thinking |

## Workflow Diagram

```
┌──────────────┐
│  Webhook     │  POST /webhook/ai-professor/chat
│  Entry       │  Receives {message, studentName, mode, conversationHistory}
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Switch      │  Routes based on `mode` field
│  Teaching    │  general → General prompt
│  Mode        │  case-study → Case Study prompt
└──────┬───────┘  reflection → Reflection prompt
       │          coach → Coach prompt
       ▼          discussion → Discussion prompt
┌──────────────┐
│  Set System  │  Sets the full Professor Astra system prompt
│  Prompt      │  + mode-specific instructions
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Merge       │  Combines all inputs
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Call LLM    │  POST to AgentRouter API (deepseek-v3.2)
│  API         │  With system prompt + user message
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Extract     │  Parse response from LLM
│  Response    │  Extract message content
└──────┬───────┘
       │
       ├────────────────────┐
       ▼                    ▼
┌──────────────┐   ┌──────────────┐
│  Save to     │   │  Save to     │
│  Supabase    │   │  Supabase    │
│  (User msg)  │   │  (AI msg)    │
└──────┬───────┘   └──────┬───────┘
       │                  │
       └──────┬───────────┘
              ▼
     ┌──────────────┐
     │  Return      │  Respond with {message, mode}
     │  Response    │  to the webhook caller
     └──────────────┘
```

## Difference from Next.js App

The n8n agent provides the same AI Professor functionality but:

- ✅ **Visual workflow** - Easier to modify without code
- ✅ **No deployment needed** - Runs locally
- ✅ **Built-in retry & error handling**
- ✅ **Webhook-based API** - Can be called from any app
- ✅ **Extensible** - Easy to add new nodes (Slack, email, database, etc.)
- ⚠️ **No frontend UI** - Use the Next.js app or build your own
- ⚠️ **Conversation history** - Needs to be passed by the caller
