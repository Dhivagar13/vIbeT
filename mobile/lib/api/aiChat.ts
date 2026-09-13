import { supabase, SUPABASE_URL } from '../supabase';

// ---- AI Chat API ----
export const aiChatApi = {
  listSessions: async () => {
    const { data, error } = await supabase.from('ai_chat_sessions')
      .select('*, subjects:subject_id(id, name, code)').order('updated_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  getSession: async (sessionId: string) => {
    const { data, error } = await supabase.from('ai_chat_sessions')
      .select('*, subjects:subject_id(id, name, code)').eq('id', sessionId).maybeSingle();
    if (error) throw error;
    return data;
  },
  createSession: async (params?: { subject_id?: string; title?: string; model?: string }) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('ai_chat_sessions')
      .insert({ user_id: user?.id || null, subject_id: params?.subject_id || null, title: params?.title || 'New Chat', model_used: params?.model || 'openai/gpt-4o-mini' })
      .select().single();
    if (error) throw error;
    return data;
  },
  listMessages: async (sessionId: string) => {
    const { data, error } = await supabase.from('ai_chat_messages')
      .select('*').eq('session_id', sessionId).order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },
  sendMessage: async (sessionId: string, content: string) => {
    const { error: msgError } = await supabase.from('ai_chat_messages')
      .insert({ session_id: sessionId, role: 'user', content });
    if (msgError) throw msgError;
    const { data: { session } } = await supabase.auth.getSession();
    const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-chat`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${session?.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, messages: [{ role: 'user', content }] }),
    });
    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`AI chat request failed: ${response.status} ${errorBody}`);
    }
    const data = await response.json();
    return data as { role: 'assistant'; content: string; model?: string };
  },
  getModels: async () => {
    const { data, error } = await supabase.from('ai_models')
      .select('*').eq('is_active', true).order('display_name');
    if (error) throw error;
    return data;
  },
};