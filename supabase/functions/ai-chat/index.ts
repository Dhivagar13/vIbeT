import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Default system prompt for educational context
const defaultSystemPrompt = `You are an AI educational tutor for a college platform called vIbeT. 
You help students understand academic concepts, solve problems, and learn effectively.
Be clear, accurate, and encouraging. Use examples where appropriate.
If you're unsure about something, say so honestly.`

// OpenRouter model IDs are like 'openai/gpt-4o-mini'.
// Migration 00011_fix_bad_model_ids.sql fixes the legacy bad value
// 'openrouter/openai/gpt-4o-mini' → 'openai/gpt-4o-mini'.
// Denylist only that exact known bad string; pass through everything else.
function resolveModel(m: string): string {
  if (!m) return 'openai/gpt-4o-mini';
  if (m === 'openrouter/openai/gpt-4o-mini') return 'openai/gpt-4o-mini';
  return m;
}


serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY')
    if (!OPENROUTER_API_KEY) {
      throw new Error('OPENROUTER_API_KEY not configured')
    }

    // Create Supabase client to verify auth
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!

    const authHeader = req.headers.get('Authorization')!
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    // Verify user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Rate limiting: check user messages in last 60 seconds
    const { count, error: rateLimitError } = await supabase
      .from('ai_chat_messages')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('role', 'user')
      .gt('created_at', new Date(Date.now() - 60 * 1000).toISOString())

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError)
    } else if (count !== null && count >= 10) {
      return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please wait.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { sessionId, messages, model, systemPrompt } = await req.json()

    if (!sessionId) {
      return new Response(JSON.stringify({ error: 'sessionId is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Fetch the session to get its model_used and system_prompt
    const { data: session, error: sessionError } = await supabase
      .from('ai_chat_sessions')
      .select('model_used, system_prompt, total_tokens')
      .eq('id', sessionId)
      .single()

    if (sessionError || !session) {
      console.error('Session fetch error:', sessionError)
      return new Response(JSON.stringify({ error: 'Session not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Determine model and system prompt (session values take precedence)
    const modelUsed = resolveModel(session.model_used || model || 'openai/gpt-4o-mini')
    const activeSystemPrompt = session.system_prompt || systemPrompt || defaultSystemPrompt

    // Fetch conversation history (last 20 messages, ordered oldest first)
    const { data: historyMessages, error: historyError } = await supabase
      .from('ai_chat_messages')
      .select('role, content')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .limit(20)

    if (historyError) {
      console.error('History fetch error:', historyError)
    }

    // Build apiMessages: system prompt + history + current user message
    // The client already inserts the current user message before calling, so we deduplicate:
    // if the last history message matches the current user message (role + content), skip it.
    const currentUserMessage = messages[0] // Client sends: [{ role: 'user', content }]
    const history = (historyMessages || []).filter((msg) => {
      if (!currentUserMessage) return true
      return !(msg.role === currentUserMessage.role && msg.content === currentUserMessage.content)
    })

    const apiMessages = [
      { role: 'system', content: activeSystemPrompt },
      ...history,
      ...messages, // current user message from request body
    ]

    // Call OpenRouter API with streaming
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 60 * 1000)

    let response: Response
    try {
      response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://vibet.app',
          'X-Title': 'vIbeT College Platform',
        },
        body: JSON.stringify({
          model: modelUsed,
          messages: apiMessages,
          stream: true,
          max_tokens: 2048,
        }),
        signal: controller.signal,
      })
    } catch (error) {
      clearTimeout(timeoutId)
      if (error.name === 'AbortError') {
        return new Response(JSON.stringify({ error: 'Request timed out' }), {
          status: 504,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      throw error
    } finally {
      clearTimeout(timeoutId)
    }

    if (!response.ok) {
      const errorBody = await response.text()
      console.error('OpenRouter error:', response.status, errorBody)
      return new Response(JSON.stringify({ error: `OpenRouter API error: ${response.status}`, body: errorBody }), {
        status: response.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Parse SSE chunks to accumulate the complete assistant response
    const reader = response.body!.getReader()
    const decoder = new TextDecoder()
    let accumulatedContent = ''
    let usageTokens: number | null = null

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n')

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data:')) continue
        const data = trimmed.slice(5).trim()
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)
          if (parsed.choices && parsed.choices[0]) {
            const delta = parsed.choices[0].delta
            if (delta?.content) {
              accumulatedContent += delta.content
            }
          }
          // Check for usage data in the chunk
          if (parsed.usage) {
            usageTokens = parsed.usage.total_tokens || usageTokens
          }
        } catch {
          // Skip unparseable lines
        }
      }
    }

    // If accumulated response is empty, store an error message instead
    const finalContent = accumulatedContent.length > 0
      ? accumulatedContent
      : 'Sorry, I did not receive a response from the AI. Please try again.'

    // Estimate token usage if not available from stream
    const inputTokens = apiMessages.reduce(
      (sum: number, m: { content?: string }) => sum + (m.content?.length || 0),
      0,
    )
    const estimatedTokens = usageTokens ?? Math.ceil((inputTokens + finalContent.length) / 4)
    const totalTokens = (session.total_tokens || 0) + estimatedTokens

    // Insert the assistant message into the database
    const { error: insertError } = await supabase
      .from('ai_chat_messages')
      .insert({
        session_id: sessionId,
        role: 'assistant',
        content: finalContent,
        model_used: modelUsed,
        tokens_used: estimatedTokens,
      })

    if (insertError) {
      console.error('Failed to insert assistant message:', insertError)
    }

    // Update the session's total_tokens and updated_at (trigger handles updated_at)
    const { error: updateError } = await supabase
      .from('ai_chat_sessions')
      .update({ total_tokens: totalTokens })
      .eq('id', sessionId)

    if (updateError) {
      console.error('Failed to update session:', updateError)
    }

    // Return JSON response
    return new Response(JSON.stringify({
      role: 'assistant',
      content: finalContent,
      model: modelUsed,
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('AI chat error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
