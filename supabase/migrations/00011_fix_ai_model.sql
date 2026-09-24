-- Fix invalid OpenRouter model IDs (openrouter/gpt-4o-mini is not a valid model)
UPDATE public.ai_chat_sessions
SET model_used = 'openai/gpt-4o-mini'
WHERE model_used = 'openrouter/gpt-4o-mini';

ALTER TABLE public.ai_chat_sessions
    ALTER COLUMN model_used SET DEFAULT 'openai/gpt-4o-mini';
